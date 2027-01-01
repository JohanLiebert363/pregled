// Raspored dana kao traka sa satima: gde šta stoji, šta se preklapa i šta biva kad se dan pomeri. Čista logika, minuti se broje od ponoći.
import { addDays, atTime, type CalEvent, dayKey, pad, type Task } from './brief.ts';
import { baseId, onlyDay, repeating } from './repeat.ts';
import { lengthOf } from './slozi.ts';

export const GRID = 15, DAY = 1440;
export type Block = { id: string; title: string; from: number; to: number; /** Bez ovoga je iz kalendara telefona i ne pomera se. */ task?: Task };
export const clockOf = (min: number) => `${pad(Math.floor(min / 60) % 24)}:${pad(min % 60)}`;
const minOf = (time: string) => +time.slice(0, 2) * 60 + +time.slice(3, 5);

/** Sve što tog dana ima vreme. `tasks` su već razvijena ponavljanja. */
export function blocksOf(events: CalEvent[], tasks: Task[], key: string): Block[] {
  const start = atTime(key, '00:00'), end = atTime(dayKey(addDays(new Date(start), 1)), '00:00'), at = (ms: number) => { const d = new Date(ms); return ms <= start ? 0 : ms >= end ? DAY : d.getHours() * 60 + d.getMinutes(); };
  return [
    ...events.filter(e => !e.allDay && e.start < end && e.end > start).map((e): Block => ({ id: `e${e.id}`, title: e.title, from: at(e.start), to: Math.max(at(e.start) + GRID, at(e.end)) })),
    ...tasks.filter(t => t.date === key && t.time).map((t): Block => ({ id: `t${t.id}`, title: t.title, from: minOf(t.time!), to: Math.min(DAY, minOf(t.time!) + lengthOf(t)), task: t })),
  ].sort((a, b) => a.from - b.from || b.to - a.to);
}
export type Clash = { id: string; title: string; min: number };
/** Sa čim se preklapa i koliko minuta. Završeno više ne smeta. */
export const clashes = (b: Pick<Block, 'id' | 'from' | 'to'>, all: Block[]): Clash[] => all.filter(q => q.id !== b.id && !q.task?.done).map(q => ({ id: q.id, title: q.title, min: Math.min(b.to, q.to) - Math.max(b.from, q.from) })).filter(c => c.min > 0);
/** Svaki par jednom, redom kojim počinju. */
export const pairs = (all: Block[]): { a: Block; b: Block; min: number }[] => { const open = all.filter(b => !b.task?.done); return open.flatMap((a, i) => clashes(a, open.slice(i + 1)).map(c => ({ a, b: open.find(q => q.id === c.id)!, min: c.min }))); };

/** Ono što se preklapa stoji jedno pored drugog: kolona i od koliko. */
export function lanes(all: Block[]): Map<string, { at: number; of: number }> {
  const out = new Map<string, { at: number; of: number }>(); let group: Block[] = [], ends: number[] = [], until = -1;
  const close = () => { for (const b of group) out.get(b.id)!.of = ends.length; group = []; ends = []; };
  for (const b of all) {
    if (b.from >= until) close();
    const free = ends.findIndex(e => e <= b.from), at = free < 0 ? ends.length : free; ends[at] = b.to; out.set(b.id, { at, of: 1 }); group.push(b); until = Math.max(until, b.to);
  }
  close(); return out;
}
/** Najbliže mesto u mreži od 15 minuta, a da cela stavka ostane u danu. */
export const snap = (from: number, len: number) => Math.max(0, Math.min(DAY - Math.max(GRID, Math.ceil(len / GRID) * GRID), Math.round(from / GRID) * GRID));
/** Prvo slobodno mesto od `from` u kome nema preklapanja, ili null ako ga tog dana nema. */
export function freeFrom(len: number, from: number, all: Block[], skip?: string): number | null {
  const busy = all.filter(b => b.id !== skip && !b.task?.done); let at = Math.ceil(from / GRID) * GRID;
  for (;;) { const hit = busy.find(b => b.from < at + len && b.to > at); if (!hit) return at + len <= DAY ? at : null; at = Math.ceil(hit.to / GRID) * GRID; }
}
/** Pomera obavezu. Kod ponavljanja samo taj dan, pa ostali ostaju gde su bili. */
export function moveTask(tasks: Task[], row: Task, date: string, from: number, newId: string): Task[] {
  const id = baseId(row.id), time = clockOf(from), mine = tasks.find(t => t.id === id); if (!mine) return tasks;
  const { slozeno, ...clean } = mine;
  return repeating(mine) ? onlyDay(tasks, id, row.date, { ...clean, date, time }, newId) : tasks.map(t => (t.id === id ? { ...clean, date, time } : t));
}
export type Shift = { task: Task; from: number; was: number };
const LAST = 23 * 60;
/** „Zaspao sam": nezavršene obaveze od jutros kreću od sada, istim redom, oko onoga što je u kalendaru. Šta ne stane do 23h ostaje za sutra. */
export function late(events: CalEvent[], tasks: Task[], now: Date, pause = 10): { moved: Shift[]; left: Task[] } {
  const key = dayKey(now), all = blocksOf(events, tasks, key), fixed = all.filter(b => !b.task), mine = all.filter(b => b.task && !b.task.done), moved: Shift[] = [], left: Task[] = [];
  let at = Math.ceil((now.getHours() * 60 + now.getMinutes() + pause) / GRID) * GRID;
  for (const b of mine) {
    const len = b.to - b.from, from = freeFrom(len, Math.max(at, b.from), fixed);
    if (from === null || from + len > Math.max(LAST, b.to)) { left.push(b.task!); continue; }
    if (from !== b.from) moved.push({ task: b.task!, from, was: b.from });
    at = from + len;
  }
  return { moved, left };
}
/** Ima li jutros nečega što je već trebalo da počne. */
export const behind = (tasks: Task[], now: Date) => tasks.some(t => !t.done && t.date === dayKey(now) && !!t.time && minOf(t.time) + GRID <= now.getHours() * 60 + now.getMinutes());
export function shiftAll(tasks: Task[], plan: { moved: Shift[]; left: Task[] }, now: Date, id: string): Task[] {
  const today = dayKey(now), next = dayKey(addDays(now, 1)), one = plan.moved.reduce((l, m, i) => moveTask(l, m.task, today, m.from, `${id}-p${i}`), tasks);
  // Ponavljanje ima svoj sutrašnji dan, pa se današnji ne prenosi.
  return plan.left.filter(t => !repeating(t)).reduce((l, t) => moveTask(l, t, next, minOf(t.time!), id), one);
}
/** Poništavanje: vraća samo ono što je izmena dirala, a ono što je korisnik u međuvremenu uradio ostaje. */
export function undo(now: Task[], before: Task[], after: Task[]): Task[] {
  const old = new Map(before.map(t => [t.id, t])), made = new Map(after.map(t => [t.id, t]));
  return now.filter(t => old.has(t.id) || !made.has(t.id)).map(t => { const a = made.get(t.id), b = old.get(t.id); return a && b && a !== b && t === a ? b : t; });
}
