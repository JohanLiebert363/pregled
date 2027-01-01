// Pretplate: koliko koštaju godišnje i koje se ne koriste. Računa iz spiska računa. Čista logika, samo na telefonu.
import { addDays, atTime, dayKey } from './brief.ts';
import { type Bill, CURRENCIES, type Currency } from './racuni.ts';

export type Use = 'cesto' | 'ponekad' | 'ne';
/** Ocena koliko se šta koristi, po računu. Računi koji se ne mogu otkazati, kao struja, stoje pod `stalni`. */
export type Subs = { use: Record<string, Use>; fixed: string[] };
export const PRETPLATE = 'pretplate', NO_SUBS: Subs = { use: {}, fixed: [] }, USES: Record<Use, string> = { cesto: 'Često', ponekad: 'Ponekad', ne: 'Ne koristim' };
export const perYear = (b: Bill) => (b.amount ?? 0) * (b.every === 'godina' ? 1 : 12);
const total = (l: Bill[]) => CURRENCIES.map(cur => ({ cur, n: Math.round(l.filter(b => b.cur === cur).reduce((a, b) => a + perYear(b), 0) * 100) / 100 })).filter(q => q.n > 0);
export type Look = { rows: Bill[]; fixed: Bill[]; all: { cur: Currency; n: number }[]; /** Koliko bi ostalo kad bi se otkazalo ono što se ne koristi. */ save: { cur: Currency; n: number }[] };
export function look(bills: Bill[], v: Subs): Look { const own = bills.filter(b => b.every !== 'jednom'), by = (a: Bill, b: Bill) => CURRENCIES.indexOf(a.cur) - CURRENCIES.indexOf(b.cur) || perYear(b) - perYear(a), rows = own.filter(b => !v.fixed.includes(b.id)).sort(by); return { rows, fixed: own.filter(b => v.fixed.includes(b.id)).sort(by), all: total(own), save: total(rows.filter(b => v.use[b.id] === 'ne')) }; }
export const setUse = (v: Subs, id: string, u: Use): Subs => { const { [id]: was, ...use } = v.use; return { ...v, use: was === u ? use : { ...use, [id]: u } }; };
export const setFixed = (v: Subs, id: string): Subs => ({ ...v, fixed: v.fixed.includes(id) ? v.fixed.filter(q => q !== id) : [...v.fixed, id] });
/** Dan za otkazivanje: tri dana pre naplate, ali ne u prošlosti. */
export const cancelOn = (b: Bill, now: Date) => { const k = dayKey(addDays(new Date(atTime(b.due, '12:00')), -3)), t = dayKey(now); return k > t ? k : t; };
