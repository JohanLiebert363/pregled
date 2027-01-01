// Ciljevi sa brojem: dokle se stiglo i koliko treba dnevno. Zarada se sabira po mesecima. Ostaje na telefonu.
import { plain } from './assistant.ts';
import { dayKey } from './brief.ts';

export type Goal = { id: string; title: string; unit: string; target: number; /** Odakle se krenulo. Može da bude i više od cilja, na primer kod kilaže. */ start: number; /** Sabira se svakog meseca ispočetka, na primer zarada. */ month?: boolean; log: { d: string; v: number }[] };
export const CILJEVI = 'ciljevi', FREE_GOALS = 2, MOST_GOALS = 20;
const KEEP = 400;
const monthKey = (now: Date, ago = 0) => dayKey(new Date(now.getFullYear(), now.getMonth() - ago, 1)).slice(0, 7);
const sumOf = (g: Goal, m: string) => Math.round(g.log.filter(e => e.d.startsWith(m)).reduce((a, e) => a + e.v, 0) * 100) / 100;
export const valueOf = (g: Goal, now: Date): number => (g.month ? sumOf(g, monthKey(now)) : g.log.at(-1)?.v ?? g.start);
export function partOf(g: Goal, now: Date): number {
  const v = valueOf(g, now), from = g.month ? 0 : g.start, way = g.target - from; return way ? Math.min(1, Math.max(0, (v - from) / way)) : +(v === g.target);
}
export const months = (g: Goal, now: Date, n = 6): { key: string; sum: number }[] => Array.from({ length: n }, (_, i) => { const key = monthKey(now, n - 1 - i); return { key, sum: sumOf(g, key) }; });
/** Koliko još fali ovog meseca, koliko dana ima sa današnjim i koliko je to dnevno. */
export function pace(g: Goal, now: Date): { left: number; days: number; daily: number } {
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1, left = Math.max(0, Math.round((g.target - valueOf(g, now)) * 100) / 100); return { left, days, daily: Math.ceil(left / days) };
}
/** Kod zarade se dodaje, a kod ostalih je to novo stanje, jedno po danu. */
export function enter(g: Goal, v: number, now: Date): Goal { const d = dayKey(now); return { ...g, log: [...(g.month ? g.log : g.log.filter(e => e.d !== d)), { d, v }].slice(-KEEP) }; }
/** „12.4k”, „5.000”, „1.250,50”, „82,5” ili „82.5”. Tačka ispred tačno tri cifre odvaja hiljade. */
export function readNumber(s: string): number | null {
  const m = s.trim().toLowerCase().replace(/\s/g, '').match(/^(\d[\d.,]*)(k)?$/); if (!m) return null;
  let t = m[1]; if (!m[2] && /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '').replace(',', '.'); else if (!m[2] && /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, ''); else t = t.replace(',', '.');
  const n = Number(t) * (m[2] ? 1000 : 1); return Number.isFinite(n) && n <= 1e12 ? Math.round(n * 100) / 100 : null;
}
/** „instagram 12.4k” ili „zarada 5000 din”: naziv cilja pa broj. */
export function parseGoal(text: string, list: Goal[]): { goal: Goal; v: number } | null {
  const m = plain(text).trim().match(/^(.+?)\s*[:=]?\s+(\d[\d.,]*\s?k?)(?:\s+(\S{1,12}))?$/); if (!m) return null;
  const goal = list.find(g => plain(g.title) === m[1].trim()) ?? list.find(g => m[1].trim().length > 3 && plain(g.title).startsWith(m[1].trim())), v = readNumber(m[2]);
  return goal && v !== null && (!m[3] || plain(goal.unit) === m[3]) ? { goal, v } : null;
}
export const show = (n: number) => { const [a, b] = String(Math.round(n * 100) / 100).split('.'); return `${a.replace(/\B(?=(\d{3})+$)/g, '.')}${b ? `,${b}` : ''}`; };
