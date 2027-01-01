// Voda: koliko čaša danas. Jedan dodir, bez podsetnika. Ostaje na telefonu.
import { addDays, dayKey } from './brief.ts';
import { plain } from './assistant.ts';

export type Water = { goal: number; days: Record<string, number>; /** Poslednji dodir sa widgeta koji je već prenet. */ tap?: number };
export const VODA = 'voda', NO_WATER: Water = { goal: 8, days: {} }, GOALS = [4, 6, 8, 10, 12], GLASS = 250;
const KEEP = 400, TOP = 30;

export const glasses = (w: Water, now: Date) => w.days[dayKey(now)] ?? 0;
export function drink(w: Water, now: Date, by: number): Water {
  const k = dayKey(now), was = w.days[k] ?? 0, n = Math.max(0, Math.min(TOP, was + by)); if (n === was) return w;
  const from = dayKey(addDays(now, -KEEP)), { [k]: _, ...rest } = w.days;
  return { ...w, days: { ...Object.fromEntries(Object.entries(rest).filter(([d]) => d >= from)), ...(n && { [k]: n }) } };
}
/** Kartica na pregledu stoji samo onome ko vodu zaista broji. */
export const counting = (w: Water, now: Date) => Array.from({ length: 7 }, (_, i) => dayKey(addDays(now, -i))).some(k => w.days[k]);
export const lastWeek = (w: Water, now: Date) => Array.from({ length: 7 }, (_, i) => { const key = dayKey(addDays(now, i - 6)); return { key, n: w.days[key] ?? 0 }; });

const WATER = /\bvod[aeu]\b|\bwater\b|\bwasser\b|\bvizet\b/, DRANK = /\bpopi(?:o|la|h)\b|\bdrank\b|\bdrunk\b|\bgetrunken\b|\bittam\b/, HOW = /\bkoliko\b|\bhow (?:much|many)\b|\bwie ?viel\b|\bmennyi\w*\b/;
const COUNT: Record<string, number> = { dve: 2, dva: 2, tri: 3, cetiri: 4, pet: 5, two: 2, three: 3, four: 4, five: 5, zwei: 2, drei: 3, vier: 4, funf: 5, ket: 2, harom: 3, negy: 4, ot: 5 };
/** „popio sam dve čaše vode” → 2, a „koliko sam vode popio” → 0. null ako rečenica nije o tome. */
export function waterCommand(text: string): number | null {
  const s = plain(text); if (!WATER.test(s) || !DRANK.test(s)) return null;
  if (HOW.test(s)) return 0;
  if (/\b(?:nisam|nije|not|didn|haven|nicht|kein\w*|nem)\b/.test(s)) return null;
  const vol = /(\d+(?:[.,]\d+)?)\s*(ml|dl|l|lit\w*)\b/.exec(s), half = /\b(?:pola|half|halben|fel)\b.*\blit/.test(s), whole = /\blit(?:ar|er|re|ru|ra|ro)\b/.test(s);
  if (vol) return Math.min(TOP, Math.max(1, Math.round(+vol[1].replace(',', '.') * (vol[2] === 'ml' ? 1 : vol[2] === 'dl' ? 100 : 1000) / GLASS)));
  if (half) return 500 / GLASS; if (whole) return 1000 / GLASS;
  const n = /\b(\d{1,2})\b/.exec(s); if (n) return Math.min(TOP, Math.max(1, +n[1]));
  return s.split(/[^a-z]+/).map(w => (Object.hasOwn(COUNT, w) ? COUNT[w] : 0)).find(Boolean) ?? 1;
}
