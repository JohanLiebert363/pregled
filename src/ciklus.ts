// Ciklus: upisani dani i procena narednih. Čista logika. Ostaje na telefonu i ne ide ni serveru ni AI-ju.
import { addDays, dayKey } from './brief.ts';

export const FELT = { grcevi: 'Grčevi', glava: 'Glavobolja', umor: 'Umor', nadutost: 'Nadutost', grudi: 'Osetljive grudi', koza: 'Bubuljice', volja: 'Promene raspoloženja', ledja: 'Bol u leđima', glad: 'Jači apetit', san: 'Loš san' } as const;
export type Symptom = keyof typeof FELT;
export type Cycle = { /** Dani krvarenja, po redu. */ days: string[]; felt: Record<string, Symptom[]>; notes?: Record<string, string> };
export const CIKLUS = 'ciklus', NO_CYCLE: Cycle = { days: [], felt: {} }, USUAL = 28;
const KEEP = 800, at = (k: string) => new Date(`${k}T12:00:00`), gap = (a: string, b: string) => Math.round((at(b).getTime() - at(a).getTime()) / 864e5), plus = (k: string, n: number) => dayKey(addDays(at(k), n));
export const toggleDay = (c: Cycle, k: string): Cycle => ({ ...c, days: c.days.includes(k) ? c.days.filter(d => d !== k) : [...c.days, k].sort().slice(-KEEP) });
export function toggleFelt(c: Cycle, k: string, s: Symptom): Cycle { const was = c.felt[k] ?? [], next = was.includes(s) ? was.filter(q => q !== s) : [...was, s], { [k]: _, ...rest } = c.felt; return { ...c, felt: { ...rest, ...(next.length && { [k]: next }) } }; }
/** Prvi dani. Pauza od jednog dana usred krvarenja ne pravi nov ciklus. */
export const starts = (c: Cycle): string[] => c.days.filter((d, i) => i === 0 || gap(c.days[i - 1], d) > 2);
/** Dužine poslednjih šest ciklusa. Razmak van 15 do 60 dana je preskočen upis, pa se ne računa. */
export const lengths = (c: Cycle): number[] => { const s = starts(c); return s.slice(1).map((d, i) => gap(s[i], d)).filter(n => n >= 15 && n <= 60).slice(-6); };
export const PHASE = { krv: 'Menstruacija', rast: 'Folikularna faza', ovulacija: 'Plodni dani', kraj: 'Lutealna faza' } as const;
export type Phase = keyof typeof PHASE;
export type Look = { day: number; length: number; bleed: number; /** Očekivani prvi dan narednog. */ next: string; /** Koliko dana plus ili minus. */ off: number; /** Dana do narednog, a manje od nule znači da kasni. */ left: number; fertile: [string, string]; phase: Phase; /** Nema još dva ciklusa, pa se računa sa 28 dana. */ guess: boolean };
export function look(c: Cycle, today: string): Look | null {
  const s = starts(c).filter(d => d <= today), last = s.at(-1); if (!last || gap(last, today) > 90) return null;
  const l = lengths(c), length = l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : USUAL, off = l.length > 1 ? Math.max(1, Math.round((Math.max(...l) - Math.min(...l)) / 2)) : 3;
  const bleeds = s.slice(-6).map((d, i, all) => c.days.filter(q => q >= d && (i === all.length - 1 || q < all[i + 1])).length), done = bleeds.length > 1 ? bleeds.slice(0, -1) : bleeds, bleed = Math.max(c.days.includes(today) ? gap(last, today) + 1 : 1, Math.round(done.reduce((a, b) => a + b, 0) / done.length));
  const next = plus(last, length), egg = plus(next, -14), fertile: [string, string] = [plus(egg, -5), plus(egg, 1)], phase: Phase = c.days.includes(today) ? 'krv' : today < fertile[0] ? 'rast' : today <= fertile[1] ? 'ovulacija' : 'kraj';
  return { day: gap(last, today) + 1, length, bleed, next, off, left: gap(today, next), fertile, phase, guess: l.length === 0 };
}
/** Šta stoji na danu u kalendaru: upisano, očekivano ili plodno. Procena ide tri ciklusa unapred. */
export function markOf(c: Cycle, v: Look | null, k: string, today: string): 'krv' | 'ocekivano' | 'plodno' | null {
  if (c.days.includes(k)) return 'krv'; if (!v) return null;
  for (let i = 0; i < 3; i++) { const a = plus(v.next, i * v.length); if (k > today && k >= a && k < plus(a, Math.max(3, v.bleed))) return 'ocekivano'; if (k >= plus(v.fertile[0], i * v.length) && k <= plus(v.fertile[1], i * v.length)) return 'plodno'; }
  return null;
}
/** Šta se najčešće oseti pred početak i tokom njega. */
export function often(c: Cycle): Symptom[] { const n = new Map<Symptom, number>(); for (const l of Object.values(c.felt)) for (const s of l) n.set(s, (n.get(s) ?? 0) + 1); return [...n].filter(([, q]) => q > 1).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([s]) => s); }
