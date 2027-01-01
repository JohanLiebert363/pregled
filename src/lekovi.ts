// Vitamini, suplementi i lekovi: jedan dodir upiše u koliko sati je uzeto. Samo beleži, ne savetuje. Ostaje na telefonu.
import { addDays, dayKey, hhmm } from './brief.ts';

export type Pills = { list: { id: string; title: string }[]; /** Po danu, pa po stavci: vreme kad je uzeto. */ took: Record<string, Record<string, string>> };
export const LEKOVI = 'lekovi', NO_PILLS: Pills = { list: [], took: {} }, MOST_PILLS = 20;
const KEEP = 60;
export const tookAt = (p: Pills, id: string, key: string): string | undefined => p.took[key]?.[id];
/** Drugi dodir poništava. */
export function take(p: Pills, id: string, now: Date): Pills {
  const k = dayKey(now), from = dayKey(addDays(now, -KEEP)), { [id]: had, ...rest } = p.took[k] ?? {};
  return { ...p, took: { ...Object.fromEntries(Object.entries(p.took).filter(([d]) => d >= from)), [k]: had ? rest : { ...rest, [id]: hhmm(now.getTime()) } } };
}
export const addPill = (p: Pills, title: string, id: string): Pills => { const t = title.trim().slice(0, 60); return !t || p.list.length >= MOST_PILLS || p.list.some(q => q.title.toLowerCase() === t.toLowerCase()) ? p : { ...p, list: [...p.list, { id, title: t[0].toUpperCase() + t.slice(1) }] }; };
export const dropPill = (p: Pills, id: string): Pills => ({ ...p, list: p.list.filter(q => q.id !== id) });
export const takenToday = (p: Pills, now: Date) => p.list.filter(q => tookAt(p, q.id, dayKey(now))).length;
