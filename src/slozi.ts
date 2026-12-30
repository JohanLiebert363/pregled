// „Složi mi dan": obaveze bez vremena stanu u slobodno vreme između onoga što je već zakazano. Radi u telefonu, bez AI-ja i bez interneta.
import { addDays, atTime, type CalEvent, dayKey, hhmm, type Task } from './brief.ts';
import { repeating } from './repeat.ts';

export const LENGTHS = [15, 30, 45, 60, 90, 120, 180];
/** Koliko puta plan Free sme da proba. */
export const TRIES = 3;
export type Saved = { used: number; from: string; to: string };
export const FIRST: Saved = { used: 0, from: '08:00', to: '21:00' };
const MIN = 60e3, GRID = 15 * MIN, BREAK = 10 * MIN;
const GUESS: [RegExp, number][] = [
  [/pozov|poziv|zovi|javi|mejl|mail|poruk|plati|račun|racun|call|phone|message|reply|\bpay|book|anruf|zahl|hív|fizet|üzen/i, 15],
  [/kup|prodavnic|namirnic|šoping|soping|\bbuy|shop|grocer|einkauf|bevásár|vásár/i, 45],
  [/trening|teretan|trčanj|trcanj|uči|uci\b|učenj|ucenj|sprem|čišćenj|ciscenj|očisti|ocisti|gym|workout|\brun\b|study|learn|clean|lernen|putzen|sport|tanul|edz|takarít/i, 60],
  [/projek|project|izveštaj|izvestaj|report|prezentacij|presentation|bericht|jelentés/i, 90],
];
/** Dok korisnik ne kaže drugačije, trajanje se pogađa po nazivu. */
export const lengthOf = (t: Pick<Task, 'title' | 'len'>): number => t.len ?? GUESS.find(([re]) => re.test(t.title))?.[1] ?? 30;

/** Šta može da se pomera: bez vremena, ranije složeno, ili zakazano za danas a prošlo. Ponavljane imaju svoj raspored. */
export function movable(tasks: Task[], key: string, now: Date): Task[] {
  const today = dayKey(now), late = (t: Task) => t.date === today && !!t.time && atTime(today, t.time) + lengthOf(t) * MIN <= now.getTime();
  const fits = (t: Task) => !t.done && !repeating(t) && !t.id.includes('@') && (t.date < today || (t.date <= key && t.date >= today && (!t.time || !!t.slozeno || late(t))));
  return tasks.filter(fits).sort((a, b) => a.date.localeCompare(b.date)); // ono što kasni ide prvo
}
type Span = { from: number; to: number };
/** Slobodno vreme između zakazanog. Obaveze iz `free` se ne računaju, jer se baš one raspoređuju. */
export function gaps(events: CalEvent[], tasks: Task[], free: Set<string>, from: number, to: number): Span[] {
  const key = dayKey(new Date(from));
  const busy = [...events.filter(e => !e.allDay).map(e => ({ from: e.start, to: Math.max(e.end, e.start + 15 * MIN) })),
    ...tasks.filter(t => !t.done && t.time && t.date === key && !free.has(t.id)).map(t => { const at = atTime(key, t.time!); return { from: at, to: at + lengthOf(t) * MIN }; })]
    .filter(b => b.from < to && b.to > from).sort((a, b) => a.from - b.from);
  const out: Span[] = []; let at = from;
  for (const b of busy) { if (b.from - BREAK > at) out.push({ from: at, to: b.from - BREAK }); at = Math.max(at, b.to + BREAK); }
  if (to > at) out.push({ from: at, to });
  return out;
}
export type Placed = { id: string; at: number; len: number };
/** Svaka obaveza ide u prvo slobodno mesto gde cela staje, sa kratkim predahom posle. */
export function arrange(list: { id: string; len: number }[], free: Span[]): { placed: Placed[]; left: string[] } {
  const open = free.map(g => ({ ...g })), placed: Placed[] = [], left: string[] = [];
  for (const { id, len } of list) {
    const up = (g: Span) => Math.ceil(g.from / GRID) * GRID, i = open.findIndex(g => up(g) + len * MIN <= g.to);
    if (i < 0) { left.push(id); continue; }
    const at = up(open[i]), end = at + len * MIN + BREAK, before = { from: open[i].from, to: at - BREAK };
    placed.push({ id, at, len });
    open.splice(i, 1, ...(before.to - before.from >= 15 * MIN ? [before] : []), ...(open[i].to > end ? [{ from: end, to: open[i].to }] : []));
  }
  return { placed: placed.sort((a, b) => a.at - b.at), left };
}
/** Okvir dana. Danas počinje za pet minuta, a ne jutros. */
export function frame(key: string, now: Date, from: string, to: string): Span {
  const start = atTime(key, from); return { from: key === dayKey(now) ? Math.max(start, now.getTime() + 5 * MIN) : start, to: atTime(key, to) };
}
/** Upisuje složen raspored. Vremena su od sada obična, pa rade i podsetnici i widgeti. */
export function apply(tasks: Task[], placed: Placed[]): Task[] {
  const by = new Map(placed.map(p => [p.id, p]));
  return tasks.map(t => { const p = by.get(t.id); return p ? { ...t, date: dayKey(new Date(p.at)), time: hhmm(p.at), len: p.len, slozeno: true } : t; });
}
/** Da li na pregledu ponuditi slaganje: bar dve obaveze za danas bez vremena, i još ima dana. */
export const worth = (tasks: Task[], now: Date): number => { const n = now.getHours() < 20 ? movable(tasks, dayKey(now), now).filter(t => !t.slozeno).length : 0; return n > 1 ? n : 0; };
export const tomorrow = (now: Date) => dayKey(addDays(now, 1));
