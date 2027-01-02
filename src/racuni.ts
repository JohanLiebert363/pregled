// Računi i pretplate: iznos, rok i koliko to iznosi mesečno. Plaćen račun prelazi na sledeći rok.
import { addDays, atTime, type CalEvent, dayKey, pad } from './brief.ts';
import { dayMonth, daysTo, findDate, inDays, nextKey, wrongDate } from './dates.ts';
import { toSerbian } from './govor.ts';
import { tr } from './i18n.ts';

export type Every = 'mesec' | 'godina' | 'jednom';
export type Bill = { id: string; title: string; amount?: number; cur: Currency; /** Sledeći rok. */ due: string; /** Dan u mesecu, da 31. ostane 31. i posle februara. */ day: number; every: Every };
export const CURRENCIES = ['RSD', 'EUR', 'BAM', 'HUF', 'USD'] as const;
export type Currency = (typeof CURRENCIES)[number];
const WORD: [RegExp, Currency][] = [[/^(?:rsd|din(?:ara?|\.)?|дин\S*)$/i, 'RSD'], [/^(?:€|eur\w*|evr[aoi]\w*)$/i, 'EUR'], [/^(?:bam|km)$/i, 'BAM'], [/^(?:huf|ft|forint\w*)$/i, 'HUF'], [/^(?:\$|usd|dolar\w*|dollars?)$/i, 'USD']];
const NUM = '(\\d{1,3}(?:[.\\s]\\d{3})+(?:,\\d{1,2})?|\\d{1,3}(?:,\\d{3})+(?:\\.\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)', CUR = '(€|\\$|(?:rsd|din(?:ara?)?|дин(?:ара)?|eura?|euro|evr[ao]|bam|km|huf|ft|forint\\w*|usd|dolara?|dollars?)(?![\\p{L}]))';

/** "4.500,50", "4,500.50" i "9,99" → broj. */
export function readAmount(s: string): number | undefined {
  const t = s.replace(/\s/g, ''), dec = t.match(/[.,](\d{1,2})$/), whole = (dec ? t.slice(0, -dec[0].length) : t).replace(/[.,]/g, '');
  const n = +`${whole || 0}.${dec?.[1] ?? 0}`;
  return /^\d/.test(t) && Number.isFinite(n) && n > 0 && n < 1e9 ? n : undefined;
}
/** Svi iznosi sa valutom, redom kojim stoje u tekstu. */
export function moneyIn(s: string): { at: number; end: number; amount: number; cur: Currency }[] {
  return [...s.matchAll(new RegExp(`(?<![\\d.,])${NUM}\\s?${CUR}|(?<!\\p{L})${CUR}\\s?${NUM}`, 'giu'))].flatMap(m => { const n = m[1] ?? m[4], c = m[2] ?? m[3], amount = readAmount(n), cur = WORD.find(([re]) => re.test(c))?.[1]; return amount && cur ? [{ at: m.index, end: m.index + m[0].length, amount, cur }] : []; });
}
/** Prvi iznos u tekstu i ono što ostane kad se skloni. Bez valute važi `cur`. */
export function takeMoney(s: string, cur: Currency): { amount: number; cur: Currency; rest: string } | null {
  const t = ` ${s} `, m = t.match(new RegExp(`${NUM}\\s?${CUR}`, 'iu')) ?? t.match(new RegExp(`${CUR}\\s?${NUM}`, 'iu'));
  if (m) { const [a, b] = /^\d/.test(m[1]) ? [m[1], m[2]] : [m[2], m[1]], amount = readAmount(a); return amount ? { amount, cur: WORD.find(([re]) => re.test(b))?.[1] ?? cur, rest: t.replace(m[0], ' ') } : null; }
  const n = t.match(new RegExp(`\\s${NUM}(?=\\s)`)), amount = n && readAmount(n[1]); return n && amount ? { amount, cur, rest: t.replace(n[0], ' ') } : null;
}
/** Isti dan u mesecu, a u kraćem mesecu njegov poslednji dan. */
export const inMonth = (y: number, m: number, day: number) => { const d = new Date(y, m, 1), last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(Math.min(day, last))}`; };
export const nextDue = (day: number, now: Date) => { const k = inMonth(now.getFullYear(), now.getMonth(), day); return k >= dayKey(now) ? k : inMonth(now.getFullYear(), now.getMonth() + 1, day); };

/** Minus odmah ispred cifre. Crtica sa razmakom, kao u „Struja - 4500”, samo odvaja reči. */
const MINUS = /(?:^|\s)[-−]\d/;
/** Zašto se račun ne prima iako je nešto upisano. */
export function billFault(input: string): 'iznos' | 'datum' | null {
  const s = ` ${input.trim()} `, m = s.match(new RegExp(`${NUM}\\s?${CUR}`, 'iu')) ?? s.match(new RegExp(`${CUR}\\s?${NUM}`, 'iu'));
  return MINUS.test(s) ? 'iznos' : wrongDate(` ${toSerbian((m ? s.replace(m[0], ' ') : s).trim())} `) ? 'datum' : null;
}
/** "Struja 4500 din 15. u mesecu", "Netflix 9,99 eur 5.", "Osiguranje 120 € 12. marta godišnje". */
export function parseBill(input: string, now: Date, cur: Currency = 'RSD'): Omit<Bill, 'id'> | null {
  if (billFault(input)) return null;
  let s = ` ${input.trim()} `, amount: number | undefined, money = cur;
  const m = s.match(new RegExp(`${NUM}\\s?${CUR}`, 'iu')) ?? s.match(new RegExp(`${CUR}\\s?${NUM}`, 'iu'));
  if (m) { const [a, b] = /^\d/.test(m[1]) ? [m[1], m[2]] : [m[2], m[1]]; amount = readAmount(a); money = WORD.find(([re]) => re.test(b))?.[1] ?? cur; s = s.replace(m[0], ' '); }
  s = ` ${toSerbian(s.trim())} `;
  let every: Every = 'mesec';
  s = s.replace(/\s(?:godi[šs]nje|svake\s+godine|yearly|annual(?:ly)?|every\s+year|jährlich|évente)(?=[\s,.])/i, () => { every = 'godina'; return ' '; }).replace(/\s(?:jednom|jednokratno|once|einmalig|egyszer)(?=[\s,.])/i, () => { every = 'jednom'; return ' '; })
    .replace(/\s(?:mese[čc]no|svakog\s+meseca|monthly|every\s+month|monatlich|havonta)(?=[\s,.])/i, ' ');
  const f = findDate(s); let due: string, day: number;
  if (f) { due = f.year ? dayKey(new Date(f.year, f.m - 1, f.d)) : nextKey(`${pad(f.m)}-${pad(f.d)}`, now); day = f.d; s = f.rest; }
  else {
    const d = s.match(/\s(?:(?:svakog|do|on\s+the|the|am|every)\s+)?(3[01]|[12]?\d)(?:\.|st|nd|rd|th)(?:\s*(?:u\s+mesecu|of\s+(?:the|each|every)\s+month|im\s+monat))?(?=[\s,])/i);
    day = d && +d[1] ? +d[1] : now.getDate(); if (d) s = s.replace(d[0], ' '); due = nextDue(day, now);
  }
  if (amount === undefined) { const n = s.match(new RegExp(`\\s${NUM}(?=\\s)`)); if (n) { amount = readAmount(n[1]); s = s.replace(n[0], ' '); } }
  const title = s.replace(/\s+/g, ' ').replace(/^[\s,.:-]+|[\s,.:-]+$/g, '');
  return title ? { title: title[0].toUpperCase() + title.slice(1), amount, cur: money, due, day, every } : null;
}
/** Plaćen: sledeći rok, a jednokratan nestaje sa spiska. */
export function pay(list: Bill[], id: string): Bill[] {
  return list.flatMap(b => {
    if (b.id !== id) return [b];
    if (b.every === 'jednom') return [];
    const [y, m] = b.due.split('-').map(Number);
    return [{ ...b, due: b.every === 'godina' ? inMonth(y + 1, m - 1, b.day) : inMonth(y, m, b.day) }];
  });
}
export const sortBills = (list: Bill[]) => [...list].sort((a, b) => a.due.localeCompare(b.due) || a.title.localeCompare(b.title));
export const dueSoon = (list: Bill[], now: Date, days = 7) => sortBills(list).filter(b => daysTo(b.due, now) <= days);
export const money = (n: number, cur: Currency) => { const [a, b] = n.toFixed(2).split('.'); return `${a.replace(/\B(?=(\d{3})+$)/g, '.')}${b === '00' ? '' : `,${b}`} ${cur}`; };
/** Koliko mesečno odlazi, po valutama. Godišnji računi ulaze sa dvanaestinom, a jednokratni ne. */
export function monthly(list: Bill[]): string[] {
  const sum = new Map<Currency, number>();
  for (const b of list) if (b.amount && b.every !== 'jednom') sum.set(b.cur, (sum.get(b.cur) ?? 0) + (b.every === 'godina' ? b.amount / 12 : b.amount));
  return CURRENCIES.filter(c => sum.has(c)).map(c => money(Math.round(sum.get(c)! * 100) / 100, c));
}
export const dueText = (b: Bill, now: Date) => { const n = daysTo(b.due, now); return n < 0 ? tr('Kasni') : inDays(n); };
export const billSub = (b: Bill) => [b.amount ? money(b.amount, b.cur) : '', dayMonth(b.due)].filter(Boolean).join(', ');
/** Kao celodnevni događaji, pa ih vide i pregled, widgeti i traka. */
export const billEvents = (list: Bill[], now: Date): CalEvent[] => dueSoon(list, now, 8).map(b => {
  const key = b.due < dayKey(now) ? dayKey(now) : b.due, start = atTime(key, '00:00');
  return { id: `r${b.id}`, title: tr`Račun: ${b.title}`, start, end: addDays(new Date(start), 1).getTime(), allDay: true, place: b.amount ? money(b.amount, b.cur) : undefined };
});
