// Obaveze koje se ponavljaju. Čuva se jedna, a za svaki dan se pravi njen primerak, pa ostatak aplikacije radi samo sa običnim obavezama.
import { addDays, dayKey, type Task, weekdayName } from './brief.ts';
import { low, plural, tr } from './i18n.ts';

/** Nedelja počinje ponedeljkom. */
export const WEEK = [1, 2, 3, 4, 5, 6, 0];

export function everyLabel(every: number[]): string {
  const set = WEEK.filter(d => every.includes(d)), is = (...d: number[]) => set.length === d.length && d.every(x => set.includes(x));
  const s = set.length === 7 ? tr('svaki dan') : is(1, 2, 3, 4, 5) ? tr('radnim danima') : is(6, 0) ? tr('vikendom') : set.map(d => low(weekdayName(d).slice(0, 3))).join(', ');
  return s[0].toUpperCase() + s.slice(1);
}
/** Ponavljanje van obične nedelje. `n`: na koliko nedelja (dani su u `every`), meseci ili dana. Računa se od datuma obaveze. */
export type Rep = { u: 'n' | 'm' | 'd'; n: number; /** Poslednjeg dana u mesecu. */ last?: boolean };
export const MAX_N = { n: 12, m: 12, d: 90 } as const;
export const repeating = (t: Pick<Task, 'every' | 'rep'>) => !!t.every?.length || (!!t.rep && t.rep.u !== 'n');
const at = (key: string) => { const [y, m, d] = key.split('-').map(Number); return { y, m, d, n: Math.round(Date.UTC(y, m - 1, d) / 864e5) }; };
const monday = (n: number) => n - ((n + 3) % 7); // dan 0 je bio četvrtak
/** Da li obaveza pada na taj dan. Tridesetprvi u kraćem mesecu je njegov poslednji dan. */
export function occurs(t: Task, key: string): boolean {
  if (key < t.date || t.skip?.includes(key)) return false;
  const { rep, every } = t, a = at(t.date), b = at(key), n = Math.max(1, rep?.n ?? 1);
  if (rep?.u === 'd') return (b.n - a.n) % n === 0;
  if (rep?.u === 'm') return ((b.y - a.y) * 12 + b.m - a.m) % n === 0 && b.d === Math.min(rep.last ? 31 : a.d, new Date(b.y, b.m, 0).getDate());
  return !!every?.includes(new Date(b.y, b.m - 1, b.d).getDay()) && ((monday(b.n) - monday(a.n)) / 7) % n === 0;
}
export function repeatLabel(t: Pick<Task, 'every' | 'rep' | 'date'>): string {
  const { rep } = t, n = rep?.n ?? 1, d = +t.date.slice(8);
  if (rep?.u === 'd') return n === 1 ? tr('Svaki dan') : tr`Na ${plural(n, 'dan', 'dana', 'dana')}`;
  if (rep?.u === 'm') { const on = rep.last ? tr('poslednjeg dana') : `${d}.`; return n === 1 ? (rep.last ? tr('Poslednjeg dana u mesecu') : tr`Svakog ${d}. u mesecu`) : `${tr`Na ${plural(n, 'mesec', 'meseca', 'meseci')}`}, ${on}`; }
  return n > 1 ? `${tr`Na ${plural(n, 'nedelju', 'nedelje', 'nedelja')}`}: ${low(everyLabel(t.every ?? []))}` : everyLabel(t.every ?? []);
}
export const baseId = (id: string) => id.split('@')[0];

const FAR = 400;
/** Obične obaveze i primerci ponavljanih za danas i narednih 8 dana. Kad u tim danima nema nijednog, ide prvi sledeći. Propušten primerak se ne vuče u sledeći dan. */
export function expand(tasks: Task[], now: Date): Task[] {
  return tasks.flatMap(t => {
    if (!repeating(t)) return [t];
    const { doneOn, skip, ...rest } = t, out: Task[] = [];
    for (let i = 0; i < FAR && (i < 9 || !out.length); i++) { const date = dayKey(addDays(now, i)); if (occurs(t, date)) out.push({ ...rest, id: `${t.id}@${date}`, date, done: !!doneOn?.includes(date) }); }
    return out;
  });
}
/** Sklanja jedan dan iz ponavljanja. */
export const skipDay = (tasks: Task[], id: string, date: string): Task[] => tasks.map(t => (t.id === id ? { ...t, skip: [...new Set([...(t.skip ?? []), date])].sort().slice(-60) } : t));
/** Izmena samo tog dana: dan se sklanja iz ponavljanja, a umesto njega ostaje obična obaveza. */
export function onlyDay(tasks: Task[], id: string, date: string, edited: Task, newId: string): Task[] {
  const { every, rep, doneOn, skip, steps, ...one } = edited;
  return [...skipDay(tasks, id, date), { ...one, ...(steps && { steps: steps.map(s => (s.on === date ? s : { t: s.t })) }), id: newId, done: false }];
}

export const MAX_POSLE = 180;
export const posleLabel = (n: number) => tr`${plural(n, 'dan', 'dana', 'dana')} posle završetka`;
const AGAIN = /(?:^|\s)(?:(?:na\s+)?(?:svak(?:ih|i|a)\s+)?(\d{1,3})\s+dana?\s+(?:posle|nakon|od)\s+zavr[šs]etka|(?:every\s+)?(\d{1,3})\s+days?\s+after\s+(?:completion|finishing|it's\s+done)|(?:alle\s+)?(\d{1,3})\s+tage?\s+nach\s+(?:erledigung|abschluss)|(\d{1,3})\s+nappal\s+(?:a\s+)?(?:befejezés|elvégzés)\s+után)(?=$|[\s,.])/i;
/** „filter za vodu 30 dana posle završetka” */
export function readPosle(s: string): { n: number; rest: string } | null { const m = s.match(AGAIN), n = m ? +(m[1] ?? m[2] ?? m[3] ?? m[4]) : 0; return m && n > 0 && n <= MAX_POSLE ? { n, rest: s.replace(m[0], ' ').trim() } : null; }
/** Sledeći put ima isti naziv oznake na svakom telefonu, da ga usklađivanje ne udvostruči. */
export const nextId = (id: string) => { const m = id.match(/^(.*)_p(\d+)$/); return m ? `${m[1]}_p${+m[2] + 1}` : `${id}_p1`; };
/** Obaveza koja se javlja posle završetka: završena ostaje u urađenom, a nova čeka svoj dan. Skinuta kvačica sklanja tu novu. */
function again(tasks: Task[], t: Task, today: string): Task[] {
  const id = nextId(t.id), old = tasks.find(q => q.id === id); if (t.done) return old && !old.done ? tasks.filter(q => q !== old) : tasks; if (old) return tasks;
  const { rok, skip, doneOn, slozeno, steps, ...rest } = t, [y, m, d] = today.split('-').map(Number);
  return [...tasks, { ...rest, ...(steps && { steps: steps.map(s => ({ t: s.t })) }), id, done: false, date: dayKey(new Date(y, m - 1, d + t.posle!)) }];
}

export function toggleTask(tasks: Task[], row: Task, today: string): Task[] {
  const own = tasks.find(t => t.id === baseId(row.id)); if (own?.posle && !repeating(own)) tasks = again(tasks, own, today);
  return tasks.map(t => {
    if (t.id !== baseId(row.id)) return t;
    if (repeating(t)) return { ...t, doneOn: row.done ? t.doneOn?.filter(d => d !== row.date) : [...(t.doneOn ?? []), row.date] };
    return { ...t, done: !t.done, date: !t.done && t.date < today ? today : t.date };
  });
}

/** Završeno pre današnjeg dana više ne treba. Vraća isti niz ako nema šta da se skloni. */
export function tidy(tasks: Task[], today: string): Task[] {
  const old = (t: Task) => !repeating(t) && t.done && t.date < today, stale = (t: Task) => t.doneOn?.some(d => d < today) || t.skip?.some(d => d < today);
  return tasks.some(t => old(t) || stale(t)) ? tasks.filter(t => !old(t)).map(t => (stale(t) ? { ...t, ...(t.doneOn && { doneOn: t.doneOn.filter(d => d >= today) }), ...(t.skip && { skip: t.skip.filter(d => d >= today) }) } : t)) : tasks;
}

/** Prvi dan od danas na koji ponavljanje pada. Ako je vreme za danas prošlo, počinje od sledećeg. */
export function firstDay(every: number[], time: string | undefined, now: Date): string {
  const late = time !== undefined && time <= `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  for (let i = late ? 1 : 0; i < 9; i++) if (every.includes(addDays(now, i).getDay())) return dayKey(addDays(now, i));
  return dayKey(now);
}
