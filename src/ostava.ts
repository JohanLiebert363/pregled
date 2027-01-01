// Ostava: šta je u frižideru i do kada traje. Čista logika, samo na telefonu.
import { atTime, dayKey, parseTask } from './brief.ts';

export type Food = { id: string; title: string; /** Poslednji dobar dan. */ until?: string };
export type Pantry = { list: Food[]; /** Po mesecu: pojedeno i bačeno. */ log: Record<string, { ok: number; bad: number }> };
export const OSTAVA = 'ostava', NO_PANTRY: Pantry = { list: [], log: {} };
const DAYS: Record<string, string> = { ponedeljka: 'u ponedeljak', utorka: 'u utorak', srede: 'u sredu', četvrtka: 'u četvrtak', cetvrtka: 'u četvrtak', petka: 'u petak', subote: 'u subotu', nedelje: 'u nedelju' };
/** „Mleko do petka”, „jogurt 12.1.”, „pavlaka za 3 dana”. */
export function parseFood(text: string, now: Date): Omit<Food, 'id'> | null {
  const q = ` ${text.trim()} `.replace(/\s(?:do|until|till|by|bis)\s+(\p{L}+)?/giu, (_, w?: string) => ` ${w ? DAYS[w.toLowerCase()] ?? w : ''}`).replace(/\s(za)\s+nedelju dana\s/i, ' za 7 dana '), t = parseTask(q, now, '');
  if (!t?.title.trim()) return null; const title = t.title.trim().slice(0, 80); return { title, ...(t.date && { until: t.date }) };
}
export const leftDays = (q: Food, now: Date) => (q.until ? Math.round((atTime(q.until, '12:00') - atTime(dayKey(now), '12:00')) / 864e5) : null);
/** Prvo ono što najpre ističe, a bez roka na kraju. */
export const byDate = (v: Pantry, now: Date) => v.list.map(q => ({ q, left: leftDays(q, now) })).sort((a, b) => (a.left ?? 1e6) - (b.left ?? 1e6));
export const addFood = (v: Pantry, q: Omit<Food, 'id'>, id: string): Pantry => ({ ...v, list: [...v.list, { ...q, id }].slice(-300) });
/** Sklanja iz ostave i pamti da li je pojedeno ili bačeno. */
export function useUp(v: Pantry, id: string, how: 'ok' | 'bad', now: Date): Pantry {
  if (!v.list.some(q => q.id === id)) return v; const m = dayKey(now).slice(0, 7), was = v.log[m] ?? { ok: 0, bad: 0 }, log = { ...v.log, [m]: { ...was, [how]: was[how] + 1 } };
  return { list: v.list.filter(q => q.id !== id), log: Object.fromEntries(Object.entries(log).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-24)) };
}
/** Šta ističe kog dana, za jedan podsetnik po danu. */
export const endings = (v: Pantry) => { const out: Record<string, string[]> = {}; for (const q of v.list) if (q.until) (out[q.until] ??= []).push(q.title); return Object.entries(out); };
