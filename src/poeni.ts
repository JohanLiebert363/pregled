// Niz i poeni: svaka završena obaveza donosi poene, a dan sa bar jednom završenom produžava niz. Čuva se samo na telefonu.
import { addDays, dayKey, type Task } from './brief.ts';
import type { History } from './istorija.ts';
import { dayNumber } from './navike.ts';

export const POENI = 'poeni';
/** Koliko obaveza može da vredi, i koliko vredi kad korisnik ništa ne izabere. */
export const WORTH = [5, 10, 20, 50] as const, USUAL = 10;
export const pointsOf = (t: Pick<Task, 'poeni'>): number => t.poeni ?? USUAL;

/** Broj završenih i poeni po danu. `got` pamti šta je već nagrađeno i kog dana, da se ista kvačica ne računa dvaput. */
export type Score = { v: 0 | 1; days: Record<string, [n: number, p: number]>; got: Record<string, { d: string; p: number }>; /** Oživljen propušten dan i mesec u kom je oživljavanje potrošeno. */ fix: Record<string, string>; /** Dan za koji je proslava prikazana. */ saw: string; /** Propušten dan za koji korisnik ne želi oživljavanje. */ no: string };
export const EMPTY: Score = { v: 0, days: {}, got: {}, fix: {}, saw: '', no: '' };

/** Ko ažurira aplikaciju ne kreće od nule: dani iz istorije ulaze sa uobičajenim poenima. */
function seed(h: History, today: string): Score {
  const s: Score = { ...EMPTY, v: 1, days: {}, got: {} };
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
  return moved ? { ...from, v: 1, days, got } : old;
}

export const did = (s: Score, key: string) => (s.days[key]?.[0] ?? 0) > 0;
/** Dani zaredom. Dok današnji dan traje, niz od juče i dalje važi. */
export function streakOf(s: Score, now: Date): number {
  return run(s, now, did(s, dayKey(now)) ? 0 : 1).n;
}
/** Niz koji se završava pre `i` dana, i prvi dan posle njega unazad. Oživljen dan ne prekida niz, ali se ni ne broji. */
function run(s: Score, now: Date, i: number): { n: number; i: number } {
  let n = 0;
  for (;; i++) { const k = dayKey(addDays(now, -i)); if (did(s, k)) n++; else if (!s.fix[k]) return { n, i }; }
}
/** Oživljavanja mesečno: besplatno jedno, uz Pro i Business tri. Jedno pokriva jedan propušten dan. */
export const REVIVES = { free: 1, plus: 3 } as const;
export const revivesLeft = (s: Score, plus: boolean, now: Date): number => { const m = dayKey(now).slice(0, 7); return Math.max(0, REVIVES[plus ? 'plus' : 'free'] - Object.values(s.fix).filter(v => v === m).length); };
export type Broken = { /** Koliko je niz trajao, i koliko bi bio posle oživljavanja. */ was: number; back: number; days: string[] };
/** Prekinut niz koji još može da se oživi: bar dva dana, najviše tri propuštena, u poslednjih nedelju dana. */
export function broken(s: Score, now: Date): Broken | null {
  const cur = run(s, now, did(s, dayKey(now)) ? 0 : 1), days: string[] = []; let i = cur.i;
  while (days.length <= REVIVES.plus && !did(s, dayKey(addDays(now, -i))) && !s.fix[dayKey(addDays(now, -i))]) days.push(dayKey(addDays(now, -i++)));
  if (days.length > REVIVES.plus || i > 8) return null;
  const old = run(s, now, i); return old.n < 2 || s.no === days[0] ? null : { was: old.n, back: old.n + cur.n, days };
}
/** Vraća isti objekat ako nema šta da se oživi ili nema dovoljno oživljavanja. */
export function revive(s: Score, plus: boolean, now: Date): Score {
  const b = broken(s, now); if (!b || b.days.length > revivesLeft(s, plus, now)) return s;
  return { ...s, fix: { ...s.fix, ...Object.fromEntries(b.days.map(d => [d, dayKey(now).slice(0, 7)])) } };
}
/** Proslava stiže jednom dnevno, posle prve završene obaveze. */
export const toCelebrate = (s: Score, now: Date): boolean => did(s, dayKey(now)) && s.saw !== dayKey(now);

export const GOALS = [3, 7, 14, 30, 50, 100, 200, 365] as const;
/** Sledeća prekretnica, a posle poslednje svaka naredna godina. */
export const nextGoal = (n: number): number => GOALS.find(g => g > n) ?? (Math.floor(n / 365) + 1) * 365;
export const isGoal = (n: number): boolean => (GOALS as readonly number[]).includes(n) || (n > 0 && n % 365 === 0);
/** Za podsetnik uveče: niz i da li je današnji dan već u njemu. */
export const streakNow = (s: Score, now: Date): { n: number; done: boolean } => ({ n: streakOf(s, now), done: did(s, dayKey(now)) });
export function bestStreak(s: Score): number {
  let best = 0, len = 0, last = NaN;
  for (const k of [...new Set([...Object.keys(s.days).filter(d => did(s, d)), ...Object.keys(s.fix)])].sort()) { const at = dayNumber(k); len = (at === last + 1 ? len : 0) + (did(s, k) ? 1 : 0); last = at; best = Math.max(best, len); }
  return best;
}
export const pointsOn = (s: Score, key: string): number => s.days[key]?.[1] ?? 0;
export const allPoints = (s: Score): number => Object.values(s.days).reduce((a, [, p]) => a + p, 0);
/** Od ponedeljka. */
export function weekPoints(s: Score, now: Date): number { let sum = 0; for (let i = (now.getDay() + 6) % 7; i >= 0; i--) sum += pointsOn(s, dayKey(addDays(now, -i))); return sum; }
export const lastDays = (s: Score, now: Date): { key: string; on: boolean; fixed: boolean; p: number }[] => Array.from({ length: 7 }, (_, i) => { const key = dayKey(addDays(now, i - 6)); return { key, on: did(s, key), fixed: !!s.fix[key], p: pointsOn(s, key) }; });
