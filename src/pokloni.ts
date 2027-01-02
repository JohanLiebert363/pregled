// Pokloni: ideje za drage ljude i koliko je ostalo do rođendana. Čista logika, samo na telefonu.
import { plain } from './assistant.ts';
import { type Special, upcoming } from './dates.ts';
import type { Currency } from './racuni.ts';
import { parseWish } from './zelje.ts';

export type Gift = { id: string; who: string; what: string; sum?: number; cur?: Currency; /** Kupljen je ili dat. */ got?: 'kupljen' | 'dat'; /** Godina kad je dat, da se ne ponovi. */ y?: number };
export type Gifts = { list: Gift[] };
export const POKLONI = 'pokloni', NO_GIFTS: Gifts = { list: [] };
const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
/** „Ana: šal 2000 din”. Ime je pre dve tačke. */
export function parseGift(text: string, cur: Currency): Omit<Gift, 'id'> | null { const m = text.match(/^\s*([^:]{1,40}?)\s*:\s*(.+)$/), w = m && parseWish(m[2], cur); return m && w ? { who: cap(m[1]), what: w.title, ...(w.sum && { sum: w.sum, cur: w.cur }) } : null; }
export const addGift = (v: Gifts, g: Omit<Gift, 'id'>, now: Date): Gifts => { const stem = (w: string) => plain(w).replace(/[aeiou]$/, ''), same = v.list.find(q => plain(q.who) === plain(g.who)) ?? v.list.find(q => stem(q.who) === stem(g.who)); return { list: [...v.list, { ...g, who: same?.who ?? g.who, id: `${now.getTime()}` }].slice(-400) }; };
/** Ideja, pa kupljen, pa dat, pa opet ideja. */
export const step = (v: Gifts, id: string, now: Date): Gifts => ({ list: v.list.map(g => { if (g.id !== id) return g; const { got, y: _, ...rest } = g; return got === 'dat' ? rest : got ? { ...rest, got: 'dat' as const, y: now.getFullYear() } : { ...rest, got: 'kupljen' as const }; }) });
/** „Ana” je i u „Anin rođendan” i u „Rođendan Ane”. Kratka imena moraju cela, da „Iva” ne pokupi „Ivana”. */
export function dateFor(who: string, dates: Special[], now: Date): { days: number; key: string; title: string } | null {
  const name = plain(who).split(' ')[0], stem = name.replace(/[aeiou]$/, ''); if (stem.length < 2) return null;
  const rx = new RegExp(`^${stem.replace(/[^a-z0-9]/g, '.')}(a|e|i|u|o|in|ina|ino|ine|ov|ova|ovo|om|’s|s)?$`), hit = upcoming(dates, now).filter(q => q.days >= 0 && plain(q.s.title).split(/[^a-z0-9’]+/).some(w => rx.test(w))).sort((a, b) => a.days - b.days)[0];
  return hit ? { days: hit.days, key: hit.key, title: hit.s.title } : null;
}
export type Someone = { who: string; list: Gift[]; next: ReturnType<typeof dateFor> };
/** Prvo oni kojima je datum najbliži. */
export function people(v: Gifts, dates: Special[], now: Date): Someone[] {
  const order = { kupljen: 0, ideja: 1, dat: 2 };
  return [...new Set(v.list.map(g => g.who))].map(who => ({ who, list: v.list.filter(g => g.who === who).sort((a, b) => order[a.got ?? 'ideja'] - order[b.got ?? 'ideja']), next: dateFor(who, dates, now) })).sort((a, b) => (a.next?.days ?? 999) - (b.next?.days ?? 999) || a.who.localeCompare(b.who));
}
/** Kome se bliži datum, a poklon još nije kupljen. */
export const toBuy = (v: Gifts, dates: Special[], now: Date, within = 14) => people(v, dates, now).filter(p => p.next && p.next.days <= within && p.list.some(g => !g.got) && !p.list.some(g => g.got === 'kupljen'));
