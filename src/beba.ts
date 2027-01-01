// Beba: obroci, san i pelene. Čista logika, samo na telefonu.
import { dayKey } from './brief.ts';

export const KINDS = ['leva', 'desna', 'flasica', 'mokra', 'puna', 'san'] as const;
export type Kind = (typeof KINDS)[number];
export type Event = { /** Kad je počelo. */ t: number; k: Kind; /** Flašica, u mililitrima. */ ml?: number; /** Kraj sna. */ to?: number };
export type Baby = { name?: string; /** Spava od. */ sleep: number | null; /** Poslednja količina, da se ne bira svaki put. */ ml: number; list: Event[] };
export const BEBA = 'beba', NO_BABY: Baby = { sleep: null, ml: 90, list: [] }, AMOUNTS = [30, 60, 90, 120, 150, 180, 210, 240], MOST = 3000, DAY_MS = 864e5;
export const isMeal = (k: Kind) => k === 'leva' || k === 'desna' || k === 'flasica';
const keep = (l: Event[]) => [...l].sort((a, b) => a.t - b.t).slice(-MOST);
export const note = (v: Baby, k: Exclude<Kind, 'san'>, at: number, ml = v.ml): Baby => ({ ...v, ...(k === 'flasica' && { ml }), list: keep([...v.list, { t: at, k, ...(k === 'flasica' && { ml }) }]) });
/** Jedno dugme: zaspala, pa probudila se. Kraće od minuta se ne pamti, a duže od 16 sati znači da je dugme zaboravljeno. */
export function nap(v: Baby, at: number): Baby { if (v.sleep === null) return { ...v, sleep: at }; const d = at - v.sleep; return { ...v, sleep: null, list: d < 6e4 || d > 16 * 36e5 ? v.list : keep([...v.list, { t: v.sleep, k: 'san', to: at }]) }; }
/** Pomera poslednji upis unazad, jer se upiše tek kad ruke budu slobodne. */
export const shift = (v: Baby, e: Event, min: number): Baby => ({ ...v, list: keep(v.list.map(q => (q === e ? { ...q, t: q.t - min * 6e4, ...(q.to && { to: q.to - min * 6e4 }) } : q))) });
export const drop = (v: Baby, e: Event): Baby => ({ ...v, list: v.list.filter(q => q !== e) });
export const lastMeal = (v: Baby) => [...v.list].reverse().find(e => isMeal(e.k));
/** Koja strana je sada na redu. Prazno ako se ne doji. */
export const side = (v: Baby): 'leva' | 'desna' | null => { const e = [...v.list].reverse().find(q => q.k === 'leva' || q.k === 'desna'); return e ? (e.k === 'leva' ? 'desna' : 'leva') : null; };
/** Zbir za jedan dan. San preko ponoći se deli na oba dana. */
export function sumOf(v: Baby, key: string, now: number): { meals: number; ml: number; wet: number; full: number; sleep: number } {
  const [y, m, d] = key.split('-').map(Number), a = new Date(y, m - 1, d).getTime(), b = new Date(y, m - 1, d + 1).getTime(), day = v.list.filter(e => e.t >= a && e.t < b), part = (from: number, to: number) => Math.max(0, Math.min(to, b) - Math.max(from, a));
  return { meals: day.filter(e => isMeal(e.k)).length, ml: day.reduce((n, e) => n + (e.ml ?? 0), 0), wet: day.filter(e => e.k === 'mokra').length, full: day.filter(e => e.k === 'puna').length, sleep: Math.round((v.list.reduce((n, e) => n + (e.k === 'san' ? part(e.t, e.to!) : 0), 0) + (v.sleep ? part(v.sleep, now) : 0)) / 6e4) };
}
export const days = (v: Baby, now: Date, n = 7) => Array.from({ length: n }, (_, i) => dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i))).map(k => ({ k, ...sumOf(v, k, now.getTime()) })).filter((q, i) => !i || q.meals + q.wet + q.full + q.sleep > 0);
/** Prosek razmaka između obroka u poslednja dva dana, u minutima. */
export function between(v: Baby, now: number): number | null { const t = v.list.filter(e => isMeal(e.k) && now - e.t < 2 * DAY_MS).map(e => e.t); return t.length < 4 ? null : Math.round((t[t.length - 1] - t[0]) / (t.length - 1) / 6e4); }
