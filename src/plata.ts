// Do plate: koliko danas može da se potroši, a da računi budu plaćeni i da ostane do sledeće plate. Čista logika, na telefonu.
import { addDays, atTime, dayKey } from './brief.ts';
import { type Bill, type Currency, inMonth, nextDue } from './racuni.ts';
import type { Spend } from './troskovi.ts';

/** `now` je koliko je para bilo u jednom trenutku, kad se ne računa od cele plate. */
export type Pay = { day?: number; sum?: number; cur: Currency; /** Na stranu od svake plate. */ keep?: number; now?: { n: number; d: string; at: number } };
export const PLATA = 'plata', NO_PAY: Pay = { cur: 'RSD' };
/** Poslednja i sledeća plata. Plata koja stiže danas je poslednja. */
export function span(day: number, now: Date): { from: string; next: string } {
  const next = nextDue(day, addDays(now, 1)), [y, m] = next.split('-').map(Number); return { from: inMonth(y, m - 2, day), next };
}
export type Left = { /** Još danas. */ today: number; /** Ceo današnji deo. */ perDay: number; days: number; next: string; /** Slobodno do plate. */ left: number; base: number; keep: number; spent: number; bills: { title: string; sum: number; due: string }[]; others: boolean };
const stamp = (s: Spend) => s.at ?? (parseInt(s.id, 10) || 0);
export function left(p: Pay, spends: Spend[], bills: Bill[], now: Date): Left | null {
  if (!p.day) return null; const today = dayKey(now), { from, next } = span(p.day, now), fresh = p.now && p.now.d >= from ? p.now : undefined, base = fresh?.n ?? p.sum; if (base === undefined) return null;
  const start = fresh?.d ?? from, inside = spends.filter(s => s.date <= today && (fresh ? s.date > start || (s.date === start && stamp(s) > fresh.at) : s.date >= start)), mine = inside.filter(s => s.cur === p.cur);
  const due = bills.filter(b => b.amount && b.due < next), owed = due.filter(b => b.cur === p.cur).map(b => ({ title: b.title, sum: b.amount!, due: b.due })).sort((a, b) => a.due.localeCompare(b.due));
  const spent = mine.reduce((a, s) => a + s.amount, 0), keep = fresh ? 0 : p.keep ?? 0, free = base - keep - spent - owed.reduce((a, b) => a + b.sum, 0), days = Math.max(1, Math.round((atTime(next, '12:00') - atTime(today, '12:00')) / 864e5));
  // Plaćen račun je već bio odvojen, pa ne jede današnji deo.
  const used = mine.filter(s => s.date === today && !s.bill).reduce((a, s) => a + s.amount, 0), perDay = Math.max(0, (free + used) / days);
  return { today: free < 0 ? free : perDay - used, perDay, days, next, left: free, base, keep, spent, bills: owed, others: inside.length > mine.length || due.length > owed.length };
}
/** Na ceo dinar ili forintu, na cent za evro. */
export const round = (n: number, cur: Currency) => (cur === 'EUR' || cur === 'BAM' || cur === 'USD' ? Math.trunc(n * 100) / 100 : Math.trunc(n));
