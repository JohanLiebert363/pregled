// Navike: jedna kvačica dnevno i koliko dana zaredom traje niz.
import { addDays, dayKey } from './brief.ts';
import { plain } from './assistant.ts';
import { plural, tr } from './i18n.ts';
import type { WidgetLook } from './look';

export type Habit = { id: string; title: string; /** Dani kad je urađena, "2026-12-29". */ days: string[]; /** Koliko puta nedeljno je dosta. Bez ovoga, svaki dan. */ goal?: number; /** Kad stiže podsetnik, "21:00". */ at?: string; /** Koliko dnevno, na primer 20 strana, i koliko je upisano po danima. */ need?: number; unit?: string; got?: Record<string, number>; /** Samo ovih dana u nedelji, 0 je nedelja. */ on?: number[]; /** Zašto je važna, svojim rečima. */ note?: string };
const KEEP = 400;
const back = (now: Date, n: number) => dayKey(addDays(now, -n));

export const doneOn = (h: Habit, key: string) => h.days.includes(key);
const wday = (key: string) => new Date(`${key}T12:00:00`).getDay();
/** Da li je navika tog dana na redu. */
export const dueOn = (h: Habit, key: string) => !h.on?.length || h.on.includes(wday(key));
/** Dani zaredom. Dok današnja kvačica nije stavljena, niz od juče i dalje važi. Dani koji nisu izabrani ne prekidaju niz. */
export function streak(h: Habit, now: Date): number {
  const had = new Set(h.days); let n = 0;
  for (let i = had.has(back(now, 0)) ? 0 : 1; i < 600; i++) { const k = back(now, i); if (had.has(k)) n++; else if (dueOn(h, k)) break; }
  return n;
}
/** Koliko puta ove nedelje, od ponedeljka. */
export const thisWeek = (h: Habit, now: Date, ago = 0) => { const from = back(now, ((now.getDay() + 6) % 7) + ago * 7), to = back(now, ((now.getDay() + 6) % 7) + ago * 7 - 7); return h.days.filter(d => d >= from && d < to).length; };
/** Nedelje zaredom sa ispunjenim ciljem. Tekuća se broji tek kad je cilj ispunjen, ali niz ne prekida. */
export function weeks(h: Habit, now: Date): number {
  const goal = h.goal ?? 7; let n = thisWeek(h, now) >= goal ? 1 : 0, i = 1;
  while (i < 58 && thisWeek(h, now, i) >= goal) { n++; i++; }
  return n;
}
export const lastSeven = (h: Habit, now: Date): { key: string; on: boolean }[] => Array.from({ length: 7 }, (_, i) => { const key = back(now, 6 - i); return { key, on: h.days.includes(key) }; });
export function mark(list: Habit[], id: string, key: string): Habit[] {
  return list.map(h => (h.id !== id ? h : h.need ? setGot(h, key, h.days.includes(key) ? 0 : h.need) : { ...h, days: h.days.includes(key) ? h.days.filter(d => d !== key) : [...h.days, key].sort().slice(-KEEP) }));
}
const LAST = KEEP;
/** Upisana količina za jedan dan. Kad se skupi dovoljno, dan dobija kvačicu. */
function setGot(h: Habit, key: string, n: number): Habit { const { [key]: _, ...rest } = h.got ?? {}, got = Object.fromEntries(Object.entries(n > 0 ? { ...rest, [key]: n } : rest).sort(([a], [b]) => a.localeCompare(b)).slice(-LAST)), full = !!h.need && n >= h.need, on = h.days.includes(key); return { ...h, got, days: full === on ? h.days : full ? [...h.days, key].sort().slice(-KEEP) : h.days.filter(d => d !== key) }; }
export const gotOn = (h: Habit, key: string) => h.got?.[key] ?? (h.days.includes(key) ? h.need ?? 0 : 0);
export const addGot = (list: Habit[], id: string, key: string, by: number): Habit[] => list.map(h => (h.id === id && h.need ? setGot(h, key, Math.max(0, Math.round((gotOn(h, key) + by) * 100) / 100)) : h));
/** Koliko dodaje jedan dodir: 1 do dvanaest, pa 5, 10 i tako redom. */
export const stepOf = (need: number) => (need <= 12 ? 1 : need <= 60 ? 5 : need <= 200 ? 10 : need <= 1000 ? 50 : 500);
/** „20 strana”, „2 l”, „10”. */
export function readNeed(t: string): { need: number; unit?: string } | null { const m = t.trim().match(/^(\d{1,5}(?:[.,]\d{1,2})?)\s*(\p{L}[\p{L} ]{0,14})?$/u), need = m ? +m[1].replace(',', '.') : 0; return m && need > 0 ? { need, ...(m[2] && { unit: m[2].trim() }) } : null; }
export const needText = (h: Habit, key: string) => `${String(gotOn(h, key)).replace('.', ',')}/${String(h.need).replace('.', ',')}${h.unit ? ` ${h.unit}` : ''}`;
/** Nova količina ili dani. Ranije kvačice ostaju. */
export const patchHabit = (list: Habit[], id: string, p: Partial<Habit>): Habit[] => list.map(h => (h.id === id ? { ...h, ...p } : h));
/** „Čitanje 10 strana”: naziv navike pa broj. */
export function saidHabit(text: string, list: Habit[]): { id: string; n: number } | null { const q = plain(text).trim().replace(/[.!]+$/, ''), m = q.match(/^(.+?)\s*:?\s+(\d{1,5}(?:[.,]\d{1,2})?)\s*(\p{L}[\p{L} ]*)?$/u), h = m && list.find(x => x.need && plain(x.title) === m[1]); return h && (!m![3] || (!!h.unit && plain(h.unit).slice(0, 3) === m![3].slice(0, 3))) ? { id: h.id, n: +m![2].replace(',', '.') } : null; }
export const streakText = (n: number) => (n ? tr`${plural(n, 'dan', 'dana', 'dana')} zaredom` : tr('Počni danas'));
export const progress = (h: Habit, now: Date): string => { if (!h.goal || h.goal > 6) return streakText(streak(h, now)); const n = weeks(h, now), a = tr`${thisWeek(h, now)} od ${h.goal} ove nedelje`; return n ? `${a}, ${tr`${plural(n, 'nedelja', 'nedelje', 'nedelja')} zaredom`}` : a; };

/** Za widget: dani su celi brojevi, da on sam pređe na nov dan i kad je aplikacija zatvorena. */
export type HabitsWidget = { list: { /** Koja je navika, za kvačicu sa widgeta. */ i: string; t: string; d: number[]; /** Cilj nedeljno. */ g?: number; /** Samo ovih dana u nedelji. */ w?: number[] }[]; /** Kvačice stavljene na samom widgetu: dan, da ili ne i vreme. */ tap?: Record<string, [number, number, number]>; words: { title: string; empty: string }; look?: WidgetLook };
export const dayNumber = (key: string) => { const [y, m, d] = key.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
export const habitsWidget = (list: Habit[], look: WidgetLook): HabitsWidget => ({ list: list.slice(0, 8).map(h => ({ i: h.id, t: h.title, d: h.days.slice(-KEEP).map(dayNumber), ...(h.goal && h.goal < 7 ? { g: h.goal } : {}), ...(h.on?.length ? { w: h.on } : {}) })), words: { title: tr('Navike'), empty: tr('Dodaj prvu naviku u aplikaciji.') }, look });

/** Istorija: mesec unazad, upisane količine i poređenje meseci. Ispravlja se najviše godinu dana unazad. */
export const BACK = 12;
const month = (y: number, m: number) => `${y}-${String(m + 1).padStart(2, '0')}-`;
export const inMonth = (h: Habit, y: number, m: number) => { const q = month(y, m), days = h.days.filter(d => d.startsWith(q)).length, sum = Object.entries(h.got ?? {}).reduce((a, [k, n]) => (k.startsWith(q) ? a + n : a), 0); return { days, sum: Math.round(sum * 100) / 100 }; };
export const lastMonths = (h: Habit, now: Date, n = 6) => Array.from({ length: n }, (_, i) => { const d = new Date(now.getFullYear(), now.getMonth() - n + 1 + i, 1); return { y: d.getFullYear(), m: d.getMonth(), n: inMonth(h, d.getFullYear(), d.getMonth()).days }; });
export const amounts = (h: Habit, now: Date, n = 14) => Array.from({ length: n }, (_, i) => { const key = back(now, n - 1 - i); return { key, n: gotOn(h, key) }; });
