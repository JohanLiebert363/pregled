// Više obaveza odjednom, i „Jednog dana” za ono što još nema datum. Čista logika.
import { addDays, dayKey, type Task } from './brief.ts';
import { inTag } from './liste.ts';
import { nextId, repeating, toggleTask } from './repeat.ts';

/** Sve što je otvoreno, po danima. Ponavljane imaju svoj raspored, pa ih nema ovde. */
export const openOnes = (tasks: Task[]): Task[] => tasks.filter(t => !t.done && !repeating(t)).sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '99').localeCompare(b.time ?? '99'));
export type Which = 'sve' | 'kasni' | 'danas' | { tag: string };
export const pickFrom = (l: Task[], w: Which, today: string): Task[] => (w === 'sve' ? l : w === 'kasni' ? l.filter(t => t.date < today) : w === 'danas' ? l.filter(t => t.date === today) : l.filter(t => inTag(t.title, w.tag)));
export type Do = { do: 'dan'; d: string } | { do: 'lista'; tag: string } | { do: 'gotovo'; today: string } | { do: 'brisi' };
/** „Kupatilo i hodnik” postaje „kupatilo-i-hodnik”, jer lista u nazivu nema razmak. */
export const tagName = (t: string): string | null => { const q = t.trim().replace(/^#/, '').replace(/\s+/g, '-').replace(/[^\p{L}\d_-]/gu, '').slice(0, 24); return /\p{L}/u.test(q) ? q : null; };
export const applyTo = (tasks: Task[], ids: string[], a: Do): Task[] => { const on = new Set(ids); if (a.do === 'gotovo') return tasks.reduce((l, t) => (on.has(t.id) && !t.done ? toggleTask(l, t, a.today) : l), tasks); return tasks.flatMap(t => (!on.has(t.id) ? [t] : a.do === 'brisi' ? [] : a.do === 'dan' ? [{ ...t, date: a.d }] : [inTag(t.title, a.tag) ? t : { ...t, title: `${t.title} #${a.tag}` }])); };
/** Vraća samo ove obaveze na staro, a ono što je u međuvremenu dodato ostaje. */
export const revert = (tasks: Task[], was: Task[]): Task[] => { const old = new Map(was.map(t => [t.id, t])), here = new Set(tasks.map(t => t.id)); const extra = new Set(was.flatMap(t => (t.posle && !t.done ? [nextId(t.id)] : []))); return [...tasks.filter(t => old.has(t.id) || t.done || !extra.has(t.id)).map(t => old.get(t.id) ?? t), ...was.filter(t => !here.has(t.id))]; };
export const nextMonday = (now: Date) => dayKey(addDays(now, (8 - now.getDay()) % 7 || 7));

export type Someday = { list: { id: string; t: string; at: number }[] };
export const JEDNOM = 'jednom', NO_SOMEDAY: Someday = { list: [] };
/** Nov red je nova stavka. Ista se ne upisuje dvaput. */
export function addSomeday(v: Someday, text: string, at: number): Someday { const have = new Set(v.list.map(q => q.t.toLowerCase())), fresh = text.split('\n').map(t => t.trim().slice(0, 200)).filter(t => t && !have.has(t.toLowerCase()) && !!have.add(t.toLowerCase())); return fresh.length ? { list: [...fresh.map((t, i) => ({ id: `${at}-${i}`, t: t[0].toUpperCase() + t.slice(1), at })), ...v.list].slice(0, 500) } : v; }
export const dropSomeday = (v: Someday, ids: string[]): Someday => ({ list: v.list.filter(q => !ids.includes(q.id)) });
/** Stavka sa spiska postaje obaveza sa danom. */
export const toTask = (t: string, date: string): Omit<Task, 'id'> => ({ title: t, date, done: false });
