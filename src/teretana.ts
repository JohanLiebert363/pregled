// Plan treninga: spisak vežbi sa serijama, šta je danas na redu, odmor između serija, tegovi na šipci i procena najveće težine.
import { dayKey } from './brief.ts';
import { allMoves, lastTime, type Log, type Set, setsOn } from './trening.ts';

export type Step = { id: string; /** Serije. */ s: number; /** Ponavljanja u seriji. */ n: number };
export type GymPlan = { id: string; name: string; steps: Step[] };
export const MOST_PLANS = 8, MOST_STEPS = 12, RESTS = [0, 60, 90, 120, 180], BAR = 20;
const st = (id: string, s: number, n: number): Step => ({ id, s, n });
/** Gotovi planovi za početak. Posle izbora mogu da se menjaju. */
export const READY: { name: string; steps: Step[] }[] = [
  { name: 'Celo telo', steps: [st('cucanj', 3, 8), st('benc', 3, 8), st('veslanje', 3, 10), st('rame', 2, 10), st('trbusnjak', 3, 15)] },
  { name: 'Gornji deo', steps: [st('benc', 4, 8), st('veslanje', 4, 8), st('rame', 3, 10), st('biceps', 3, 12), st('triceps', 3, 12)] },
  { name: 'Donji deo', steps: [st('cucanj', 4, 8), st('mrtvo', 3, 6), st('iskorak', 3, 10), st('loza', 3, 12), st('listovi', 4, 15)] },
  { name: 'Kod kuće, bez tegova', steps: [st('sklek', 3, 12), st('trbusnjak', 3, 15), st('propadanje', 3, 10), st('noge', 3, 12)] },
];
const known = (p: GymPlan, l: Log) => { const ids = new Set(allMoves(l).map(m => m.id)); return p.steps.filter(q => ids.has(q.id)); };
/** Dokle se danas stiglo. Obrisana vežba se preskače. */
export function planState(p: GymPlan, l: Log, day: string): { rows: (Step & { done: number })[]; done: number; all: number; next: string | null } {
  const rows = known(p, l).map(q => ({ ...q, done: Math.min(q.s, setsOn(l, day, q.id).length) }));
  return { rows, done: rows.reduce((a, q) => a + q.done, 0), all: rows.reduce((a, q) => a + q.s, 0), next: rows.find(q => q.done < q.s)?.id ?? null };
}
/** Poslednji dan kad je urađena bar polovina vežbi iz plana. */
export const lastDay = (p: GymPlan, l: Log): string | null => { const s = known(p, l); return s.length ? Object.keys(l.days).filter(d => s.filter(q => l.days[d][q.id]?.length).length * 2 >= s.length).sort().at(-1) ?? null : null; };
/** Plan koji je danas započet, a inače onaj koji je najduže čekao. */
export function planNow(l: Log, now: Date): GymPlan | null {
  const day = dayKey(now), list = l.plans ?? [], begun = list.map(p => ({ p, n: planState(p, l, day).done })).filter(q => q.n).sort((a, b) => b.n - a.n)[0]; if (begun) return begun.p;
  return [...list].sort((a, b) => (lastDay(a, l) ?? '').localeCompare(lastDay(b, l) ?? ''))[0] ?? null;
}
export const putPlan = (l: Log, p: GymPlan): Log => { const q = { ...p, name: p.name.trim().slice(0, 40), steps: p.steps.slice(0, MOST_STEPS) }, old = l.plans ?? []; return { ...l, plans: old.some(x => x.id === p.id) ? old.map(x => (x.id === p.id ? q : x)) : [...old, q].slice(0, MOST_PLANS) }; };
export const dropPlan = (l: Log, id: string): Log => ({ ...l, plans: (l.plans ?? []).filter(p => p.id !== id) });
/** Težina i ponavljanja od kojih se kreće. Kad su prošli put sve serije izašle do kraja, dodaje se 2,5 kg. */
export function target(l: Log, id: string, day: string, p?: Step): { set: Set; up: boolean } | null {
  const was = lastTime(l, id, day)?.sets; if (!was?.length || !p) return null; const kg = Math.max(...was.map(s => s.kg)), full = was.filter(s => s.kg === kg && s.n >= p.n).length >= p.s;
  return { set: { kg: kg && full ? kg + 2.5 : kg, n: p.n }, up: !!kg && full };
}
/** Procena najveće težine za jedno ponavljanje. Preko 12 ponavljanja procena nije pouzdana. */
export function oneMax(sets: Set[]): number | null { const l = sets.filter(s => s.kg && s.n > 0 && s.n <= 12).map(s => (s.n === 1 ? s.kg : s.kg * (1 + s.n / 30))); return l.length ? Math.round(Math.max(...l) * 2) / 2 : null; }
const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];
/** Tegovi sa jedne strane šipke od 20 kg. null kad ne može da se složi tačno. */
export function plates(kg: number, bar = BAR): number[] | null { let left = (kg - bar) / 2; if (left < 0) return null; const out: number[] = []; for (const p of PLATES) while (left >= p - 1e-9) { out.push(p); left -= p; } return left < 1e-9 ? out : null; }
/** Vežbe sa šipkom, za koje tegovi sa strane imaju smisla. */
export const WITH_BAR = ['cucanj', 'benc', 'mrtvo', 'rame', 'veslanje', 'most'];
export const restOf = (l: Log) => l.rest ?? 90;
