// Izazovi: jedna stvar svaki dan, 7 do 100 dana. Propušten dan se ne briše, samo se vidi. Čista logika.
import { addDays, atTime, dayKey } from './brief.ts';

export type Challenge = { id: string; title: string; len: number; from: string; done: string[] };
export type Challenges = { list: Challenge[] };
export const IZAZOVI = 'izazovi', NO_CHALLENGES: Challenges = { list: [] }, LENGTHS = [7, 14, 21, 30, 66, 100], MOST_CHALLENGES = 30;
export const CHALLENGE_IDEAS: [string, number][] = [['Bez slatkiša', 14], ['10 minuta čitanja', 30], ['Šetnja od 20 minuta', 30], ['Bez telefona u krevetu', 21], ['Hladan tuš', 7], ['Jedna stvar manje u kući', 30], ['Bez kupovine na brzinu', 30], ['5 novih reči stranog jezika', 66]];
const noon = (k: string) => atTime(k, '12:00'), gap = (a: string, b: string) => Math.round((noon(b) - noon(a)) / 864e5);
export const begin = (title: string, len: number, now: Date): Challenge => ({ id: `${now.getTime()}`, title: title.trim().replace(/^./, c => c.toUpperCase()).slice(0, 80), len, from: dayKey(now), done: [] });
export const daysOf = (c: Challenge) => Array.from({ length: c.len }, (_, i) => dayKey(addDays(new Date(noon(c.from)), i)));
export type State = { /** Koji je dan po redu, od 1. */ day: number; done: number; missed: number; over: boolean; today: boolean; row: number };
export function stateOf(c: Challenge, now: Date): State {
  const t = dayKey(now), all = daysOf(c), past = all.filter(k => k < t), has = new Set(c.done), today = has.has(t); let row = 0; for (const k of all.filter(q => q <= t).reverse()) { if (has.has(k)) row++; else if (k !== t) break; }
  return { day: Math.min(c.len, gap(c.from, t) + 1), done: all.filter(k => has.has(k)).length, missed: past.filter(k => !has.has(k)).length, over: t > all.at(-1)! || (t === all.at(-1) && today), today, row };
}
/** Današnji i jučerašnji dan, i svaki raniji, mogu da se isprave. Budući ne. */
export const mark = (v: Challenges, id: string, day: string, now: Date): Challenges => ({ list: v.list.map(c => (c.id !== id || day > dayKey(now) || !daysOf(c).includes(day) ? c : { ...c, done: c.done.includes(day) ? c.done.filter(d => d !== day) : [...c.done, day].sort() })) });
export const active = (v: Challenges, now: Date) => v.list.filter(c => !stateOf(c, now).over);
