// Pozajmljene stvari: šta je kod koga i do kada. Novac je u „Ko kome duguje”. Čista logika, samo na telefonu.
import { plain } from './assistant.ts';
import { addDays, atTime, dayKey, parseTask } from './brief.ts';
import { dayMonth } from './dates.ts';
import { plural, tr } from './i18n.ts';

export type Lent = { id: string; what: string; who: string; /** Uzeto od nekog, pa treba da se vrati. */ mine?: boolean; d: string; /** Do kada. */ back?: string; done?: string };
export type Lents = { list: Lent[] };
export const POZAJMLJENO = 'pozajmljeno', NO_LENTS: Lents = { list: [] }, MOST_LENTS = 200, TERMS = [7, 14, 30] as const;
const gap = (a: string, b: string) => Math.round((atTime(b, '12:00') - atTime(a, '12:00')) / 864e5), up = (t: string) => t[0].toUpperCase() + t.slice(1);
/** „Bušilica, Marko do petka”. Prvo stvar, pa posle zareza kod koga je. */
export function parseLent(text: string, now: Date): Pick<Lent, 'what' | 'who' | 'back'> | null {
  let t = text.trim(), back: string | undefined; const m = t.match(/^(.*\S)\s+(?:do|until|till|by|bis)\s+(\S.*)$/i);
  if (m) { const r = parseTask(`x rok ${m[2]}`, now, dayKey(now))?.rok; if (r && r >= dayKey(now)) { back = r; t = m[1]; } }
  const [what, ...rest] = t.split(',').map(q => q.trim()).filter(Boolean); return what ? { what: up(what.slice(0, 60)), who: rest.length ? up(rest.join(', ').slice(0, 40)) : '', ...(back && { back }) } : null;
}
export const addLent = (v: Lents, l: Omit<Lent, 'id' | 'd'>, now: Date): Lents | null => { const out = v.list.filter(q => q.done); return v.list.length - out.length >= MOST_LENTS ? null : { list: [...v.list, { ...l, id: `${now.getTime()}`, d: dayKey(now) }].slice(-MOST_LENTS * 2) }; };
export const leftOf = (l: Lent, now: Date) => (l.back ? gap(dayKey(now), l.back) : null);
/** Kome rok prvi ističe, pa ostalo od najstarijeg. */
export const outNow = (v: Lents, now: Date) => v.list.filter(l => !l.done).sort((a, b) => (leftOf(a, now) ?? 1e6) - (leftOf(b, now) ?? 1e6) || a.d.localeCompare(b.d));
export const late = (v: Lents, now: Date) => outNow(v, now).filter(l => (leftOf(l, now) ?? 1) <= 0);
export const moved = (v: Lents, id: string, p: Partial<Lent>): Lents => ({ list: v.list.map(l => (l.id === id ? { ...l, ...p } : l)) });
export function lentText(l: Lent, now: Date): string {
  const n = leftOf(l, now), days = gap(l.d, dayKey(now)), who = l.who && (l.mine ? tr`od: ${l.who}` : tr`kod: ${l.who}`);
  return [who, n === null ? (days ? tr`već ${plural(days, 'dan', 'dana', 'dana')}` : tr('od danas')) : n < 0 ? tr`kasni ${plural(-n, 'dan', 'dana', 'dana')}` : n === 0 ? tr('danas se vraća') : tr`do ${dayMonth(l.back!)}`].filter(Boolean).join(', ');
}
export const backAt = (l: Lent, now: Date, n: number) => dayKey(addDays(now, n));
/** Odgovor na „ko ima bušilicu” i „šta mi je kod Marka”. */
export function whoHas(text: string, v: Lents, now: Date): Lent[] { const q = plain(text), stem = (w: string) => w.replace(/[aeiou]+$/, ''), words = q.split(/[^a-z0-9]+/).filter(w => w.length > 2); return outNow(v, now).filter(l => plain(`${l.what} ${l.who}`).split(/[^a-z0-9]+/).filter(w => w.length > 2).some(n => stem(n).length > 2 && words.some(w => w.startsWith(stem(n)) && Math.abs(w.length - n.length) <= 3))); }
