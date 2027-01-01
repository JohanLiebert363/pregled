// Kvačice stavljene na widgetima Navike i Kupovina dok aplikacija ne radi. Widget ih pamti u svojim podacima, a Pregled ih odavde prenese u spiskove. Čista logika.
import { mark, type Habit } from './navike.ts';
import type { Buy } from './shop.ts';

/** Stavka i vreme dodira. Negativno vreme je skinuta kvačica. */
export type ShopTaps = Record<string, number>;
/** Navika: dan, da li je urađeno (1 ili 0) i vreme dodira. */
export type HabitTaps = Record<string, [number, number, number]>;
const parse = (s: string | null | undefined, k: string): Record<string, unknown> => { try { const v = s ? (JSON.parse(s) as Record<string, unknown>)?.[k] : null; return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {}; } catch { return {}; } };
export const shopTaps = (s: string | null | undefined): ShopTaps => Object.fromEntries(Object.entries(parse(s, 'done')).filter((e): e is [string, number] => typeof e[1] === 'number'));
export const habitTaps = (s: string | null | undefined): HabitTaps => Object.fromEntries(Object.entries(parse(s, 'tap')).filter((e): e is [string, [number, number, number]] => Array.isArray(e[1]) && e[1].length === 3 && e[1].every(n => typeof n === 'number')));
/** Dan iz celog broja, kakav koristi widget. */
export const keyFrom = (n: number) => new Date(n * 864e5).toISOString().slice(0, 10);
const off = (b: Buy, t: ShopTaps) => b.id in t && b.done !== t[b.id] > 0;
/** Isti spisak kad nema šta da se promeni. */
export const tickShop = (l: Buy[], t: ShopTaps): Buy[] => (l.some(b => off(b, t)) ? l.map(b => (off(b, t) ? { ...b, done: !b.done } : b)) : l);
export const tickHabits = (l: Habit[], t: HabitTaps): Habit[] => l.reduce((a, h) => { const q = t[h.id], k = q && keyFrom(q[0]); return q && h.days.includes(k) !== !!q[1] ? mark(a, h.id, k) : a; }, l);
/** Samo dodiri koji još nisu preneti. Podaci widgeta se menjaju tek kad se on ponovo nacrta, pa bi se isti dodir inače preneo dvaput. */
export function fresh<T>(t: Record<string, T>, seen: Set<string>, kind: string): Record<string, T> { return Object.fromEntries(Object.entries(t).filter(([id, v]) => { const k = `${kind} ${id} ${JSON.stringify(v)}`; if (seen.has(k)) return false; seen.add(k); return true; })); }
