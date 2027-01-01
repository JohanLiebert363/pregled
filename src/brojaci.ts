// Brojači: strane, proteini, sve što se dnevno sabira do cilja. Ostaje na telefonu.
import { plain } from './assistant.ts';
import { addDays, dayKey } from './brief.ts';

export type Counter = { id: string; title: string; unit: string; goal: number; /** Koliko dodaje jedan dodir. */ step: number; days: Record<string, number> };
export const BROJACI = 'brojaci', MOST_COUNTERS = 12, FREE_COUNTERS = 3;
const KEEP = 120;
export const READY: [string, string, number, number][] = [['Čitanje', 'strana', 20, 1], ['Proteini', 'g', 120, 10], ['Šetnja', 'min', 30, 5], ['Učenje', 'min', 45, 15], ['Voće i povrće', 'porcija', 5, 1]];
export const countOn = (c: Counter, key: string) => c.days[key] ?? 0;
export function bump(c: Counter, by: number, now: Date): Counter {
  const k = dayKey(now), n = Math.round(Math.max(0, Math.min(1e5, countOn(c, k) + by)) * 10) / 10, from = dayKey(addDays(now, -KEEP)), { [k]: _, ...rest } = c.days; return { ...c, days: { ...Object.fromEntries(Object.entries(rest).filter(([d]) => d >= from)), ...(n && { [k]: n }) } };
}
/** Dani zaredom sa ispunjenim ciljem. Današnji se ne traži dok traje. */
export function runOf(c: Counter, now: Date): number { const ok = (i: number) => countOn(c, dayKey(addDays(now, -i))) >= c.goal; let i = ok(0) ? 0 : 1, n = 0; while (ok(i)) { n++; i++; } return n; }
export const weekOfCounter = (c: Counter, now: Date) => Array.from({ length: 7 }, (_, i) => { const key = dayKey(addDays(now, i - 6)); return { key, n: countOn(c, key) }; });
/** „proteini 30”, „čitanje 12 strana”: dodaje na današnji zbir. */
export function parseCount(text: string, list: Counter[]): { id: string; n: number } | null {
  const m = plain(text).trim().match(/^(\D+?)\s+\+?(\d{1,5})(?:\s*(\D{1,14}))?$/); if (!m) return null; const c = list.find(q => plain(q.title) === m[1].trim()); return c && (!m[3] || plain(c.unit) === m[3].trim()) ? { id: c.id, n: +m[2] } : null;
}
