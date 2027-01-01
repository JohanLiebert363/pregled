// Bez toga: koliko dana bez cigareta, slatkiša ili ekrana, i šta je za to vreme ušteđeno. Čista logika, samo na telefonu.
import { dayKey } from './brief.ts';
import type { Currency } from './racuni.ts';

export type Quit = { id: string; title: string; from: number; /** Ranija vremena bez toga, u milisekundama. */ runs: number[]; /** Koliko je puta dnevno bilo i koliko je koštao jedan dan. */ per?: number; cost?: number; cur: Currency };
export type Quits = { list: Quit[] };
export const BEZ = 'bez', NO_QUITS: Quits = { list: [] }, MOST_QUITS = 12, DAY = 864e5;
export const READY = ['Cigarete', 'Alkohol', 'Slatkiši', 'Gazirani sokovi', 'Grickalice', 'Kockanje', 'Društvene mreže', 'Kupovina bez potrebe'] as const;
export const MARKS = [1, 3, 7, 14, 30, 60, 90, 180, 365, 730, 1095] as const;
export const lasting = (q: Quit, at: number) => Math.max(0, at - q.from);
export type State = { days: number; hours: number; min: number; next: number; /** Koliko je pređeno od prethodnog do sledećeg cilja. */ part: number; best: number; /** Ukupno dana bez toga, i posle prekida. */ all: number; saved: number; skipped: number };
export function stateOf(q: Quit, at: number): State {
  const ms = lasting(q, at), d = ms / DAY, next = MARKS.find(m => m > d) ?? (Math.floor(d / 365) + 1) * 365, prev = [...MARKS].reverse().find(m => m <= d) ?? 0, total = (ms + q.runs.reduce((a, b) => a + b, 0)) / DAY;
  return { days: Math.floor(d), hours: Math.floor((ms % DAY) / 36e5), min: Math.floor((ms % 36e5) / 6e4), next, part: Math.min(1, (d - (d >= 1095 ? next - 365 : prev)) / (next - (d >= 1095 ? next - 365 : prev))), best: Math.floor(Math.max(ms, ...q.runs) / DAY), all: Math.floor(total), saved: Math.floor(total * (q.cost ?? 0) * 100) / 100, skipped: Math.floor(total * (q.per ?? 0)) };
}
/** Desilo se: brojanje kreće ispočetka, a ono što je prošlo ostaje. */
export const slip = (v: Quits, id: string, at: number): Quits => ({ list: v.list.map(q => (q.id === id ? { ...q, from: at, runs: [...q.runs, lasting(q, at)].slice(-60) } : q)) });
export function addQuit(v: Quits, title: string, id: string, at: number, cur: Currency): Quits | null { const t = title.trim().slice(0, 40); return !t || v.list.length >= MOST_QUITS || v.list.some(q => q.title.toLowerCase() === t.toLowerCase()) ? null : { list: [...v.list, { id, title: t[0].toUpperCase() + t.slice(1), from: at, runs: [], cur }] }; }
/** Cilj koji je stigao baš danas. */
export const reached = (v: Quits, now: Date) => v.list.flatMap(q => { const m = MARKS.find(n => dayKey(new Date(q.from + n * DAY)) === dayKey(now) && q.from + n * DAY <= now.getTime()); return m ? [{ q, m }] : []; });
