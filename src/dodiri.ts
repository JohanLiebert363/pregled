// Kvačice stavljene na widgetima Obaveze, Navike i Kupovina dok aplikacija ne radi. Widget ih pamti u svojim podacima, a Pregled ih odavde prenese u spiskove. Čista logika.
import { mark, type Habit } from './navike.ts';
import { dayKey, type Task } from './brief.ts';
import { baseId, repeating, toggleTask } from './repeat.ts';
import type { Buy } from './shop.ts';
import { drink, type Water } from './voda.ts';

/** Stavka i vreme dodira. Negativno vreme je skinuta kvačica. */
export type ShopTaps = Record<string, number>;
/** Navika: dan, da li je urađeno (1 ili 0) i vreme dodira. */
export type HabitTaps = Record<string, [number, number, number]>;
const parse = (s: string | null | undefined, k: string): Record<string, unknown> => { try { const v = s ? (JSON.parse(s) as Record<string, unknown>)?.[k] : null; return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {}; } catch { return {}; } };
export const shopTaps = (s: string | null | undefined): ShopTaps => Object.fromEntries(Object.entries(parse(s, 'done')).filter((e): e is [string, number] => typeof e[1] === 'number'));
export const habitTaps = (s: string | null | undefined): HabitTaps => Object.fromEntries(Object.entries(parse(s, 'tap')).filter((e): e is [string, [number, number, number]] => Array.isArray(e[1]) && e[1].length === 3 && e[1].every(n => typeof n === 'number')));
/** Čaše dodate na widgetu: trenutak dodira i dan. */
export const waterTaps = (s: string | null | undefined): Record<string, number> => Object.fromEntries(Object.entries(parse(s, 'add')).filter((e): e is [string, number] => +e[0] > 0 && typeof e[1] === 'number'));
/** Svaki dodir se računa jednom, i kad se telefon ugasi pre nego što se widget ponovo nacrta. */
export function tickWater(w: Water, t: Record<string, number>): Water { const l = Object.entries(t).map(([at, d]) => [+at, d]).filter(([at]) => at > (w.tap ?? 0)).sort((a, b) => a[0] - b[0]); return l.length ? { ...l.reduce((v, [, d]) => drink(v, new Date(`${keyFrom(d)}T12:00:00`), 1), w), tap: l.at(-1)![0] } : w; }
/** Dan iz celog broja, kakav koristi widget. */
export const keyFrom = (n: number) => new Date(n * 864e5).toISOString().slice(0, 10);
const off = (b: Buy, t: ShopTaps) => b.id in t && b.done !== t[b.id] > 0;
/** Isti spisak kad nema šta da se promeni. */
export const tickShop = (l: Buy[], t: ShopTaps): Buy[] => (l.some(b => off(b, t)) ? l.map(b => (off(b, t) ? { ...b, done: !b.done } : b)) : l);
export const tickHabits = (l: Habit[], t: HabitTaps): Habit[] => l.reduce((a, h) => { const q = t[h.id], k = q && keyFrom(q[0]); return q && h.days.includes(k) !== !!q[1] ? mark(a, h.id, k) : a; }, l);
/** Samo dodiri koji još nisu preneti. Podaci widgeta se menjaju tek kad se on ponovo nacrta, pa bi se isti dodir inače preneo dvaput. */
export function fresh<T>(t: Record<string, T>, seen: Set<string>, kind: string): Record<string, T> { return Object.fromEntries(Object.entries(t).filter(([id, v]) => { const k = `${kind} ${id} ${JSON.stringify(v)}`; if (seen.has(k)) return false; seen.add(k); return true; })); }
/** Obaveze: ključ je obaveza i dan. Skinuta kvačica vraća obavezu na spisak. */
export function tickTasks(l: Task[], t: ShopTaps, now: Date): Task[] {
  return Object.entries(t).reduce((a, [k, at]) => {
    const cut = k.lastIndexOf(' '), id = k.slice(0, cut), day = k.slice(cut + 1), q = a.find(x => x.id === baseId(id)); if (!q) return a; const done = repeating(q) ? !!q.doneOn?.includes(day) : q.done;
    return done === at > 0 ? a : toggleTask(a, { ...q, id, date: repeating(q) ? day : q.date, done }, dayKey(now));
  }, l);
}
