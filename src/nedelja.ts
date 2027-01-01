// Plan nedelje: šta je ostalo, koliko je koji dan pun i tri cilja. Čista logika, samo na telefonu.
import { addDays, atTime, dayKey, type Task } from './brief.ts';
import { repeating } from './repeat.ts';

export type Aim = { t: string; done: boolean };
/** Ciljevi po nedelji, a ključ je ponedeljak. */
export type Weeks = Record<string, Aim[]>;
export const NEDELJA = 'nedelja', MOST_AIMS = 3;
/** Od petka se planira sledeća nedelja, a ranije ova. */
export function weekStart(now: Date): string { const d = (now.getDay() + 6) % 7; return dayKey(addDays(now, d >= 4 ? 7 - d : -d)); }
export const thisMonday = (now: Date) => dayKey(addDays(now, -((now.getDay() + 6) % 7)));
/** Dani nedelje od danas nadalje. */
export const daysOf = (monday: string, now: Date) => { const d = new Date(atTime(monday, '12:00')), today = dayKey(now); return Array.from({ length: 7 }, (_, i) => dayKey(addDays(d, i))).filter(k => k >= today); };
/** Nezavršeno iz prošlosti. Kad se planira sledeća nedelja, i ono što je ostalo za danas. */
export const behind = (tasks: Task[], monday: string, now: Date) => { const today = dayKey(now), edge = monday > today ? today : dayKey(addDays(now, -1)); return tasks.filter(t => !t.done && !repeating(t) && t.date <= edge).sort((a, b) => b.date.localeCompare(a.date)); };
export function setAims(v: Weeks, monday: string, aims: Aim[]): Weeks { const { [monday]: _, ...rest } = v; return Object.fromEntries(Object.entries({ ...rest, ...(aims.length && { [monday]: aims.slice(0, MOST_AIMS) }) }).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-60)); }
export const tick = (v: Weeks, monday: string, i: number): Weeks => ({ ...v, [monday]: (v[monday] ?? []).map((a, j) => (j === i ? { ...a, done: !a.done } : a)) });
/** Nedeljom posle 16 podseća na plan, ali samo onoga ko ga je već pravio. */
export const timeToPlan = (v: Weeks, now: Date) => now.getDay() === 0 && now.getHours() >= 16 && Object.keys(v).length > 0 && !v[weekStart(now)];
/** Prošle nedelje sa ciljevima, najnovija prva. */
export const pastWeeks = (v: Weeks, now: Date) => Object.entries(v).filter(([k]) => k < thisMonday(now)).reverse().slice(0, 8);
