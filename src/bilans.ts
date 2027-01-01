// Prihodi i bilans: koliko je stiglo, koliko otišlo i šta ostaje, po mesecima. Čista logika, samo na telefonu.
import { plain } from './assistant.ts';
import { dayKey, pad } from './brief.ts';
import { tr } from './i18n.ts';
import { type Currency, inMonth, money } from './racuni.ts';
import { type Cat, CATS, parseSpend, type Spend } from './troskovi.ts';

export type Income = { id: string; title: string; amount: number; cur: Currency; /** Kad je stiglo, ili prvi put ako stiže svakog meseca. */ date: string; every?: boolean; /** Poslednji mesec u kom je stiglo, YYYY-MM. */ until?: string };
export type Incomes = { list: Income[] };
export const PRIHODI = 'prihodi', NO_INCOMES: Incomes = { list: [] }, MOST_INCOMES = 1000;
/** Mesec pomeren za `n`. */
export const moved = (ym: string, n: number) => { const [y, m] = ym.split('-').map(Number), d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
/** Prihodi jednog meseca, sa danom u kom stižu. Mesečni se ponavljaju dok se ne prekinu. */
export const incomesIn = (v: Incomes, ym: string): Income[] => v.list.flatMap(i => { const from = i.date.slice(0, 7); if (!i.every) return from === ym ? [i] : []; if (ym < from || (i.until && ym > i.until)) return []; const [y, m] = ym.split('-').map(Number); return [{ ...i, date: inMonth(y, m - 1, +i.date.slice(8)) }]; }).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
const round = (n: number) => Math.round(n * 100) / 100, sum = (l: { amount: number }[]) => round(l.reduce((a, q) => a + q.amount, 0));
export type Balance = { ym: string; cur: Currency; in: number; out: number; left: number; /** Koliki deo prihoda ostaje, samo kad ima prihoda. */ part?: number; /** Zakazano, a još nije stiglo. */ soon: number; others: string[]; cats: { cat: Cat; sum: number; part: number }[]; spends: Spend[]; incomes: Income[] };
/** Valuta u kojoj ima najviše upisa. */
export function mainCur(v: Incomes, spends: Spend[], home: Currency): Currency { const n = new Map<Currency, number>(); for (const q of [...v.list, ...spends.slice(-300)]) n.set(q.cur, (n.get(q.cur) ?? 0) + 1); return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? home; }
export function balance(v: Incomes, spends: Spend[], ym: string, cur: Currency, now: Date): Balance {
  const today = dayKey(now), all = incomesIn(v, ym), came = all.filter(i => i.date <= today), gone = spends.filter(s => s.date.startsWith(ym)), inn = sum(came.filter(i => i.cur === cur)), mine = gone.filter(s => s.cur === cur), out = sum(mine), others = new Map<Currency, number>();
  for (const i of came) if (i.cur !== cur) others.set(i.cur, (others.get(i.cur) ?? 0) + i.amount); for (const s of gone) if (s.cur !== cur) others.set(s.cur, (others.get(s.cur) ?? 0) - s.amount);
  return { ym, cur, in: inn, out, left: round(inn - out), ...(inn > 0 && { part: (inn - out) / inn }), soon: sum(all.filter(i => i.date > today && i.cur === cur)), others: [...others].map(([c, n]) => money(round(n), c)),
    cats: CATS.map(([cat]) => ({ cat, sum: sum(mine.filter(s => s.cat === cat)) })).filter(c => c.sum > 0).sort((a, b) => b.sum - a.sum).map(c => ({ ...c, part: c.sum / out })), spends: [...gone].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)), incomes: all };
}
/** Prvi mesec u kom ima bilo šta, da strelica ne ide u prazno. */
export const firstMonth = (v: Incomes, spends: Spend[], now: Date) => [...v.list.map(i => i.date), ...spends.map(s => s.date), dayKey(now)].sort()[0].slice(0, 7);
/** Prosek celih prošlih meseci, najviše dvanaest. Tekući mesec nije gotov, pa se ne računa. */
export function usual(v: Incomes, spends: Spend[], cur: Currency, now: Date): { n: number; in: number; out: number; left: number } | null {
  const ym = dayKey(now).slice(0, 7), l = Array.from({ length: 12 }, (_, i) => balance(v, spends, moved(ym, -1 - i), cur, now)).filter(b => b.in > 0 && b.out > 0); if (!l.length) return null;
  const a = (k: 'in' | 'out' | 'left') => Math.round(l.reduce((t, b) => t + b[k], 0) / l.length); return { n: l.length, in: a('in'), out: a('out'), left: a('left') };
}
const LEAD = /^(?:(?:danas|juče|juce)\s+)?(?:(?:primi(?:o|la)|zaradi(?:o|la)|dobi(?:o|la))(?:\s+sam)?|prihodi?|priliv|uplata|(?:stigla|legla|sela)(?:\s+mi)?(?:\s+je)?(?=\s+plata)|i\s+(?:earned|received|got\s+paid)|earned|income|einnahmen?|eingang|ich\s+habe(?=.*\s(?:verdient|erhalten|bekommen))|bevétel|kerestem|kaptam)(?=[\s:,]|$)\s*:?/iu;
/** „plata 90000”, „prodaja bicikla 15.000 juče”. Naziv ne mora. */
export function parseIncome(text: string, now: Date, cur: Currency): Omit<Income, 'id'> | null {
  const t = text.trim().replace(LEAD, '').replace(/\s(?:verdient|erhalten|bekommen)[.!]?$/i, '').trim(), p = parseSpend(t, now, cur) ?? parseSpend(`${t} ${tr('Prihod')}`, now, cur); if (!p) return null;
  return { title: p.title.replace(/^od\s+/i, '').replace(/^\p{L}/u, c => c.toUpperCase()), amount: p.amount, cur: p.cur, date: p.date };
}
/** Upis bez otvaranja alata. Traži reč o prihodu, a uz „dobio sam” i valutu, da „dobio sam 5 iz fizike” ne postane novac. */
export function saidIncome(text: string, now: Date, cur: Currency): Omit<Income, 'id'> | null {
  const q = plain(text).trim(); if (/\?|^(?:da li|koliko)/.test(q)) return null;
  const pay = /^(?:(?:stigla|legla|sela)\s+(?:mi\s+)?(?:je\s+)?plata|plata|salary|gehalt|fizetes)\s*:?\s+\d/.test(q), sure = /^(?:(?:danas|juce)\s+)?(?:zaradi(?:o|la)|prihod|priliv|i earned|earned|i got paid|income|einnahme|bevetel|kerestem)\b/.test(q), cash = /\d\s*(?:din|rsd|dinar|evr|eur|€|ft\b|huf|forint|km\b|bam|usd|\$|dollar|dolar)/.test(q) || /€\s*\d|\$\s*\d/.test(text);
  return pay || sure || (LEAD.test(text.trim()) && cash && !/\b(?:poklon|racun|kazn|popust)/.test(q)) ? parseIncome(text, now, cur) : null;
}
export const addIncome = (v: Incomes, i: Income): Incomes => ({ list: [...v.list, i].slice(-MOST_INCOMES) });
/** Mesečni prihod koji više ne stiže: raniji meseci ostaju. */
export const endIncome = (v: Incomes, id: string, ym: string): Incomes => ({ list: v.list.flatMap(i => (i.id !== id ? [i] : i.date.slice(0, 7) >= ym ? [] : [{ ...i, until: moved(ym, -1) }])) });
