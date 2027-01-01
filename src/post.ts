// Post: koliko sati bez jela. Namerno staje na 18 sati. Čista logika, samo na telefonu.
import { addDays, dayKey } from './brief.ts';

export type Fast = { from: number; to: number; goal: number };
export type Fasts = { goal: number; now: { from: number; goal: number } | null; list: Fast[] };
export const POST = 'post', GOALS = [12, 14, 16, 18] as const, NO_FASTS: Fasts = { goal: 14, now: null, list: [] }, H = 3600e3;
export const beginFast = (v: Fasts, at: number): Fasts => (v.now ? v : { ...v, now: { from: at, goal: v.goal } });
/** Kraće od sata se ne pamti, jer je to najčešće greška. */
export const endFast = (v: Fasts, at: number): Fasts => (!v.now ? v : { ...v, now: null, list: at - v.now.from < H ? v.list : [...v.list, { ...v.now, to: at }].slice(-400) });
/** Početak može da se pomeri unazad, ali ne preko prethodnog posta ni dalje od jednog dana. */
export const moveStart = (v: Fasts, by: number, at: number): Fasts => (!v.now ? v : { ...v, now: { ...v.now, from: Math.min(at, Math.max(at - 24 * H, v.list.at(-1)?.to ?? 0, v.now.from + by)) } });
export const weekFasts = (v: Fasts, now: Date) => Array.from({ length: 7 }, (_, i) => dayKey(addDays(now, i - 6))).map(k => { const l = v.list.filter(f => dayKey(new Date(f.to)) === k).sort((a, b) => b.to - b.from - a.to + a.from)[0]; return { k, h: l ? (l.to - l.from) / H : 0, met: !!l && l.to - l.from >= l.goal * H }; });
export const clockOf = (ms: number) => { const m = Math.max(0, Math.floor(ms / 60e3)); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
