// Rođendani, godišnjice i odbrojavanja. U ostatak dana ulaze kao celodnevni događaji, pa ih vide i widgeti, traka i obaveštenja.
import { addDays, atTime, type CalEvent, dayKey, pad } from './brief.ts';
import { plural, tr } from './i18n.ts';
import { toSerbian } from './govor.ts';

export const MONTHS = ['januar', 'februar', 'mart', 'april', 'maj', 'jun', 'jul', 'avgust', 'septembar', 'oktobar', 'novembar', 'decembar'];
/** `md` je "MM-DD". Kod rođendana je `year` godina rođenja (ne mora da postoji), a kod odbrojavanja godina tog dana. */
export type Special = { id: string; title: string; md: string; year?: number; yearly: boolean };

const M = MONTHS.map(m => (m.endsWith('bar') ? `${m.slice(0, -2)}(?:ar|ra)` : `${m}a?`)).join('|');
const FULL = new RegExp(`\\s(?:(?:do|za|na|od)\\s+)?(\\d{1,2})\\.?\\s*(${M})(?:\\s+(\\d{4})\\.?)?(?=[\\s,.])`, 'i');
const SHORT = /\s(?:(?:do|za|na|od)\s+)?(\d{1,2})\.\s?(\d{1,2})\.(?:\s?(\d{4})\.?)?(?=[\s,])/;
const real = (d: number, m: number, y = 2028) => m >= 1 && m <= 12 && d >= 1 && new Date(y, m, 0).getDate() >= d;

/** "12. marta", "12.3." ili "12.3.2027." i tekst bez toga. Očekuje razmak na početku i kraju. */
export function findDate(s: string): { d: number; m: number; year?: number; rest: string } | null {
  const a = s.match(FULL), b = a ? null : s.match(SHORT), hit = a ?? b;
  if (!hit) return null;
  const d = +hit[1], m = a ? MONTHS.findIndex(x => a[2].toLowerCase().startsWith(x.slice(0, 3))) + 1 : +hit[2], year = hit[3] ? +hit[3] : undefined;
  return real(d, m, year) ? { d, m, year, rest: s.replace(hit[0], ' ') } : null;
}
/** Piše datum koji ne postoji, na primer 30. februar ili 31.4. */
export const wrongDate = (s: string) => (FULL.test(s) || SHORT.test(s)) && !findDate(s);
const keyOf = (y: number, md: string) => { const [m, d] = md.split('-').map(Number); return dayKey(new Date(y, m - 1, Math.min(d, new Date(y, m, 0).getDate()))); };
/** Prvi takav dan od danas. */
export const nextKey = (md: string, now: Date) => { const k = keyOf(now.getFullYear(), md); return k >= dayKey(now) ? k : keyOf(now.getFullYear() + 1, md); };
/** Dan na koji pada. Odbrojavanje može da bude i prošlo. */
export const dateOf = (s: Special, now: Date) => (s.yearly ? nextKey(s.md, now) : keyOf(s.year ?? now.getFullYear(), s.md));
export const daysTo = (key: string, now: Date) => Math.round((atTime(key, '12:00') - atTime(dayKey(now), '12:00')) / 864e5);
export const inDays = (n: number) => (n === 0 ? tr('danas') : n === 1 ? tr('sutra') : tr`za ${plural(n, 'dan', 'dana', 'dana')}`);
export const dayMonth = (key: string) => tr`${+key.slice(8)}. ${tr(MONTHS[+key.slice(5, 7) - 1])}`;

const BIRTH = /rođendan|rodjendan|rodendan|birthday|geburtstag|születésnap/i, YEARLY = /rođendan|rodjendan|rodendan|birthday|anniversary|geburtstag|jahrestag|születésnap|évforduló|godišnjic|godisnjic|(?:^|\s)slava(?=\s|$)|svake\s+godine/i, COUNT = /^\s*odbroj(?:avanje|avaj|)\s+(?:dane\s+)?(?:do\s+)?/i;
export const isSpecial = (said: string) => { const text = toSerbian(said); return YEARLY.test(text) || COUNT.test(`${text} `); };

/** "rođendan Ane 12. marta 1998", "odbrojavaj do 15. jula more". Bez datuma vraća null. */
export function parseSpecial(said: string, now: Date): Omit<Special, 'id'> | null {
  const text = toSerbian(said);
  const yearly = YEARLY.test(text), f = findDate(` ${text.trim().replace(/^odbroj(?:avanje|avaj|)\s+(?:dane\s+)?(?=do\s)/i, '')} `);
  if (!f) return null;
  const title = f.rest.replace(COUNT, ' ').replace(/svake\s+godine/i, ' ').replace(/\s+(?:je|u|na)\s*$/i, ' ').replace(/\s+/g, ' ').replace(/^[\s,.:]+|[\s,.:]+$/g, '');
  if (!title) return null;
  const md = `${pad(f.m)}-${pad(f.d)}`;
  return { title: title[0].toUpperCase() + title.slice(1), md, yearly, year: yearly ? f.year : f.year ?? +nextKey(md, now).slice(0, 4) };
}

export function detail(s: Special, now: Date): string {
  const n = s.yearly && s.year ? +dateOf(s, now).slice(0, 4) - s.year : 0;
  return n > 0 ? (BIRTH.test(s.title) ? tr`puni ${plural(n, 'godinu', 'godine', 'godina')}` : plural(n, 'godina', 'godine', 'godina')) : '';
}
/** Datumi od danas pa nadalje, najbliži prvi. */
export const upcoming = (list: Special[], now: Date) => list.map(s => { const key = dateOf(s, now); return { s, key, days: daysTo(key, now), detail: detail(s, now) }; })
  .filter(x => x.days >= 0).sort((a, b) => a.days - b.days);

export const dateEvents = (list: Special[], now: Date): CalEvent[] => upcoming(list, now).filter(x => x.days <= 8).map(({ s, key, detail: place }) => {
  const start = atTime(key, '00:00');
  return { id: `d${s.id}-${key}`, title: s.title, start, end: addDays(new Date(start), 1).getTime(), allDay: true, place: place ? place[0].toUpperCase() + place.slice(1) : undefined };
});
/** Prošla odbrojavanja se sklanjaju. Vraća isti niz ako nema šta. */
export const tidyDates = (list: Special[], now: Date) => (list.some(s => daysTo(dateOf(s, now), now) < 0) ? list.filter(s => daysTo(dateOf(s, now), now) >= 0) : list);
