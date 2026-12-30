// Niz i poeni: svaka završena obaveza donosi poene, a dan sa bar jednom završenom produžava niz. Čuva se samo na telefonu.
import { addDays, dayKey, type Task } from './brief.ts';
import type { History } from './istorija.ts';
import { dayNumber } from './navike.ts';

export const POENI = 'poeni';
/** Koliko obaveza može da vredi, i koliko vredi kad korisnik ništa ne izabere. */
export const WORTH = [5, 10, 20, 50] as const, USUAL = 10;
export const pointsOf = (t: Pick<Task, 'poeni'>): number => t.poeni ?? USUAL;

/** Broj završenih i poeni po danu. `got` pamti šta je već nagrađeno i kog dana, da se ista kvačica ne računa dvaput. */
export type Score = { v: 0 | 1; days: Record<string, [n: number, p: number]>; got: Record<string, { d: string; p: number }> };
export const EMPTY: Score = { v: 0, days: {}, got: {} };

/** Ko ažurira aplikaciju ne kreće od nule: dani iz istorije ulaze sa uobičajenim poenima. */
function seed(h: History, today: string): Score {
  const s: Score = { v: 1, days: {}, got: {} };
  for (const [d, row] of Object.entries(h)) {
    const n = Array.isArray(row?.d) ? row.d.length : 0; if (!n) continue;
    s.days[d] = [n, n * USUAL]; if (d === today) for (const x of row.d) s.got[x.id] = { d, p: USUAL };
  }
  return s;
}
/** Usklađuje poene sa kvačicama. Vraća isti objekat kad se ništa nije promenilo. Skinuta kvačica vraća poene, a obrisana završena obaveza ih zadržava. */
export function award(old: Score, tasks: Task[], history: History, now: Date): Score {
  const today = dayKey(now), from = old.v ? old : seed(history, today), days = { ...from.days }, got = { ...from.got }; let moved = from !== old;
  const put = (d: string, n: number, p: number) => { const [a, b] = days[d] ?? [0, 0]; if (a + n > 0) days[d] = [a + n, Math.max(0, b + p)]; else delete days[d]; moved = true; };
  const here = new Set(tasks.map(t => t.id));
  for (const t of tasks) {
    const g = got[t.id], p = pointsOf(t);
    if (t.done && !g) { if (t.date >= today) { got[t.id] = { d: today, p }; put(today, 1, p); } } // starija je završena ranije ili na drugom telefonu
    else if (t.done && g.p !== p) { got[t.id] = { ...g, p }; put(g.d, 0, p - g.p); }
    else if (!t.done && g) { delete got[t.id]; put(g.d, -1, -g.p); }
  }
  for (const [id, g] of Object.entries(got)) if (g.d < today && !here.has(id)) { delete got[id]; moved = true; }
  return moved ? { v: 1, days, got } : old;
}

const did = (s: Score, key: string) => (s.days[key]?.[0] ?? 0) > 0;
/** Dani zaredom. Dok današnji dan traje, niz od juče i dalje važi. */
export function streakOf(s: Score, now: Date): number {
  let i = did(s, dayKey(now)) ? 0 : 1, n = 0;
  while (did(s, dayKey(addDays(now, -i)))) { n++; i++; }
  return n;
}
export function bestStreak(s: Score): number {
  let best = 0, run = 0, last = NaN;
  for (const k of Object.keys(s.days).filter(d => did(s, d)).sort()) { const at = dayNumber(k); run = at === last + 1 ? run + 1 : 1; last = at; best = Math.max(best, run); }
  return best;
}
export const pointsOn = (s: Score, key: string): number => s.days[key]?.[1] ?? 0;
export const allPoints = (s: Score): number => Object.values(s.days).reduce((a, [, p]) => a + p, 0);
/** Od ponedeljka. */
export function weekPoints(s: Score, now: Date): number { let sum = 0; for (let i = (now.getDay() + 6) % 7; i >= 0; i--) sum += pointsOn(s, dayKey(addDays(now, -i))); return sum; }
export const lastDays = (s: Score, now: Date): { key: string; on: boolean; p: number }[] => Array.from({ length: 7 }, (_, i) => { const key = dayKey(addDays(now, i - 6)); return { key, on: did(s, key), p: pointsOn(s, key) }; });
