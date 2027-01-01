// Navike: jedna kvačica dnevno i koliko dana zaredom traje niz.
import { addDays, dayKey } from './brief.ts';
import { plural, tr } from './i18n.ts';
import type { WidgetLook } from './look';

export type Habit = { id: string; title: string; /** Dani kad je urađena, "2026-12-29". */ days: string[]; /** Koliko puta nedeljno je dosta. Bez ovoga, svaki dan. */ goal?: number; /** Kad stiže podsetnik, "21:00". */ at?: string };
const KEEP = 400;
const back = (now: Date, n: number) => dayKey(addDays(now, -n));

export const doneOn = (h: Habit, key: string) => h.days.includes(key);
/** Dani zaredom. Dok današnja kvačica nije stavljena, niz od juče i dalje važi. */
export function streak(h: Habit, now: Date): number {
  const had = new Set(h.days); let i = had.has(back(now, 0)) ? 0 : 1, n = 0;
  while (had.has(back(now, i))) { n++; i++; }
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
  return list.map(h => (h.id !== id ? h : { ...h, days: h.days.includes(key) ? h.days.filter(d => d !== key) : [...h.days, key].sort().slice(-KEEP) }));
}
export const streakText = (n: number) => (n ? tr`${plural(n, 'dan', 'dana', 'dana')} zaredom` : tr('Počni danas'));
export const progress = (h: Habit, now: Date): string => { if (!h.goal || h.goal > 6) return streakText(streak(h, now)); const n = weeks(h, now), a = tr`${thisWeek(h, now)} od ${h.goal} ove nedelje`; return n ? `${a}, ${tr`${plural(n, 'nedelja', 'nedelje', 'nedelja')} zaredom`}` : a; };

/** Za widget: dani su celi brojevi, da on sam pređe na nov dan i kad je aplikacija zatvorena. */
export type HabitsWidget = { list: { t: string; d: number[]; /** Cilj nedeljno. */ g?: number }[]; words: { title: string; empty: string }; look?: WidgetLook };
export const dayNumber = (key: string) => { const [y, m, d] = key.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
export const habitsWidget = (list: Habit[], look: WidgetLook): HabitsWidget => ({ list: list.slice(0, 8).map(h => ({ t: h.title, d: h.days.slice(-KEEP).map(dayNumber), ...(h.goal && h.goal < 7 ? { g: h.goal } : {}) })), words: { title: tr('Navike'), empty: tr('Dodaj prvu naviku u aplikaciji.') }, look });
