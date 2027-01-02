// Dodir na dugme podsetnika upisuje se na telefon. Zove ga i pozadina i otvorena aplikacija, a svaki dodir važi jednom.
import type { Task } from './brief';
import { KASNIJE, known, later, type Later, NO_LATER, type Press, pressed } from './dugmad';
import { type History, record } from './istorija';
import { home } from './kuci';
import { award, EMPTY, POENI, type Score } from './poeni';
import { expand } from './repeat';
import { change, loadStored } from './store';

/** Poeni i istorija za ono što je završeno bez otvorene aplikacije. Kad glavni ekran postoji, on to radi sam. Poeni idu pre istorije, kao i tamo. */
export async function credit(now: Date): Promise<void> {
  if (home.on) return; const tasks = expand(await loadStored<Task[]>('tasks', []), now), past = await loadStored<History>('istorija', {});
  await change<Score>(POENI, EMPTY, v => award(v, tasks, past, now)); await change<History>('istorija', {}, h => record(h, tasks, now));
}
let line: Promise<unknown> = Promise.resolve();
export function press(p: Press): Promise<boolean> {
  const one = line.then(async () => {
    const now = new Date(); let fresh = false;
    await change<Later>(KASNIJE, NO_LATER, v => { fresh = !known(v, p); return fresh ? later(v, p, now) : v; });
    if (fresh) await change<Task[]>('tasks', [], ts => pressed(ts, p, now));
    return fresh;
  });
  line = one.catch(() => {}); return one;
}
