// Tajmeri: do pet odjednom, sa imenom. Čista logika, a zvuk zakazuje notify.ts.
import { plain } from './assistant.ts';

/** `end` je kad zvoni. Dok stoji, `left` kaže koliko je ostalo. */
export type Timer = { slot: number; name: string; ms: number; end?: number; left?: number };
export type Timers = { list: Timer[]; /** Skorije korišćeni, za jedan dodir. */ last: { name: string; ms: number }[] };
export const TAJMERI = 'tajmeri', MOST_TIMERS = 5, QUICK: [string, number][] = [['Meko kuvano jaje', 6], ['Testenina', 9], ['Čaj', 4], ['Pirinač', 18], ['Kratak odmor', 20], ['Veš mašina', 60]];
export const NO_TIMERS: Timers = { list: [], last: [] };
const MIN = 60e3;
/** „testenina 9 min”, „1h 20 min pečenje”, „90 sek”, ili samo „9”. Najduže 24 sata. */
export function parseTimer(text: string): { name: string; ms: number } | null {
  let t = text.trim(), ms = 0; const eat = (re: RegExp, by: number) => { const m = t.match(re); if (m) { ms += parseFloat(m[1].replace(',', '.')) * by; t = t.replace(m[0], ' '); } };
  eat(/(\d+(?:[.,]\d+)?)\s*(?:h|sati|sata|sat|hours?|stunden?|std\.?|óra|ora)(?![\p{L}])/iu, 60 * MIN); eat(/(\d+(?:[.,]\d+)?)\s*(?:min\p{L}*|m|perc)(?![\p{L}])/iu, MIN); eat(/(\d+)\s*(?:sek\p{L}*|sec\p{L}*|s|mp)(?![\p{L}])/iu, 1000);
  if (!ms) eat(/(?:^|\s)(\d{1,3})(?=\s|$)/, MIN);
  const name = t.replace(/\s+/g, ' ').replace(/^[\s,-]+|[\s,-]+$/g, '').replace(/^(?:tajmer|timer|za)(?:\s+|$)/i, '').slice(0, 40); ms = Math.round(ms / 1000) * 1000;
  return ms >= 5000 && ms <= 24 * 60 * MIN ? { name: name && name[0].toUpperCase() + name.slice(1), ms } : null;
}
/** Zauzme prvo slobodno mesto. Kad su svih pet zauzeta, ne dodaje. */
export function addTimer(v: Timers, t: { name: string; ms: number }, at: number): { v: Timers; slot: number } | null {
  const slot = Array.from({ length: MOST_TIMERS }, (_, i) => i).find(i => !v.list.some(q => q.slot === i)); if (slot === undefined) return null;
  return { slot, v: { list: [...v.list, { ...t, slot, end: at + t.ms }], last: [t, ...v.last.filter(q => plain(q.name) !== plain(t.name) || q.ms !== t.ms)].slice(0, 6) } };
}
export const leftOf = (t: Timer, at: number) => Math.max(0, t.end !== undefined ? t.end - at : t.left ?? t.ms);
export const change = (v: Timers, slot: number, f: (t: Timer) => Timer): Timers => ({ ...v, list: v.list.map(t => (t.slot === slot ? f(t) : t)) });
export const hold = (t: Timer, at: number): Timer => { const { end: _, ...q } = t; return { ...q, left: leftOf(t, at) }; };
export const resume = (t: Timer, at: number): Timer => { const { left: _, ...q } = t; return { ...q, end: at + leftOf(t, at) }; };
/** Minut više. Ako je već zazvonio, minut kreće od sada. */
export const more = (t: Timer, at: number, by = MIN): Timer => (t.end !== undefined ? { ...t, end: Math.max(at, t.end) + by } : { ...t, left: leftOf(t, at) + by });
export const drop = (v: Timers, slot: number): Timers => ({ ...v, list: v.list.filter(t => t.slot !== slot) });
/** Onaj koji prvi zvoni je gore. */
export const inOrder = (v: Timers, at: number) => [...v.list].sort((a, b) => leftOf(a, at) - leftOf(b, at));
export const face = (ms: number) => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, p = (n: number) => String(n).padStart(2, '0'); return h ? `${h}:${p(m)}:${p(s % 60)}` : `${m}:${p(s % 60)}`; };
