// Kraj dana: šta sa onim što nije završeno i koliko posla već čeka sutra. Radi u telefonu, bez AI-ja i bez interneta.
import { addDays, type CalEvent, dayKey, type Task } from './brief.ts';
import { repeating } from './repeat.ts';
import { lengthOf } from './slozi.ts';

/** Dan na koji ide, `brisi` ili `ostavi`. */
export type Pick = string;
export const DROP = 'brisi', KEEP = 'ostavi';
/** Iznad ovoliko minuta dan je pretrpan. */
export const FULL = 8 * 60;

/** Nezavršeno za danas i ranije. Ponavljane imaju svoj raspored, pa se ne pomeraju. */
export const leftovers = (tasks: Task[], now: Date): Task[] => { const today = dayKey(now); return tasks.filter(t => !t.done && !repeating(t) && t.date <= today).sort((a, b) => b.date.localeCompare(a.date) || (a.time ?? '99').localeCompare(b.time ?? '99')); };
/** Sutra, pa prva subota i prvi ponedeljak posle toga. */
export function targets(now: Date): string[] {
  const next = (day: number) => dayKey(addDays(now, (day - now.getDay() + 7) % 7 || 7));
  return [...new Set([dayKey(addDays(now, 1)), ...[next(6), next(1)].sort()])];
}
/** Upis svih izbora odjednom. Obaveza koja u međuvremenu nije na spisku izbora ostaje kakva jeste. */
export const settle = (tasks: Task[], picks: Record<string, Pick>): Task[] => tasks.flatMap(t => { const p = Object.hasOwn(picks, t.id) ? picks[t.id] : KEEP; return p === DROP ? [] : p === KEEP ? [t] : [{ ...t, date: p }]; });
/** Vraća samo ono što je `settle` promenio, pa izmene napravljene posle toga ostaju. */
export function unsettle(tasks: Task[], was: Task[]): Task[] {
  const old = new Map(was.map(t => [t.id, t]));
  return [...tasks.map(t => { const o = old.get(t.id); return o ? { ...t, date: o.date } : t; }), ...was.filter(o => !tasks.some(t => t.id === o.id))];
}
export type Load = { n: number; min: number };
/** Koliko je stavki i minuta u danu. `tasks` su već raširene, sa primercima ponavljanih. Događaj preko cele noći broji samo deo tog dana. */
export function loadOf(events: CalEvent[], tasks: Task[], key: string): Load {
  const from = new Date(`${key}T00:00:00`).getTime(), to = addDays(new Date(from), 1).getTime();
  const e = events.filter(q => !q.allDay && q.start < to && q.end > from), t = tasks.filter(q => !q.done && q.date === key);
  return { n: e.length + t.length, min: Math.round(e.reduce((s, q) => s + (Math.min(q.end, to) - Math.max(q.start, from)) / 60e3, 0) + t.reduce((s, q) => s + lengthOf(q), 0)) };
}
