// Čitam i gledam: knjige, serije i filmovi, dokle se stiglo i ocena. Čista logika.
import { plain } from './assistant.ts';
import { dayKey } from './brief.ts';

export type Sort = 'knjiga' | 'serija' | 'film';
export type Title = { id: string; kind: Sort; name: string; /** Strana ili epizoda. */ at: number; of?: number; stars?: number; done?: string; begun?: string };
export type Titles = { list: Title[]; kind: Sort };
export const GLEDAM = 'gledam', NO_TITLES: Titles = { list: [], kind: 'knjiga' }, SORTS: Record<Sort, string> = { knjiga: 'Knjige', serija: 'Serije', film: 'Filmovi' };
/** „Na Drini ćuprija 320” kod knjige znači 320 strana, a kod serije „Dark 26” 26 epizoda. Film nema broj, jer je često deo naslova. */
export function parseTitle(text: string, kind: Sort): { name: string; of?: number } | null {
  const t = text.trim().replace(/\s+/g, ' '), m = kind === 'film' ? null : t.match(/^(.+?)[,\s]+(\d{1,4})\s*(?:str\p{L}*|ep\p{L}*|pages?|seiten|folgen|oldal|rész)?\.?$/iu), name = (m ? m[1] : t).replace(/[,\s]+$/, '').slice(0, 100);
  return name ? { name: name[0].toUpperCase() + name.slice(1), ...(m && +m[2] > 0 && { of: +m[2] }) } : null;
}
export const addTitle = (v: Titles, t: { name: string; of?: number }, at: number): Titles => (v.list.some(q => q.kind === v.kind && plain(q.name) === plain(t.name)) ? v : { ...v, list: [...v.list, { ...t, id: `${at}`, kind: v.kind, at: 0 }].slice(-1000) });
/** Pomera dokle se stiglo. Poslednja strana ili epizoda završava. */
export const goTo = (v: Titles, id: string, to: number, now: Date): Titles => ({ ...v, list: v.list.map(t => { if (t.id !== id) return t; const at = Math.max(0, Math.min(t.of ?? 99999, Math.round(to))), { done: _, ...rest } = t, full = !!t.of && at >= t.of; return { ...rest, at, ...(at > 0 && { begun: t.begun ?? dayKey(now) }), ...(full && { done: t.done ?? dayKey(now) }) }; }) });
export const finish = (v: Titles, id: string, now: Date): Titles => ({ ...v, list: v.list.map(t => (t.id !== id ? t : t.done ? (({ done: _, ...q }) => q)(t) : { ...t, done: dayKey(now), at: t.of ?? t.at })) });
/** Ista zvezdica još jednom skida ocenu. */
export const rate = (v: Titles, id: string, stars: number): Titles => ({ ...v, list: v.list.map(t => (t.id !== id ? t : t.stars === stars ? (({ stars: _, ...q }) => q)(t) : { ...t, stars })) });
/** Prvo započeto, pa ono što čeka, pa završeno od najnovijeg. */
export const shelf = (v: Titles, kind: Sort) => { const l = v.list.filter(t => t.kind === kind); return { now: l.filter(t => !t.done && t.at > 0), next: l.filter(t => !t.done && !t.at), done: l.filter(t => t.done).sort((a, b) => b.done!.localeCompare(a.done!)) }; };
export const inYear = (v: Titles, kind: Sort, y: number) => v.list.filter(t => t.kind === kind && t.done?.startsWith(`${y}-`)).length;
