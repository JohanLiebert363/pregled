// „Imam 15 minuta”: šta od svega što čeka može da stane u to vreme. Čista logika, bez AI-ja.
import { dayKey, type Task } from './brief.ts';
import type { Titles } from './gledam.ts';
import { type Decks, dueOf } from './kartice.ts';
import { doneOn, dueOn, type Habit, thisWeek } from './navike.ts';
import { due, type Home, MINUTES } from './kucni.ts';
import { lengthOf } from './slozi.ts';

export const SPANS = [5, 15, 30, 60];
export type Idea = { id: string; title: string; min: number } & ({ kind: 'obaveza'; task: Task; late: boolean } | { kind: 'posao'; room: string } | { kind: 'navika' } | { kind: 'kartice'; n: number } | { kind: 'knjiga'; at: number } | { kind: 'disanje' });
type From = { tasks: Task[]; home: Home; habits: Habit[]; decks: Decks; titles: Titles };
/** Jedna od svake vrste naizmenično, da predlog ne bude šest istih stvari. Zakazano za kasnije danas se ne nudi. */
export function ideas(v: From, minutes: number, now: Date, skip: string[] = []): Idea[] {
  const today = dayKey(now), clock = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`, week = (h: Habit) => !!h.goal && h.goal < 7 && thisWeek(h, now) >= h.goal;
  const tasks: Idea[] = v.tasks.filter(t => !t.done && t.date <= today && (!t.time || t.date < today || t.time <= clock) && lengthOf(t) <= minutes).sort((a, b) => a.date.localeCompare(b.date) || lengthOf(b) - lengthOf(a)).map(t => ({ kind: 'obaveza', id: `o${t.id}`, title: t.title, min: lengthOf(t), task: t, late: t.date < today }));
  const chores: Idea[] = due(v.home, now).filter(c => MINUTES[c.size] <= minutes).map(c => ({ kind: 'posao', id: `p${c.id}`, title: c.title, min: MINUTES[c.size], room: c.room }));
  const habits: Idea[] = minutes >= 10 ? v.habits.filter(h => !doneOn(h, today) && dueOn(h, today) && !week(h)).map(h => ({ kind: 'navika', id: `n${h.id}`, title: h.title, min: 10 })) : [];
  const n = v.decks.decks.reduce((a, d) => a + dueOf(d, today).length, 0), cards: Idea[] = n ? [{ kind: 'kartice', id: 'kartice', title: '', n, min: Math.min(minutes, Math.max(5, Math.ceil(n / 4))) }] : [];
  const book = v.titles.list.find(t => t.kind === 'knjiga' && !t.done && t.at > 0), read: Idea[] = book && minutes >= 15 ? [{ kind: 'knjiga', id: `k${book.id}`, title: book.name, at: book.at, min: Math.min(30, minutes) }] : [];
  const lists = [tasks, chores, habits, cards, read, minutes <= 15 ? [{ kind: 'disanje', id: 'disanje', title: '', min: 3 } as Idea] : []].map(l => l.filter(i => !skip.includes(i.id))), out: Idea[] = [];
  for (let i = 0; lists.some(l => i < l.length) && out.length < 4; i++) for (const l of lists) if (l[i] && out.length < 4) out.push(l[i]);
  return out;
}
