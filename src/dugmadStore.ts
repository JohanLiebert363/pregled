// Dodir na dugme podsetnika upisuje se na telefon. Zove ga i pozadina i otvorena aplikacija, a svaki dodir važi jednom.
import type { Task } from './brief';
import { KASNIJE, known, later, type Later, NO_LATER, type Press, pressed } from './dugmad';
import { change } from './store';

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
