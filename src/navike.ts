// Navike: jedna kvačica dnevno i koliko dana zaredom traje niz.
import { addDays, dayKey } from './brief.ts';
import { plural, tr } from './i18n.ts';
import type { WidgetLook } from './look';

export type Habit = { id: string; title: string; /** Dani kad je urađena, "2026-12-29". */ days: string[] };
const KEEP = 400;
const back = (now: Date, n: number) => dayKey(addDays(now, -n));

export const doneOn = (h: Habit, key: string) => h.days.includes(key);
/** Dani zaredom. Dok današnja kvačica nije stavljena, niz od juče i dalje važi. */
export function streak(h: Habit, now: Date): number {
  const had = new Set(h.days); let i = had.has(back(now, 0)) ? 0 : 1, n = 0;
  while (had.has(back(now, i))) { n++; i++; }
  return n;
}
export const lastSeven = (h: Habit, now: Date): { key: string; on: boolean }[] => Array.from({ length: 7 }, (_, i) => { const key = back(now, 6 - i); return { key, on: h.days.includes(key) }; });
export function mark(list: Habit[], id: string, key: string): Habit[] {
  return list.map(h => (h.id !== id ? h : { ...h, days: h.days.includes(key) ? h.days.filter(d => d !== key) : [...h.days, key].sort().slice(-KEEP) }));
}
export const streakText = (n: number) => (n ? tr`${plural(n, 'dan', 'dana', 'dana')} zaredom` : tr('Počni danas'));

/** Za widget: dani su celi brojevi, da on sam pređe na nov dan i kad je aplikacija zatvorena. */
export type HabitsWidget = { list: { t: string; d: number[] }[]; words: { title: string; empty: string }; look?: WidgetLook };
export const dayNumber = (key: string) => { const [y, m, d] = key.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
export const habitsWidget = (list: Habit[], look: WidgetLook): HabitsWidget => ({ list: list.slice(0, 8).map(h => ({ t: h.title, d: h.days.slice(-KEEP).map(dayNumber) })), words: { title: tr('Navike'), empty: tr('Dodaj prvu naviku u aplikaciji.') }, look });
