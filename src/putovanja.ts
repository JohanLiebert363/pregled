// Putovanja: plan po danima i koliko je potrošeno. Čista logika, samo na telefonu.
import { addDays, atTime, type CalEvent, dayKey, parseTask } from './brief.ts';
import { type Currency, takeMoney } from './racuni.ts';
import { parseWish } from './zelje.ts';

export type Stop = { id: string; d: string; t: string; time?: string };
export type Paid = { id: string; t: string; n: number };
export type Trip = { id: string; title: string; from: string; to: string; cur: Currency; budget?: number; plan: Stop[]; paid: Paid[]; note?: string };
export type Trips = { list: Trip[] };
export const PUTOVANJA = 'putovanja', NO_TRIPS: Trips = { list: [] }, LONGEST = 60;
const noon = (k: string) => atTime(k, '12:00'), diff = (a: string, b: string) => Math.round((noon(a) - noon(b)) / 864e5);
export const daysOfTrip = (t: Pick<Trip, 'from' | 'to'>) => Array.from({ length: Math.min(LONGEST, Math.max(1, diff(t.to, t.from) + 1)) }, (_, i) => dayKey(addDays(new Date(noon(t.from)), i)));
/** Kraj pre početka nema smisla, pa se pomera onaj drugi. */
export const span = (t: Trip, p: { from?: string; to?: string }): Trip => { const from = p.from ?? t.from, to = p.to ?? t.to; return to >= from ? { ...t, from, to } : p.from ? { ...t, from, to: from } : { ...t, from: to, to }; };
export type When = { kind: 'pre'; n: number } | { kind: 'sad'; n: number; of: number } | { kind: 'posle' };
export const whenOf = (t: Trip, now: Date): When => { const k = dayKey(now); return k < t.from ? { kind: 'pre', n: diff(t.from, k) } : k <= t.to ? { kind: 'sad', n: diff(k, t.from) + 1, of: diff(t.to, t.from) + 1 } : { kind: 'posle' }; };
/** Trenutno, pa najbliže, pa prošla od najnovijeg. */
export const sorted = (v: Trips, now: Date) => { const k = dayKey(now), old = (t: Trip) => t.to < k; return [...v.list].sort((a, b) => +old(a) - +old(b) || (old(a) ? b.from.localeCompare(a.from) : a.from.localeCompare(b.from))); };
export const saveTrip = (v: Trips, t: Trip): Trips => ({ list: v.list.some(q => q.id === t.id) ? v.list.map(q => (q.id === t.id ? t : q)) : [...v.list, t].slice(-100) });
/** „u 10h muzej” dobija vreme. Dan je uvek onaj koji je izabran. */
export function parseStop(text: string, d: string, now: Date): Omit<Stop, 'id'> | null { const q = parseTask(text, now, d), t = (q?.title ?? text).trim().slice(0, 120); return t ? { d, t, ...(q?.time && { time: q.time }) } : null; }
export const stopsOn = (t: Trip, d: string) => t.plan.filter(q => q.d === d).sort((a, b) => (a.time ?? '99').localeCompare(b.time ?? '99'));
/** „večera 25”. Druga valuta se ne meša, jer se ovde ne preračunava. */
export function parsePaid(text: string, cur: Currency): Omit<Paid, 'id'> | 'valuta' | null { const m = takeMoney(text, cur); if (m && m.cur !== cur) return 'valuta'; const w = parseWish(/^\s*\d/.test(text) ? text.replace(/^\s*([\d.,]+)\s*(.*)$/, '$2 $1') : text, cur); return w?.sum ? { t: w.title, n: w.sum } : null; }
export const spent = (t: Trip) => t.paid.reduce((a, q) => a + q.n, 0);
/** Koliko dnevno ostaje do kraja puta. */
export function perDay(t: Trip, now: Date): number | null { if (!t.budget) return null; const k = dayKey(now), days = k > t.to ? 0 : diff(t.to, k > t.from ? k : t.from) + 1; return days ? Math.max(0, (t.budget - spent(t)) / days) : null; }
/** U kalendaru je put ceo dan, a stavke sa vremenom su sat vremena. */
export const tripEvents = (v: Trips, now: Date): CalEvent[] => { const a = dayKey(addDays(now, -1)), b = dayKey(addDays(now, 8)); return v.list.flatMap(t => t.plan.filter(q => q.time && q.d >= a && q.d <= b && q.d >= t.from && q.d <= t.to).map(q => ({ id: `put${q.id}`, title: q.t, start: atTime(q.d, q.time!), end: atTime(q.d, q.time!) + 36e5, allDay: false, place: t.title }))); };
