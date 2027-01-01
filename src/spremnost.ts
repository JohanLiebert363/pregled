// Spremnost: san, varijabilnost pulsa i puls u mirovanju, svako prema svom proseku. Bez podataka nema ni broja. Čista logika.
import type { HealthDay } from './zdravlje.ts';

/** Po danima, a dan je onaj u kom se korisnik probudio. */
export type Heart = { /** RMSSD u milisekundama. null kad nije dozvoljeno. */ hrv: { day: string; ms: number }[] | null; /** Otkucaja u minutu. */ rest: { day: string; bpm: number }[] | null };
export const NO_HEART: Heart = { hrv: null, rest: null }, BASE = 5, DAYS = 28;
export type Piece = { id: 'san' | 'hrv' | 'puls'; /** Od 0 do 1. null dok se skuplja prosek ili nema podatka. */ part: number | null; now: number | null; usual: number | null; /** Koliko dana za prosek već ima. */ have: number };
export type Ready = { score: number | null; pieces: Piece[] };
const clip = (n: number) => Math.max(0, Math.min(1, n)), mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;
const WEIGHT = { san: 0.4, hrv: 0.35, puls: 0.25 };
/** Koliko je danas iznad ili ispod uobičajenog, u odnosu na to koliko inače varira. Uobičajeno je 0,7. */
function against(id: 'hrv' | 'puls', now: number | null, past: number[], up: boolean): Piece {
  const have = past.length; if (now === null || have < BASE) return { id, part: null, now, usual: have >= BASE ? Math.round(mean(past)) : null, have };
  const v = id === 'hrv' ? past.map(Math.log) : past, m = mean(v), sd = Math.max(id === 'hrv' ? 0.08 : 1.5, Math.sqrt(mean(v.map(x => (x - m) ** 2)))), z = ((id === 'hrv' ? Math.log(now) : now) - m) / sd;
  return { id, part: clip(0.7 + (up ? z : -z) * 0.2), now: Math.round(now), usual: Math.round(mean(past)), have };
}
export function readiness(days: HealthDay[], h: Heart, goalHours: number, today: string): Ready {
  const need = goalHours * 60, night = days.find(d => d.key === today)?.sleep?.min ?? null, before = days.filter(d => d.key < today).slice(-3).flatMap(d => d.sleep?.min ?? []), slept = days.filter(d => d.key < today).flatMap(d => d.sleep?.min ?? []);
  // Prošla noć nosi tri četvrtine, a prethodne tri ostatak, jer jedna dobra noć ne vrati celu nedelju.
  const san: Piece = { id: 'san', now: night, usual: slept.length ? Math.round(mean(slept)) : null, have: slept.length, part: night === null ? null : clip(0.75 * clip((night / need - 0.5) * 2) + 0.25 * clip(((before.length ? mean(before) : night) / need - 0.5) * 2)) };
  const on = (l: { day: string }[] | null) => l?.find(q => q.day === today), hrv = against('hrv', (on(h.hrv) as { ms: number } | undefined)?.ms ?? null, (h.hrv ?? []).filter(q => q.day < today && q.ms > 0).map(q => q.ms), true), puls = against('puls', (on(h.rest) as { bpm: number } | undefined)?.bpm ?? null, (h.rest ?? []).filter(q => q.day < today && q.bpm > 0).map(q => q.bpm), false);
  const pieces = [san, hrv, puls], used = pieces.filter(p => p.part !== null), w = used.reduce((a, p) => a + WEIGHT[p.id], 0); return { score: w ? Math.round((used.reduce((a, p) => a + p.part! * WEIGHT[p.id], 0) / w) * 100) : null, pieces };
}
/** Isti račun za svaki dan unazad, samo sa onim što se tada znalo. */
export const past = (days: HealthDay[], h: Heart, goalHours: number) => days.map(d => ({ k: d.key, n: readiness(days.filter(q => q.key <= d.key), { hrv: h.hrv?.filter(q => q.day <= d.key) ?? null, rest: h.rest?.filter(q => q.day <= d.key) ?? null }, goalHours, d.key).score }));
export const SAY = { dobro: 'Telo je odmorno. Dobar dan za nešto teško.', srednje: 'Uobičajen dan. Drži svoj tempo.', slabo: 'Telo traži lakši dan.' } as const;
export const sayOf = (n: number): keyof typeof SAY => (n >= 75 ? 'dobro' : n >= 50 ? 'srednje' : 'slabo');
