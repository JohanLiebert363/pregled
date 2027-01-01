// Brojila: struja, voda i gas. Iz dva stanja se vidi potrošnja po mesecu i okvirni iznos. Čista logika.
import { atTime, dayKey } from './brief.ts';
import { type Currency, readAmount } from './racuni.ts';

export type Meter = { id: string; name: string; unit: string; price?: number; cur?: Currency; reads: { d: string; v: number }[] };
export type Meters = { list: Meter[] };
export const BROJILA = 'brojila', NO_METERS: Meters = { list: [] };
export const READY: [string, string][] = [['Struja', 'kWh'], ['Struja, viša tarifa', 'kWh'], ['Struja, niža tarifa', 'kWh'], ['Voda', 'm³'], ['Topla voda', 'm³'], ['Gas', 'm³'], ['Grejanje', 'kWh']];
/** „12345,6”. Brojilo sme da stoji na nuli. */
export const readValue = (t: string): number | null => { const q = t.trim(); if (/^0+([.,]0+)?$/.test(q)) return 0; if (/^\d+[.,]\d{3}$/.test(q) && !/^\d{1,3}\.\d{3}$/.test(q)) return +q.replace(',', '.'); return /^[\d.,\s]+$/.test(q) ? readAmount(q.replace(/^0+(?=\d)/, '')) ?? null : null; };
/** Stanje istog dana se zameni. Manje od prethodnog je greška u kucanju. */
export function addRead(m: Meter, v: number, d: string): Meter | null { const rest = m.reads.filter(r => r.d !== d), before = rest.filter(r => r.d < d).at(-1), after = rest.find(r => r.d > d); return (before && v < before.v) || (after && v > after.v) ? null : { ...m, reads: [...rest, { d, v }].sort((a, b) => a.d.localeCompare(b.d)).slice(-120) }; }
const days = (a: string, b: string) => Math.round((atTime(b, '12:00') - atTime(a, '12:00')) / 864e5);
export type Use = { from: string; to: string; n: number; days: number; /** Svedeno na 30 dana. */ month: number };
export const uses = (m: Meter): Use[] => m.reads.slice(1).map((r, i) => { const a = m.reads[i], k = Math.max(1, days(a.d, r.d)), n = r.v - a.v; return { from: a.d, to: r.d, n, days: k, month: (n / k) * 30 }; });
/** Poslednja potrošnja prema onoj pre nje, u procentima. */
export const change = (m: Meter): number | null => { const u = uses(m), a = u.at(-1), b = u.at(-2); return a && b && b.month > 0 && a.days >= 7 && b.days >= 7 ? Math.round((a.month / b.month - 1) * 100) : null; };
export const cost = (m: Meter): number | null => { const u = uses(m).at(-1); return u && m.price ? u.month * m.price : null; };
/** Dana od poslednjeg stanja. */
export const since = (m: Meter, now: Date): number | null => { const r = m.reads.at(-1); return r ? Math.max(0, days(r.d, dayKey(now))) : null; };
export const num = (n: number) => { const [a, b] = (Math.round(n * 10) / 10).toString().split('.'); return a.replace(/\B(?=(\d{3})+$)/g, '.') + (b ? `,${b}` : ''); };
