// Merenja: pritisak, šećer i temperatura. Čita se ono što je upisano, bez dijagnoze. Ostaje na telefonu.
import { addDays, dayKey } from './brief.ts';
import { dayMonth } from './dates.ts';
import { tr } from './i18n.ts';

export type Kind = 'pritisak' | 'secer' | 'temp';
/** `a` je gornji pritisak, šećer u mmol/l ili stepeni, `b` donji pritisak, a `p` puls. */
export type Reading = { k: Kind; at: number; a: number; b?: number; p?: number; n?: string };
export type Readings = { list: Reading[] };
export const MERENJA = 'merenja', NO_READINGS: Readings = { list: [] }, KINDS: [Kind, string, string][] = [['pritisak', 'Pritisak', 'mmHg'], ['secer', 'Šećer', 'mmol/l'], ['temp', 'Temperatura', '°C']];
const num = (s: string) => Number(s.replace(',', '.'));
/** „130/85 72 posle kafe”, „5,6 pre jela”, „101 mg”, „37,2”. Ono što ne može da bude tačno se ne prima. */
export function parseReading(text: string, k: Kind): Omit<Reading, 'at'> | null {
  const t = text.trim(), note = (s: string) => { const n = s.replace(/^[\s,.;:-]+/, '').trim().slice(0, 80); return n ? { n } : {}; };
  if (k === 'pritisak') {
    const m = t.match(/^(\d{2,3})\s*(?:\/|na|sa|-|\s)\s*(\d{2,3})(?:\s*[,;/ ]\s*(?:puls\s*)?(\d{2,3})(?!\d))?(.*)$/i); if (!m) return null;
    const [a, b] = [+m[1], +m[2]], p = m[3] ? +m[3] : undefined;
    return a < 60 || a > 280 || b < 30 || b > 180 || b >= a || (p !== undefined && (p < 25 || p > 250)) ? null : { k, a, b, ...(p && { p }), ...note(m[4]) };
  }
  const m = t.match(/^(\d{1,3}(?:[.,]\d{1,2})?)(?!\d)\s*(mg(?:\/dl)?|mmol(?:\/l)?|°?\s?c\b|°)?(.*)$/i); if (!m) return null;
  if (k === 'temp') { const a = num(m[1]); return a < 30 || a > 44 ? null : { k, a, ...note(m[3]) }; }
  const raw = num(m[1]), mg = /^mg/i.test(m[2] ?? '') || (!m[2] && raw > 35), a = Math.round((mg ? raw / 18.016 : raw) * 10) / 10;
  return a < 0.5 || a > 50 ? null : { k, a, ...note(m[3]) };
}
export const addReading = (v: Readings, r: Omit<Reading, 'at'>, now: Date): Readings => ({ list: [...v.list, { ...r, at: now.getTime() }].slice(-3000) });
export const ofKind = (v: Readings, k: Kind) => v.list.filter(r => r.k === k).sort((a, b) => b.at - a.at);
const n1 = (n: number) => `${Math.round(n * 10) / 10}`.replace('.', ',');
export const show = (r: Pick<Reading, 'k' | 'a' | 'b'>) => (r.k === 'pritisak' ? `${Math.round(r.a)}/${Math.round(r.b ?? 0)}` : n1(r.a));
/** Prosek za poslednjih `days` dana, ili ništa kad je manje od dva merenja. */
export function meanOf(v: Readings, k: Kind, days: number, now: Date): { text: string; n: number } | null {
  const from = addDays(now, -days).getTime(), l = ofKind(v, k).filter(r => r.at > from); if (l.length < 2) return null;
  const avg = (f: (r: Reading) => number) => l.reduce((s, r) => s + f(r), 0) / l.length;
  return { text: show({ k, a: avg(r => r.a), b: avg(r => r.b ?? 0) }), n: l.length };
}
/** Samo ono zbog čega se ne čeka. Granice su iz javnih uputstava za hitna stanja, a ostalo tumači lekar. */
export function urgent(r: Reading): string | null {
  if (r.k === 'pritisak' && (r.a >= 180 || (r.b ?? 0) >= 120)) return tr('Ovo je veoma visok pritisak. Odmori pet minuta i izmeri ponovo. Ako ostane ovoliki, ili uz njega boli u grudima, slabi vid, govor ili snaga, zovi hitnu pomoć.');
  if (r.k === 'secer' && r.a < 3.9) return tr('Ovo je nizak šećer. Uzmi nešto slatko, na primer sok, i izmeri ponovo za petnaest minuta. Ako se stanje pogoršava, zovi hitnu pomoć.');
  if (r.k === 'secer' && r.a >= 16.7) return tr('Ovo je veoma visok šećer. Javi se lekaru danas. Ako ima povraćanja, pospanosti ili teškog disanja, zovi hitnu pomoć.');
  if (r.k === 'temp' && r.a >= 40) return tr('Ovo je veoma visoka temperatura. Javi se lekaru odmah.');
  if (r.k === 'temp' && r.a < 35) return tr('Ovo je veoma niska temperatura. Izmeri ponovo, pa se javi lekaru ako ostane ovolika.');
  return null;
}
/** Stubići za poslednjih `n` merenja, od najstarijeg: od dna i visina, sve od 0 do 1. */
export function bars(v: Readings, k: Kind, n = 14): { r: Reading; from: number; size: number }[] {
  const l = ofKind(v, k).slice(0, n).reverse(); if (!l.length) return [];
  const lows = l.map(r => r.b ?? r.a), tops = l.map(r => r.a), pad = k === 'pritisak' ? 10 : k === 'temp' ? 0.3 : 0.6, lo = Math.min(...lows) - pad, hi = Math.max(...tops) + pad;
  return l.map(r => ({ r, from: ((r.b ?? r.a) - lo) / (hi - lo), size: r.b === undefined ? 0 : (r.a - r.b) / (hi - lo) }));
}
export const clock = (at: number) => { const d = new Date(at); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
/** Tekst za lekara: poslednjih 30 dana, red po merenju. */
export function report(v: Readings, k: Kind, now: Date): string {
  const [, name, unit] = KINDS.find(q => q[0] === k)!, from = addDays(now, -30).getTime(), l = ofKind(v, k).filter(r => r.at > from), m = meanOf(v, k, 30, now);
  return [`${tr(name)}, ${unit}`, ...(m ? [tr`Prosek za 30 dana: ${m.text}`] : []), '', ...l.map(r => `${dayMonth(dayKey(new Date(r.at)))} ${clock(r.at)}  ${show(r)}${r.p ? `, ${tr`puls ${r.p}`}` : ''}${r.n ? `, ${r.n}` : ''}`)].join('\n');
}
