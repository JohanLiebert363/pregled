// Obaveze koje se ponavljaju. Čuva se jedna, a za svaki dan se pravi njen primerak, pa ostatak aplikacije radi samo sa običnim obavezama.
import { addDays, dayKey, type Task, weekdayName } from './brief.ts';
import { low, tr } from './i18n.ts';

/** Nedelja počinje ponedeljkom. */
export const WEEK = [1, 2, 3, 4, 5, 6, 0];

export function everyLabel(every: number[]): string {
  const set = WEEK.filter(d => every.includes(d)), is = (...d: number[]) => set.length === d.length && d.every(x => set.includes(x));
  const s = set.length === 7 ? tr('svaki dan') : is(1, 2, 3, 4, 5) ? tr('radnim danima') : is(6, 0) ? tr('vikendom') : set.map(d => low(weekdayName(d).slice(0, 3))).join(', ');
  return s[0].toUpperCase() + s.slice(1);
}
export const baseId = (id: string) => id.split('@')[0];

/** Obične obaveze i primerci ponavljanih za danas i narednih 8 dana. Propušten primerak se ne vuče u sledeći dan. */
export function expand(tasks: Task[], now: Date): Task[] {
  const days = Array.from({ length: 9 }, (_, i) => addDays(now, i));
  return tasks.flatMap(({ doneOn, ...t }) => !t.every?.length ? [t] : days
    .filter(d => t.every!.includes(d.getDay()) && dayKey(d) >= t.date)
    .map(d => { const date = dayKey(d); return { ...t, id: `${t.id}@${date}`, date, done: !!doneOn?.includes(date) }; }));
}

export function toggleTask(tasks: Task[], row: Task, today: string): Task[] {
  return tasks.map(t => {
    if (t.id !== baseId(row.id)) return t;
    if (t.every?.length) return { ...t, doneOn: row.done ? t.doneOn?.filter(d => d !== row.date) : [...(t.doneOn ?? []), row.date] };
    return { ...t, done: !t.done, date: !t.done && t.date < today ? today : t.date };
  });
}

/** Završeno pre današnjeg dana više ne treba. Vraća isti niz ako nema šta da se skloni. */
export function tidy(tasks: Task[], today: string): Task[] {
  const old = (t: Task) => !t.every?.length && t.done && t.date < today, stale = (t: Task) => t.doneOn?.some(d => d < today);
  return tasks.some(t => old(t) || stale(t)) ? tasks.filter(t => !old(t)).map(t => (stale(t) ? { ...t, doneOn: t.doneOn!.filter(d => d >= today) } : t)) : tasks;
}

/** Prvi dan od danas na koji ponavljanje pada. Ako je vreme za danas prošlo, počinje od sledećeg. */
export function firstDay(every: number[], time: string | undefined, now: Date): string {
  const late = time !== undefined && time <= `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  for (let i = late ? 1 : 0; i < 9; i++) if (every.includes(addDays(now, i).getDay())) return dayKey(addDays(now, i));
  return dayKey(now);
}
