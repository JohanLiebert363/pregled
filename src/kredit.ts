// Kredit: rata, ukupna kamata i šta se dobije kad se plati malo više. Čista logika, samo na telefonu.
import type { Currency } from './racuni.ts';

export type Loan = { id: string; title: string; /** Koliko je pozajmljeno. */ sum: number; /** Godišnja kamata u procentima. */ rate: number; /** Broj rata. */ n: number; cur: Currency; /** Mesec prve rate, „2027-01”. */ from: string };
export type Loans = { list: Loan[] };
export const KREDIT = 'kredit', NO_LOANS: Loans = { list: [] }, MOST = 20;
type Terms = Pick<Loan, 'sum' | 'rate' | 'n'>;
const cents = (x: number) => Math.round(x * 100) / 100;
/** Jednake mesečne rate (anuitet). */
export function monthly({ sum, rate, n }: Terms): number { const q = rate / 1200; return cents(q ? (sum * q) / (1 - (1 + q) ** -n) : sum / n); }
/** Koliko traje i koliko kamate ode kad se svakog meseca plati `extra` više. Poslednja rata je koliko je ostalo. */
export function run(t: Terms, extra = 0): { months: number; interest: number; left: number[] } {
  const q = t.rate / 1200, pay = monthly(t) + Math.max(0, extra), left: number[] = []; let rest = t.sum, interest = 0;
  while (rest > 0.005 && left.length < t.n) { const k = rest * q; interest += k; rest = left.length === t.n - 1 && !extra ? 0 : Math.max(0, rest + k - pay); left.push(cents(rest)); }
  return { months: left.length, interest: cents(interest), left };
}
/** Koliko je rata do sada došlo na red. Rata za tekući mesec se računa kao plaćena. */
export function paid(l: Pick<Loan, 'from' | 'n'>, now: Date): number { const [y, m] = l.from.split('-').map(Number); return Math.max(0, Math.min(l.n, (now.getFullYear() - y) * 12 + now.getMonth() + 1 - m + 1)); }
export const owed = (l: Loan, now: Date): number => { const k = paid(l, now); return k ? run(l).left[k - 1] ?? 0 : l.sum; };
export const lastMonth = (l: Pick<Loan, 'from'>, months: number): string => { const [y, m] = l.from.split('-').map(Number), d = new Date(y, m - 1 + months - 1, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
/** „6,5” ili „6.5%”. Prazno ili iznad 200 ne prolazi, a nula je beskamatni kredit. */
export const readRate = (s: string): number | null => { const m = s.trim().match(/^(\d{1,3}(?:[.,]\d{1,3})?)\s*%?$/); if (!m) return null; const x = Number(m[1].replace(',', '.')); return x <= 200 ? x : null; };
