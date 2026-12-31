// Koraci unutar jedne obaveze: „spakuj se" → pasoš, punjač, lekovi.
import type { Task } from './brief';
import { baseId, repeating } from './repeat.ts';

/** `on` je dan kad je korak štikliran. Kod ponavljanja važi samo za taj dan, pa sutra kreće ispočetka. */
export type Step = { t: string; on?: string };
export const MOST_STEPS = 20, STEP_LEN = 100;

export const stepOn = (t: Pick<Task, 'every' | 'rep' | 'date'>, s: Step) => (repeating(t) ? s.on === t.date : !!s.on);
export const stepsDone = (t: Task) => (t.steps ?? []).filter(s => stepOn(t, s)).length;
/** `row` je obaveza sa ekrana, a kod ponavljanja njen primerak za jedan dan. */
export function toggleStep(tasks: Task[], row: Task, i: number): Task[] {
  const id = baseId(row.id);
  return tasks.map(t => (t.id !== id || !t.steps?.[i] ? t : { ...t, steps: t.steps.map((s, n) => (n !== i ? s : stepOn({ ...t, date: row.date }, s) ? { t: s.t } : { t: s.t, on: row.date })) }));
}
/** Iz polja za upis: bez praznih i predugih, i bez polja kad nema nijednog. */
export function cleanSteps(steps: Step[] | undefined): Step[] | undefined {
  const out = (steps ?? []).map(s => ({ ...s, t: s.t.trim().slice(0, STEP_LEN) })).filter(s => s.t).slice(0, MOST_STEPS);
  return out.length ? out : undefined;
}
/** Kad ponavljanje postane obična obaveza, ostaju samo kvačice tog dana. */
export const stepsFor = (steps: Step[] | undefined, date: string) => steps?.map(s => (s.on === date ? s : { t: s.t }));
