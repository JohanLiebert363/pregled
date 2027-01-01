// Rutine: koraci sa minutima, jedan po jedan. Čista logika, a zvuk za kraj koraka zakazuje notify.ts.
import { addDays, dayKey } from './brief.ts';

export type Step = { t: string; min: number };
export type Routine = { id: string; name: string; steps: Step[]; /** Kad stiže podsetnik. */ at?: string };
/** `end` je kraj tekućeg koraka. Na pauzi `left` kaže koliko je ostalo, a minus znači da korak već kasni. */
export type Run = { id: string; i: number; from: number; end?: number; left?: number; done: number };
export type Routines = { list: Routine[]; now: Run | null; /** Dani kad je rutina prošla do kraja. */ days: Record<string, string[]> };
export const RUTINE = 'rutine', NO_ROUTINES: Routines = { list: [], now: null, days: {} }, MOST_STEPS = 20;
export const READY_MADE: { name: string; steps: [string, number][] }[] = [
  { name: 'Mirno jutro', steps: [['Čaša vode', 1], ['Istezanje', 5], ['Tuš', 10], ['Doručak', 15], ['Pogled na dan', 3]] },
  { name: 'Pred spavanje', steps: [['Priprema za sutra', 5], ['Zubi i lice', 5], ['Telefon na punjač', 1], ['Čitanje', 15]] },
  { name: 'Posle posla', steps: [['Presvlačenje', 5], ['Užina i voda', 10], ['Brzo pospremanje', 10], ['Odmor bez ekrana', 15]] },
];
const MIN = 60e3, up = (s: string) => s && s[0].toUpperCase() + s.slice(1);
/** „Istezanje 5” ili „istezanje 5 min”. Bez broja je pet minuta. */
export function parseStep(text: string): Step | null {
  const m = text.trim().match(/^(.*?)[\s,:-]*(\d{1,3})\s*(?:min\p{L}*|m|perc)?\.?$/iu), t = up((m ? m[1] : text).trim()).slice(0, 60), min = m ? +m[2] : 5;
  return t && min >= 1 && min <= 180 ? { t, min } : null;
}
/** „Jutro: voda 1, istezanje 5, tuš 10”, ili samo naziv. */
export function parseRoutine(text: string): Omit<Routine, 'id'> | null {
  const [head, ...rest] = text.split(':'), name = up(head.trim()).slice(0, 40); if (!name) return null;
  return { name, steps: rest.join(':').split(/[,;\n]/).flatMap(q => parseStep(q) ?? []).slice(0, MOST_STEPS) };
}
export const total = (r: Pick<Routine, 'steps'>) => r.steps.reduce((a, q) => a + q.min, 0);
export const runOf = (v: Routines) => { const r = v.now && v.list.find(q => q.id === v.now!.id); return r && v.now && r.steps[v.now.i] ? { r, run: v.now, step: r.steps[v.now.i] } : null; };
export const start = (v: Routines, id: string, at: number): Routines => { const r = v.list.find(q => q.id === id); return r?.steps.length ? { ...v, now: { id, i: 0, from: at, end: at + r.steps[0].min * MIN, done: 0 } } : v; };
export const leftNow = (run: Run, at: number) => (run.end !== undefined ? run.end - at : run.left ?? 0);
export const pause = (v: Routines, at: number): Routines => (v.now?.end === undefined ? v : { ...v, now: { id: v.now.id, i: v.now.i, from: v.now.from, done: v.now.done, left: v.now.end - at } });
export const go = (v: Routines, at: number): Routines => { if (!v.now || v.now.end !== undefined) return v; const { left = 0, ...n } = v.now; return { ...v, now: { ...n, end: at + left } }; };
/** Sledeći korak. Posle poslednjeg se dan beleži, osim kad je sve preskočeno. */
export function next(v: Routines, at: number, skip = false): Routines {
  const q = runOf(v); if (!q) return { ...v, now: null };
  const i = q.run.i + 1, done = q.run.done + (skip ? 0 : 1), step = q.r.steps[i]; if (step) return { ...v, now: { id: q.r.id, i, from: q.run.from, end: at + step.min * MIN, done } };
  const k = dayKey(new Date(q.run.from)), was = v.days[q.r.id] ?? []; return { ...v, now: null, days: done && !was.includes(k) ? { ...v.days, [q.r.id]: [...was, k].sort().slice(-400) } : v.days };
}
/** Kad bi se sve završilo ako svaki sledeći korak traje koliko piše. */
export const endsAt = (r: Routine, run: Run, at: number) => at + Math.max(0, leftNow(run, at)) + r.steps.slice(run.i + 1).reduce((a, q) => a + q.min, 0) * MIN;
export const inRow = (v: Routines, id: string, now: Date) => { const had = new Set(v.days[id] ?? []); let i = had.has(dayKey(now)) ? 0 : 1, n = 0; while (had.has(dayKey(addDays(now, -i)))) { n++; i++; } return n; };
export const save = (v: Routines, r: Routine): Routines => ({ ...v, list: v.list.some(q => q.id === r.id) ? v.list.map(q => (q.id === r.id ? r : q)) : [...v.list, r].slice(-30) });
export const drop = (v: Routines, id: string): Routines => { const { [id]: _, ...days } = v.days; return { list: v.list.filter(r => r.id !== id), now: v.now?.id === id ? null : v.now, days }; };
export const moveStep = (r: Routine, i: number, by: number): Routine => { const j = i + by; if (j < 0 || j >= r.steps.length) return r; const steps = [...r.steps]; [steps[i], steps[j]] = [steps[j], steps[i]]; return { ...r, steps }; };
