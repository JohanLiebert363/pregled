// „Kad sam poslednji put…”: filter, posteljina, zubar. Pamti dane i kaže kad je opet vreme. Čista logika.
import { addDays, atTime, dayKey } from './brief.ts';

export type Thing = { id: string; title: string; /** Na koliko dana. Nula je bez roka. */ every: number; log: string[] };
export type Things = { list: Thing[] };
export const POSLEDNJI = 'poslednji', NO_THINGS: Things = { list: [] }, EVERY = [0, 7, 14, 30, 90, 180, 365] as const;
export const IDEAS: [string, number][] = [['Promena posteljine', 14], ['Čišćenje frižidera', 30], ['Nova četkica za zube', 90], ['Zubar', 180], ['Zamena filtera', 90], ['Servis auta', 365], ['Kontrola kod lekara', 365], ['Poziv roditeljima', 7]];
const gap = (a: string, b: string) => Math.round((atTime(b, '12:00') - atTime(a, '12:00')) / 864e5);
export const mark = (v: Things, id: string, day: string): Things => ({ list: v.list.map(t => (t.id !== id ? t : { ...t, log: (t.log.includes(day) ? t.log.filter(d => d !== day) : [...t.log, day].sort()).slice(-200) })) });
export type Since = { /** Koliko je dana prošlo, ili null ako nije nijednom. */ ago: number | null; /** Dana do roka, minus znači da kasni. */ left: number | null; /** Na koliko dana zaista biva. */ usual: number | null };
export function since(t: Thing, now: Date): Since { const today = dayKey(now), log = t.log.filter(d => d <= today), last = log.at(-1), ago = last ? gap(last, today) : null, g = log.slice(1).map((d, i) => gap(log[i], d)); return { ago, left: t.every ? (ago === null ? 0 : t.every - ago) : null, usual: g.length ? Math.round(g.reduce((a, b) => a + b, 0) / g.length) : null }; }
/** Prvo ono što kasni, pa ono što uskoro stiže, pa ostalo. */
export const sorted = (v: Things, now: Date) => v.list.map(t => ({ t, s: since(t, now) })).sort((a, b) => (a.s.left ?? 1e6) - (b.s.left ?? 1e6) || (b.s.ago ?? -1) - (a.s.ago ?? -1));
export const dueThings = (v: Things, now: Date) => sorted(v, now).filter(q => q.s.left !== null && q.s.left <= 0);
/** Sledeći rok, za obavezu koju korisnik doda dodirom. */
export const nextDay = (t: Thing, now: Date) => { const s = since(t, now); return dayKey(addDays(now, Math.max(0, s.left ?? 0))); };
