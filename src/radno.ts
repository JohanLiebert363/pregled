// Radno vreme: dolazak, odlazak, pauza i satnica. Čista logika, samo na telefonu.
import { addDays, atTime, dayKey, hhmm } from './brief.ts';
import { dayMonth } from './dates.ts';
import { tr } from './i18n.ts';
import { CURRENCIES, type Currency, money } from './racuni.ts';

export type Turn = { id: string; from: number; /** Bez ovoga se još radi. */ to?: number; /** Minuti pauze. */ pause: number; /** Pauza je u toku od. */ rest?: number; note?: string };
export type Work = { list: Turn[]; /** Sati dnevno po ugovoru. */ norm: number; rate?: number; cur?: Currency };
export const RADNO = 'radno', NO_WORK: Work = { list: [], norm: 8 }, MIN = 60e3;
export const running = (v: Work) => v.list.find(t => t.to === undefined);
/** Odrađeni minuti, bez pauze. */
export const minutes = (t: Turn, now: number) => Math.max(0, Math.round(((t.to ?? now) - t.from) / MIN) - t.pause - (t.rest ? Math.max(0, Math.round(((t.to ?? now) - t.rest) / MIN)) : 0));
export const arrive = (v: Work, at: number): Work => (running(v) ? v : { ...v, list: [...v.list, { id: `${at}`, from: at, pause: 0 }].slice(-3000) });
const close = (t: Turn, at: number): Turn => { const { rest, ...q } = t; return rest ? { ...q, pause: t.pause + Math.max(0, Math.round((at - rest) / MIN)) } : q; };
export const rest = (v: Work, at: number): Work => ({ ...v, list: v.list.map(t => (t.to !== undefined ? t : t.rest ? close(t, at) : { ...t, rest: at })) });
export const leave = (v: Work, at: number): Work => ({ ...v, list: v.list.map(t => (t.to !== undefined ? t : { ...close(t, at), to: at })) });
/** „8-16:30”, „juče 22-6 pauza 30”, „3.1. 8:00-16:00 30”. Kraj pre početka je sutradan. */
export function parseTurn(text: string, now: Date): Omit<Turn, 'id'> | null {
  const t = text.trim().toLowerCase(), m = t.match(/(\d{1,2})(?:[:.](\d{2}))?\s*h?\s*(?:-|–|do|to|bis|until)\s*(\d{1,2})(?:[:.](\d{2}))?\s*h?(?:[\s,]*(?:pauza|break|pause|szünet)?\s*(\d{1,3})\s*(?:min\w*)?)?\s*$/); if (!m) return null;
  const a = +m[1] * 60 + +(m[2] ?? 0), b = +m[3] * 60 + +(m[4] ?? 0), pause = +(m[5] ?? 0); if (+m[1] > 23 || +m[3] > 24 || +(m[2] ?? 0) > 59 || +(m[4] ?? 0) > 59 || a === b) return null;
  const before = t.slice(0, m.index).trim(), d = before.match(/^(\d{1,2})\.\s*(\d{1,2})\.?$/); let day = dayKey(now);
  if (/^(juče|juce|yesterday|gestern|tegnap)$/.test(before)) day = dayKey(addDays(now, -1));
  else if (d) { const y = now.getFullYear(), at = new Date(y, +d[2] - 1, +d[1]); if (at.getMonth() !== +d[2] - 1) return null; day = dayKey(at); if (day > dayKey(now)) day = `${y - 1}${day.slice(4)}`; }
  else if (before && !/^(danas|today|heute|ma)$/.test(before)) return null;
  const zero = atTime(day, '00:00'), from = new Date(zero).setHours(0, a), to = new Date(zero).setHours(b < a ? 24 : 0, b); return pause * MIN >= to - from ? null : { from, to, pause };
}
export const add = (v: Work, t: Omit<Turn, 'id'>, id: string): Work => ({ ...v, list: [...v.list, { ...t, id }].sort((x, y) => x.from - y.from).slice(-3000) });
/** Da li se dva unosa preklapaju, da se isti dan ne upiše dvaput. */
export const overlaps = (v: Work, t: Omit<Turn, 'id'>, now: number, skip?: string) => v.list.some(q => q.id !== skip && q.from < (t.to ?? now) && (q.to ?? now) > t.from);
export type Month = { key: string; list: Turn[]; min: number; days: number; /** Višak ili manjak u odnosu na normu, za završene dane kad se radilo. */ over: number; sum: number | null };
export function monthOf(v: Work, now: Date, ago = 0): Month {
  const key = dayKey(new Date(now.getFullYear(), now.getMonth() - ago, 1)).slice(0, 7), list = v.list.filter(t => dayKey(new Date(t.from)).startsWith(key)).reverse(), on = running(v), open = on ? dayKey(new Date(on.from)) : '', ended = list.filter(t => dayKey(new Date(t.from)) !== open), min = list.reduce((a, t) => a + minutes(t, now.getTime()), 0), days = new Set(list.map(t => dayKey(new Date(t.from)))).size;
  return { key, list, min, days, over: ended.reduce((a, t) => a + minutes(t, 0), 0) - (days - +(list.length > ended.length)) * v.norm * 60, sum: v.rate ? (min / 60) * v.rate : null };
}
export const long = (min: number) => { const n = Math.abs(Math.round(min)); return `${min < 0 ? '−' : ''}${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} min` : ''}`; };
export const line = (t: Turn, now: number) => `${hhmm(t.from)} – ${t.to ? hhmm(t.to) : '…'}, ${long(minutes(t, now))}`;
/** Izveštaj za poslodavca ili za svoju evidenciju. */
export const report = (v: Work, m: Month, title: string, now: number) => [title, ...[...m.list].reverse().map(t => `${dayMonth(dayKey(new Date(t.from)))}: ${line(t, now)}${t.pause ? `, ${tr`pauza ${t.pause} min`}` : ''}${t.note ? `, ${t.note}` : ''}`), '', tr`Ukupno: ${long(m.min)}`, ...(m.sum !== null ? [money(Math.round(m.sum * 100) / 100, v.cur ?? CURRENCIES[0])] : [])].join('\n');
