// Garancije: šta je kupljeno, do kada važi i gde je račun. Čista logika, samo na telefonu.
import { atTime, dayKey } from './brief.ts';

export type Warranty = { id: string; title: string; /** Dan kupovine. */ from: string; months: number; /** Gde je račun ili broj. */ note?: string };
export type Warranties = { list: Warranty[] };
export const GARANCIJE = 'garancije', NO_WARRANTIES: Warranties = { list: [] }, TERMS = [6, 12, 24, 36, 60, 120];
/** Poslednji dan. Od 31. januara na mesec dana je 28. februar, ne mart. */
export function until(w: Pick<Warranty, 'from' | 'months'>): string { const [y, m, d] = w.from.split('-').map(Number), last = new Date(y, m + w.months, 0).getDate(); return dayKey(new Date(y, m - 1 + w.months, Math.min(d, last))); }
export const daysLeft = (w: Warranty, now: Date) => Math.round((atTime(until(w), '12:00') - atTime(dayKey(now), '12:00')) / 864e5);
/** Prvo one koje uskoro ističu, a istekle na kraju. */
export const byEnd = (v: Warranties, now: Date) => v.list.map(w => ({ w, left: daysLeft(w, now), part: Math.max(0, Math.min(1, daysLeft(w, now) / Math.max(1, (atTime(until(w), '12:00') - atTime(w.from, '12:00')) / 864e5))) })).sort((a, b) => +(a.left < 0) - +(b.left < 0) || a.left - b.left);
export const saveWarranty = (v: Warranties, w: Warranty): Warranties => ({ list: v.list.some(q => q.id === w.id) ? v.list.map(q => (q.id === w.id ? w : q)) : [...v.list, w].slice(-300) });
