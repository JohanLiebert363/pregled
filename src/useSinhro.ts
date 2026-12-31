// Usklađivanje spiskova između telefona istog naloga. Radi samo dok ga korisnik drži uključenim.
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { onLeave, rest } from './account';
import { AppError } from './etcode/core/types';
import { type Base, calmNow, type Item, KINDS, merge, pending, pullFrom, type Push, type Remote } from './sinhro';
import { change, loadStored, useStored } from './store';
import { tr } from './i18n';

type State = { on: boolean; uid: string; since: string; /** Do ovog vremena je sve sigurno preuzeto. */ calm?: string; at: number; base: Record<string, Base> };
export const OFF: State = { on: false, uid: '', since: '', at: 0, base: {} };
const KEY = 'sinhro', PAGE = 1000, PUSH = 300, FIELDS = 'vrsta,id,podaci,obrisano,izmenjeno', RE_ISO = /^\d{4}-\d\d-\d\dT[\d:.]+(?:Z|[+-]\d\d:\d\d)$/;

let bad = ''; const seen = new Set<() => void>(), tell = (v: string) => { if (v !== bad) { bad = v; seen.forEach(f => f()); } };
let first: { since: string; at: number } | null = null; // kad je poslednje vreme sa servera prvi put viđeno
let line: Promise<unknown> = Promise.resolve();
/** Jedno po jedno, da dva pokretanja ne pošalju isto. */
const sync = (uid: string): Promise<void> => { const job = line.then(() => work(uid)); line = job.catch(() => {}); return job.then(() => tell(''), e => { tell(e instanceof AppError ? e.message : tr('Nema veze sa serverom. Proveri internet.')); }); };
async function work(uid: string): Promise<void> {
  const s = await loadStored<State>(KEY, OFF); if (!s.on || !uid || s.uid !== uid) return;
  // Isti red dva puta ništa ne menja. Sat telefona ume da se pomeri, pa se meri vreme koje samo raste.
  const from = pullFrom(RE_ISO.test(s.since) ? s.since : '', s.calm), calm = calmNow(s.since, s.calm, first, performance.now()); let since = s.since; const rows: Remote[] = [];
  // Strane idu po rednom broju, a ne po vremenu: ceo prvi upis ima isto vreme, pa bi se na granici strane deo preskočio.
  for (let i = 0; i < 10; i++) {
    const got = await rest<Remote[]>(`stavke?select=${FIELDS}&izmenjeno=gt.${encodeURIComponent(from)}&order=izmenjeno.asc,vrsta.asc,id.asc&limit=${PAGE}&offset=${i * PAGE}`); rows.push(...got);
    const last = got.at(-1)?.izmenjeno; if (last && RE_ISO.test(last)) { if (!since || Date.parse(last) > Date.parse(since)) since = last; } if (got.length < PAGE) break;
  }
  if (first?.since !== since) first = { since, at: performance.now() };
  const latest = [...new Map(rows.map(r => [`${r.vrsta} ${r.id}`, r])).values()], base: Record<string, Base> = {}, next: Record<string, Base> = {}, push: Push[] = [];
  for (const [key, kind] of KINDS) {
    let list: Item[] = []; await change<Item[]>(key, [], old => { const m = merge(old, s.base[kind] ?? {}, kind, latest); base[kind] = m.base; list = m.list; return m.list; });
    const p = pending(list, base[kind], kind); push.push(...p.rows); next[kind] = p.base;
  }
  const keep = (b: Record<string, Base>, done: boolean) => change<State>(KEY, OFF, v => (v.on && v.uid === uid ? { ...v, base: b, since, calm, at: done ? Date.now() : v.at } : v));
  if (rows.length) await keep(base, false); // primljeno važi i ako slanje ne uspe
  for (let i = 0; i < push.length; i += PUSH) await rest(`stavke?on_conflict=user_id,vrsta,id&select=id`, 'POST', push.slice(i, i + PUSH));
  await keep(next, true);
}
export const syncProblem = () => bad;
export const useSyncProblem = () => useSyncExternalStore(f => { seen.add(f); return () => { seen.delete(f); }; }, syncProblem, syncProblem);
export async function turnSync(on: boolean, uid: string): Promise<void> { await change<State>(KEY, OFF, () => (on ? { ...OFF, on: true, uid } : OFF)); tell(''); if (on) await sync(uid); }
/** Briše kopiju sa servera. Spiskovi na telefonima ostaju. */
export async function wipeSync(): Promise<void> { await turnSync(false, ''); await line; for (let i = 0; i < 5; i++) { await rest(`stavke?vrsta=in.(${KINDS.map(([, k]) => k).join(',')})&select=id`, 'DELETE'); if (!(await rest<unknown[]>('stavke?select=id&limit=1')).length) return; } }
onLeave(async () => { await change<State>(KEY, OFF, () => OFF); });

export const useSyncState = () => useStored<State>(KEY, OFF)[0];
/** `lists` su spiskovi sa ekrana: tri sekunde posle izmene šalje se ono što je novo. */
export function useSinhro(ready: boolean, uid: string, lists: unknown[]): void {
  const s = useSyncState(), on = ready && s.on && !!uid && s.uid === uid, first = useRef(true);
  useEffect(() => {
    if (!on) return; const go = () => { if (AppState.currentState === 'active') void sync(uid); };
    go(); const sub = AppState.addEventListener('change', st => { if (st === 'active') go(); }), t = setInterval(go, 60e3); return () => { sub.remove(); clearInterval(t); };
  }, [on, uid]);
  useEffect(() => { if (first.current) { first.current = false; return; } if (!on) return; const t = setTimeout(() => { void sync(uid); }, 3000); return () => clearTimeout(t); }, [on, uid, ...lists]);
}
