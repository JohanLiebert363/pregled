// Telo: težina i obimi. Dnevna težina skače, pa se gleda kretanje. Ostaje na telefonu, bez ocene i bez saveta.
import { atTime, dayKey } from './brief.ts';

export type Part = 'tezina' | 'struk' | 'kukovi' | 'grudi' | 'ruka' | 'butina';
export type Body = { list: { k: Part; d: string; v: number }[] };
export const TELO = 'telo', NO_BODY: Body = { list: [] };
export const PARTS: [Part, string, string, number, number][] = [['tezina', 'Težina', 'kg', 20, 400], ['struk', 'Struk', 'cm', 30, 250], ['kukovi', 'Kukovi', 'cm', 40, 250], ['grudi', 'Grudi', 'cm', 40, 250], ['ruka', 'Nadlaktica', 'cm', 10, 90], ['butina', 'Butina', 'cm', 20, 130]];
export const partOf = (k: Part) => PARTS.find(p => p[0] === k)!;
/** „72,4”, „72.4 kg”, „160 lb”, „32 in”. Nemoguće vrednosti se ne primaju. */
export function readBody(t: string, k: Part): number | null {
  const m = t.trim().toLowerCase().match(/^(\d{1,3}(?:[.,]\d{1,2})?)\s*(kg|cm|lbs?|in(?:ch)?|")?$/); if (!m) return null;
  const [, , unit, lo, hi] = partOf(k), u = m[2] ?? unit, n = Number(m[1].replace(',', '.'));
  if ((unit === 'kg') !== /^(kg|lb)/.test(u)) return null;
  const v = Math.round((/^lb/.test(u) ? n * 0.45359237 : /^(in|")/.test(u) ? n * 2.54 : n) * 10) / 10; return v < lo || v > hi ? null : v;
}
/** Jedno merenje dnevno, novo zameni staro. */
export const addBody = (v: Body, k: Part, d: string, n: number): Body => ({ list: [...v.list.filter(r => r.k !== k || r.d !== d), { k, d, v: n }].sort((a, b) => a.d.localeCompare(b.d)).slice(-4000) });
export const ofPart = (v: Body, k: Part) => v.list.filter(r => r.k === k);
const day = (d: string) => Math.round(atTime(d, '12:00') / 864e5);
export type Dot = { d: string; v: number; /** Ravnija vrednost: nova se računa utoliko više što je prošlo više dana. */ t: number };
export function trend(v: Body, k: Part): Dot[] {
  const out: Dot[] = []; for (const r of ofPart(v, k)) { const p = out.at(-1), w = p ? 1 - 0.85 ** Math.max(1, day(r.d) - day(p.d)) : 1; out.push({ d: r.d, v: r.v, t: p ? p.t + (r.v - p.t) * w : r.v }); } return out;
}
/** Promena kretanja za poslednjih `n` dana. Ništa kad merenja ne pokrivaju bar pola tog vremena. */
export function shift(v: Body, k: Part, n: number, now: Date): number | null {
  const l = trend(v, k), to = day(dayKey(now)), inside = l.filter(q => to - day(q.d) <= n); if (inside.length < 2) return null;
  const a = l.filter(q => to - day(q.d) >= n).at(-1) ?? inside[0], b = inside.at(-1)!; return day(b.d) - day(a.d) < n / 2 ? null : Math.round((b.t - a.t) * 10) / 10;
}
/** Tačke za crtež, od 0 do 1: poslednjih 90 dana. */
export function plot(v: Body, k: Part, now: Date, days = 90): { x: number; y: number; t: number }[] {
  const to = day(dayKey(now)), l = trend(v, k).filter(q => to - day(q.d) <= days && day(q.d) <= to); if (l.length < 2) return [];
  const a = day(l[0].d), w = Math.max(1, day(l.at(-1)!.d) - a), all = l.flatMap(q => [q.v, q.t]), pad = Math.max(0.5, (Math.max(...all) - Math.min(...all)) * 0.1), lo = Math.min(...all) - pad, h = Math.max(...all) + pad - lo;
  return l.map(q => ({ x: (day(q.d) - a) / w, y: 1 - (q.v - lo) / h, t: 1 - (q.t - lo) / h }));
}
export const n1 = (n: number) => `${Math.round(n * 10) / 10}`.replace('.', ',');
export const signed = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${n1(Math.abs(n))}`;
