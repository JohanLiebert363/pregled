// Gde ide vreme: dodir pokreće merenje, drugi dodir prebacuje na drugo. Čista logika, samo na telefonu.
import { addDays, dayKey, hhmm } from './brief.ts';
import { dayMonth } from './dates.ts';
import { tr } from './i18n.ts';
import { thisMonday } from './nedelja.ts';
import { long as full, parseTurn } from './radno.ts';

export type Span = { id: string; /** Čemu pripada. */ p: string; from: number; /** Bez ovoga još traje. */ to?: number };
export type Project = { id: string; name: string; /** Koliko sati nedeljno, ako je postavljeno. */ goal?: number };
export type Times = { list: Project[]; spans: Span[] };
export const PROJEKTI = 'projekti', NO_TIMES: Times = { list: [], spans: [] }, READY = ['Učenje', 'Posao', 'Čitanje', 'Vežbanje', 'Kuća', 'Hobi'];
const MIN = 60e3;
/** „50 min”, a od sata naviše „1 h 20 min”. */
export const long = (min: number) => (Math.round(min) < 60 ? `${Math.max(0, Math.round(min))} min` : full(min));
export const live = (v: Times) => v.spans.find(s => s.to === undefined);
/** Zaustavljanje. Kraće od minuta je slučajan dodir i ne pamti se. */
export const stop = (v: Times, at: number): Times => ({ ...v, spans: v.spans.flatMap(s => (s.to !== undefined ? [s] : at - s.from < MIN ? [] : [{ ...s, to: at }])) });
export const start = (v: Times, p: string, at: number): Times => { const q = stop(v, at); return { ...q, spans: [...q.spans, { id: `${at}`, p, from: at }].slice(-4000) }; };
export function addProject(v: Times, name: string, id: string): Times | null { const t = name.trim().slice(0, 40); return !t || v.list.length >= 30 || v.list.some(q => q.name.toLowerCase() === t.toLowerCase()) ? null : { ...v, list: [...v.list, { id, name: t[0].toUpperCase() + t.slice(1) }] }; }
export const dropProject = (v: Times, id: string): Times => ({ list: v.list.filter(q => q.id !== id), spans: v.spans.filter(s => s.p !== id) });
/** Ručni upis: „juče 14-15:30”. Ne sme u budućnost ni preko već upisanog. */
export function addSpan(v: Times, p: string, text: string, now: Date): Times | 'loše' | 'preklop' {
  const t = parseTurn(text, now); if (!t || t.to! > now.getTime()) return 'loše';
  return v.spans.some(s => s.from < t.to! && (s.to ?? now.getTime()) > t.from) ? 'preklop' : { ...v, spans: [...v.spans, { id: `${now.getTime()}`, p, from: t.from, to: t.to! - t.pause * MIN }].sort((a, b) => a.from - b.from) };
}
/** Minuti u rasponu, pa se ono što pređe ponoć deli na dva dana. */
export const minIn = (s: Span, from: number, to: number, now: number) => Math.max(0, Math.min(s.to ?? now, to) - Math.max(s.from, from)) / MIN;
export type Share = { p: Project; min: number };
export function shares(v: Times, from: number, to: number, now: number): { all: number; list: Share[] } {
  const list = v.list.map(p => ({ p, min: Math.round(v.spans.filter(s => s.p === p.id).reduce((a, s) => a + minIn(s, from, to, now), 0)) })).filter(q => q.min > 0).sort((a, b) => b.min - a.min);
  return { all: list.reduce((a, q) => a + q.min, 0), list };
}
const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const today = (v: Times, now: Date) => shares(v, midnight(now).getTime(), addDays(midnight(now), 1).getTime(), now.getTime());
/** Nedelja od ponedeljka, `ago` nedelja unazad, i minuti po danima. */
export function week(v: Times, now: Date, ago = 0): { from: string; to: string; all: number; list: Share[]; days: number[]; keys: string[] } {
  const [y, m, d] = thisMonday(now).split('-').map(Number), a = new Date(y, m - 1, d - ago * 7), at = (n: number) => addDays(a, n).getTime(), n = now.getTime();
  return { from: dayKey(a), to: dayKey(addDays(a, 6)), keys: Array.from({ length: 7 }, (_, i) => dayKey(addDays(a, i))), ...shares(v, at(0), at(7), n), days: Array.from({ length: 7 }, (_, i) => Math.round(v.spans.reduce((t, s) => t + minIn(s, at(i), at(i + 1), n), 0))) };
}
export const clock = (ms: number) => { const t = Math.max(0, Math.floor(ms / 1000)), p = (n: number) => String(n).padStart(2, '0'), h = Math.floor(t / 3600); return `${h ? `${h}:` : ''}${p(Math.floor(t / 60) % 60)}:${p(t % 60)}`; };
export const spanText = (s: Span, now: number) => `${hhmm(s.from)}-${s.to === undefined ? '…' : hhmm(s.to)}, ${long(Math.round(((s.to ?? now) - s.from) / MIN))}`;
export const report = (w: ReturnType<typeof week>) => [`${tr('Gde ide vreme')}, ${dayMonth(w.from)} - ${dayMonth(w.to)}`, '', ...w.list.map(q => `${q.p.name}: ${long(q.min)}`), '', tr`Ukupno: ${long(w.all)}`].join('\n');
