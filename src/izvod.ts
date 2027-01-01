// Izvod iz banke: CSV fajl postane troškovi, bez onoga što je već upisano. Čita se na telefonu i nigde se ne šalje. Čista logika.
import { plain } from './assistant.ts';
import { dayKey, pad } from './brief.ts';
import { CURRENCIES, type Currency, readAmount } from './racuni.ts';
import { csv } from './selidba.ts';
import { learned, type Spend } from './troskovi.ts';
import { cleanText } from './unos.ts';

export type Line = { date: string; title: string; amount: number; cur: Currency; /** Novac je stigao, a nije otišao. */ in: boolean };
export type Statement = { lines: Line[]; /** Redovi bez datuma ili iznosa. */ lost: number; /** U fajlu nema minusa, pa se ne zna šta je stiglo. */ blind: boolean };
export const MOST_LINES = 2000;
/** Zaglavlja banaka na četiri jezika. Duguje je ono što odlazi sa računa, a potražuje ono što stiže. */
const HEAD = {
  date: /^(datum|date|booking ?date|transaction ?date|buchungstag|buchungsdatum|konyveles|tranzakcio datuma|datum (?:transakcije|valute|knjizenja|izvrsenja|prometa)|completed date|started date|valuta ?datum|valuta$)/,
  out: /^(duguje|isplat|zaduzenj|troskovi|debit|paid out|withdraw|soll|ausgab|belastung|terheles|rashod)/,
  in: /^(potrazuje|uplat|odobrenj|credit|paid in|deposit|haben|eingang|gutschrift|jovairas|prihod)/,
  sum: /^(iznos|amount|betrag|umsatz|osszeg|suma|value)/,
  cur: /^(valuta|currency|wahrung|waehrung|devizanem|oznaka valute)/,
  title: /^(opis|naziv|primalac|svrha|trgovac|prodajno|description|details|payee|merchant|name|narrative|reference|empfanger|beguns?tigter|verwendungszweck|auftraggeber|buchungstext|kozlemeny|partner|kedvezmenyezett|leiras|mesto)/,
};
const head = (s: string) => plain(s).replace(/["\uFEFF]/g, '').replace(/[_/.-]+/g, ' ').replace(/\s+/g, ' ').trim();
function dateOf(s: string, monthFirst: boolean): string | null {
  const t = s.trim(), iso = t.match(/^(\d{4})[-./ ]+(\d{1,2})[-./ ]+(\d{1,2})/), m = iso ? null : t.match(/^(\d{1,2})[-./ ]+(\d{1,2})[-./ ]+(\d{4}|\d{2})(?!\d)/); if (!iso && !m) return null;
  const [y, a, b] = iso ? [+iso[1], +iso[2], +iso[3]] : [+m![3] + (m![3].length === 2 ? 2000 : 0), ...(monthFirst ? [+m![1], +m![2]] : [+m![2], +m![1]])], d = new Date(y, a - 1, b); return d.getFullYear() === y && d.getMonth() === a - 1 && d.getDate() === b ? `${y}-${pad(a)}-${pad(b)}` : null;
}
/** „-1.234,56 RSD”, „12.50-”, „(12.50)”. */
function sumOf(s: string): { n: number; minus: boolean; cur?: Currency } | null {
  const t = s.replace(/[\u00A0\u202F]/g, ' ').trim(), cur = CURRENCIES.find(c => t.toUpperCase().includes(c)) ?? (t.includes('€') ? 'EUR' : t.includes('$') ? 'USD' : /\bdin/i.test(t) ? 'RSD' : undefined), digits = t.replace(/[^\d.,]/g, ''), n = digits && readAmount(digits);
  return n ? { n, minus: /^\(.*\)$/.test(t) || /[-−–]\s*\d/.test(t) || /\d\s*[-−–]$/.test(t.replace(/[A-Za-z€$. ]+$/, '')), ...(cur && { cur }) } : null;
}
const tidy = (s: string) => { const t = cleanText(s).replace(/\uFFFD/g, '').replace(/\b\d{6,}\b|\b\d{4}[*xX]{2,}[\d*xX]*\b|[*xX]{4,}\d*/g, ' ').replace(/\s+/g, ' ').replace(/^[\s,.:;*/-]+|[\s,.:;*/-]+$/g, '').slice(0, 60).trim(); return t === t.toUpperCase() && /\p{L}{4}/u.test(t) ? t.toLowerCase().replace(/(?<=^|[\s.&/-])\p{L}/gu, c => c.toUpperCase()) : t; };
/** null kad u fajlu nema kolone sa datumom i iznosom. Pre tabele sme da stoji nekoliko redova o računu. */
export function readStatement(raw: string, home: Currency): Statement | null {
  const text = raw.replace(/^\uFEFF/, '').slice(0, 4e6), top = text.split('\n').slice(0, 40).join('\n'), sep = [';', '\t', ','].map(c => [c, top.split(c).length] as const).sort((a, b) => b[1] - a[1])[0][0], rows = csv(text, sep);
  const at = rows.slice(0, 40).findIndex(r => { const h = r.map(head); return h.some(q => HEAD.date.test(q)) && h.some(q => HEAD.sum.test(q) || HEAD.out.test(q)); }); if (at < 0) return null;
  const h = rows[at].map(head), date = h.findIndex(q => HEAD.date.test(q)), out = h.findIndex(q => HEAD.out.test(q)), inn = h.findIndex(q => HEAD.in.test(q)), sum = h.findIndex(q => HEAD.sum.test(q)), cur = h.findIndex((q, i) => i !== date && HEAD.cur.test(q)), titles = h.flatMap((q, i) => (HEAD.title.test(q) ? [i] : []));
  const body = rows.slice(at + 1).slice(0, MOST_LINES), slash = body.map(r => r[date]?.trim().match(/^(\d{1,2})\/(\d{1,2})\//)).filter(m => !!m), monthFirst = slash.some(m => +m![2] > 12) && !slash.some(m => +m![1] > 12);
  const head0 = rows.slice(0, at + 1).flat().join(' ').toUpperCase(), all = CURRENCIES.find(c => new RegExp(`\\b${c}\\b`).test(head0)) ?? home; let lost = 0, minus = false; const lines: Line[] = [];
  for (const r of body) {
    const d = dateOf(r[date] ?? '', monthFirst), o = out >= 0 ? sumOf(r[out] ?? '') : null, i = inn >= 0 ? sumOf(r[inn] ?? '') : null, a = o ?? i ?? (sum >= 0 ? sumOf(r[sum] ?? '') : null); if (!d || !a) { if (r.filter(c => c.trim()).length > 2) lost++; continue; }
    const c = CURRENCIES.find(k => k === (r[cur] ?? '').trim().toUpperCase()) ?? a.cur ?? all, got = o ? false : i ? true : !a.minus; if (o || i || a.minus) minus = true;
    lines.push({ date: d, title: tidy(titles.map(k => r[k] ?? '').find(t => tidy(t)) ?? '') || '–', amount: a.n, cur: c, in: got });
  }
  return lines.length ? { lines: minus ? lines : lines.map(l => ({ ...l, in: false })), lost, blind: !minus } : null;
}
export type Sorted = { out: Omit<Spend, 'id'>[]; in: Line[]; /** Već upisano. */ twice: number; later: number };
/** Isto plaćanje banka ume da proknjiži i do tri dana kasnije nego što je stigla poruka. Svaki upis sakriva najviše jedan red. */
export function sortOut(s: Statement, have: Spend[], now: Date): Sorted {
  const left = [...have], today = dayKey(now), day = (k: string) => Date.parse(`${k}T00:00:00Z`) / 864e5; let twice = 0, later = 0; const out: Omit<Spend, 'id'>[] = [], inn: Line[] = [];
  for (const l of s.lines) {
    if (l.date > today) { later++; continue; } if (l.in) { inn.push(l); continue; }
    const near = left.map((q, i) => ({ q, i, far: day(l.date) - day(q.date) })).filter(({ q, far }) => q.amount === l.amount && q.cur === l.cur && far >= -1 && far <= 3).sort((a, b) => Math.abs(a.far) - Math.abs(b.far))[0]; if (near) { left.splice(near.i, 1); twice++; continue; }
    out.push({ title: l.title, amount: l.amount, cur: l.cur, date: l.date, cat: learned(have, l.title) });
  }
  return { out, in: inn, twice, later };
}
