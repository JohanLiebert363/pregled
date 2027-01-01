// Štednja na koverte: svaka ima svoj broj, i popuni se onda kad može. Čista logika, samo na telefonu.
import type { Currency } from './racuni.ts';

export type Saver = { id: string; title: string; /** Koliko koverti. */ n: number; /** Koliko vredi najmanja. */ step: number; /** Da li iznos raste od koverte do koverte. */ grow: boolean; cur: Currency; /** Popunjene, po broju od 1, i dan. */ done: Record<number, string> };
export type Savers = { list: Saver[] };
export const STEDNJA = 'stednja', NO_SAVERS: Savers = { list: [] }, SIZES = [20, 30, 52, 100] as const;
export const worth = (s: Pick<Saver, 'grow' | 'step'>, i: number) => Math.round(s.step * (s.grow ? i : 1) * 100) / 100;
export const goalOf = (s: Pick<Saver, 'n' | 'step' | 'grow'>) => Math.round(s.step * (s.grow ? (s.n * (s.n + 1)) / 2 : s.n) * 100) / 100;
export const savedOf = (s: Saver) => Math.round(Object.keys(s.done).reduce((a, i) => a + worth(s, +i), 0) * 100) / 100;
export const fill = (v: Savers, id: string, i: number, day: string): Savers => ({ list: v.list.map(s => { if (s.id !== id || i < 1 || i > s.n) return s; const { [i]: was, ...done } = s.done; return { ...s, done: was ? done : { ...s.done, [i]: day } }; }) });
/** Nasumična prazna koverta. `max`: samo one do tog iznosa. */
export function draw(s: Saver, random = Math.random, max = Infinity): number | null { const l = Array.from({ length: s.n }, (_, i) => i + 1).filter(i => !s.done[i] && worth(s, i) <= max); return l.length ? l[Math.min(l.length - 1, Math.floor(random() * l.length))] : null; }
/** Najmanji korak sa kojim se stigne do željenog iznosa, zaokružen naviše na lep broj. */
export function stepFor(goal: number, n: number, grow: boolean): number { const raw = goal / (grow ? (n * (n + 1)) / 2 : n); if (raw > 0.5 && raw <= 5) return Math.ceil(raw * 2 - 1e-9) / 2; /* bez sitnih centi */ const p = 10 ** Math.floor(Math.log10(raw)); return [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map(k => Math.round(k * p * 1e4) / 1e4).find(k => k >= raw - 1e-9)!; }
