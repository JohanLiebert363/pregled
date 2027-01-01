// Ko kome duguje. Plus znači da duguju tebi, minus da ti duguješ. Čista logika, samo na telefonu.
import { plain } from './assistant.ts';
import { dayKey } from './brief.ts';
import { type Currency, CURRENCIES, takeMoney } from './racuni.ts';

export type Debt = { id: string; who: string; n: number; cur: Currency; d: string; what?: string };
export type Debts = { list: Debt[] };
export const DUGOVI = 'dugovi', NO_DEBTS: Debts = { list: [] };
const MOST = 1000, cents = (n: number) => Math.round(n * 100) / 100;
/** „Marku” i „Marko” su isti čovek: poredi se početak imena, a mora da bude samo jedan takav. */
export function sameWho(name: string, list: Debt[]): string { const n = plain(name.trim()), all = [...new Set(list.map(d => d.who))], exact = all.find(w => plain(w) === n); if (exact) return exact; const stem = n.slice(0, Math.max(3, n.length - 2)), near = n.length < 3 ? [] : all.filter(w => { const p = plain(w); return p.startsWith(stem) && Math.abs(p.length - n.length) <= 2 && !p.includes(' ') && !n.includes(' '); }); return near.length === 1 ? near[0] : name.trim().replace(/^./u, c => c.toUpperCase()); }
/** „Ana mi duguje 500 din za pizzu”, „dugujem Marku 20 eur”. */
export function parseDebt(text: string, cur: Currency, list: Debt[]): Omit<Debt, 'id' | 'd'> | null {
  const t = text.trim().replace(/[.!]+$/, ''), m = takeMoney(t, cur); if (!m || /\?$/.test(t)) return null;
  const rest = m.rest.replace(/\s+/g, ' ').trim(), name = "([\\p{L}'-]+(?: [\\p{Lu}][\\p{L}'-]+)?)", why = '(?:\\s+(?:za|for|für|wegen)\\s+(.+))?$';
  const me = rest.match(new RegExp(`^${name}\\s+(?:mi\\s+duguje|owes\\s+me|schuldet\\s+mir|tartozik\\s+nekem)${why}`, 'iu')), him = rest.match(new RegExp(`^(?:dugujem|i\\s+owe|ich\\s+schulde|tartozom)\\s+${name}${why}`, 'iu')), a = me ?? him; if (!a) return null;
  return { who: sameWho(a[1], list), n: me ? m.amount : -m.amount, cur: m.cur, ...(a[2] && { what: a[2].slice(0, 80) }) };
}
export const addDebt = (v: Debts, d: Omit<Debt, 'id' | 'd'>, now: Date): Debts => ({ list: [...v.list, { ...d, n: cents(d.n), id: `${now.getTime()}-${v.list.length}`, d: dayKey(now) }].slice(-MOST) });
export const dropDebt = (v: Debts, id: string): Debts => ({ list: v.list.filter(d => d.id !== id) });
export type Person = { who: string; sums: { cur: Currency; n: number }[]; last: string };
/** Stanje po osobi i valuti. Valute se ne preračunavaju. */
export function people(v: Debts): Person[] { return [...new Set(v.list.map(d => d.who))].map(who => { const own = v.list.filter(d => d.who === who); return { who, last: own.at(-1)!.d, sums: CURRENCIES.map(cur => ({ cur, n: cents(own.filter(d => d.cur === cur).reduce((a, d) => a + d.n, 0)) })).filter(q => q.n !== 0) }; }).sort((a, b) => +!!b.sums.length - +!!a.sums.length || b.last.localeCompare(a.last)); }
export const totals = (v: Debts) => CURRENCIES.map(cur => { const s = people(v).flatMap(p => p.sums).filter(q => q.cur === cur); return { cur, me: cents(s.filter(q => q.n > 0).reduce((a, q) => a + q.n, 0)), them: cents(0 - s.filter(q => q.n < 0).reduce((a, q) => a + q.n, 0)) }; }).filter(t => t.me || t.them);
/** Izmireno: upiše se suprotan iznos, pa istorija ostaje. */
export const settle = (v: Debts, who: string, now: Date, what: string): Debts => (people(v).find(p => p.who === who)?.sums ?? []).reduce((a, s) => addDebt(a, { who, n: -s.n, cur: s.cur, what }, now), v);
/** Račun za društvo: svako daje jednako, a ti si platio sve. */
export const share = (sum: number, others: number) => cents(sum / (others + 1));
