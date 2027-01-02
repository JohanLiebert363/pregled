// Šta je završeno po danima, za nedeljni izveštaj. Čuva se samo na telefonu.
import { addDays, atTime, dayKey, slotFor, type Task } from './brief.ts';
import type { Slot } from './theme';
import { type Habit } from './navike.ts';

/** `id`, naziv i sat u kom je štiklirano. */
export type Done = { id: string; t: string; h: number };
export type History = Record<string, { d: Done[]; /** Koliko je bilo na spisku. */ p: number }>;
const KEEP = 400, MAX = 60;
const row = (v: unknown): { d: Done[]; p: number } | null => { const r = v as { d?: unknown; p?: unknown } | null; return r && typeof r === 'object' && Array.isArray(r.d) && typeof r.p === 'number' ? { d: r.d.filter(x => x && typeof x.id === 'string' && typeof x.t === 'string' && typeof x.h === 'number'), p: r.p } : null; };

/** Zapiše današnje stanje. Vraća isti objekat kad se ništa nije promenilo. */
export function record(h: History, tasks: Task[], now: Date): History {
  const today = dayKey(now), was = row(h[today]), mine = tasks.filter(t => t.date === today || (t.date < today && !t.done)), known = new Map(was?.d.map(x => [x.id, x])), here = new Set(tasks.map(t => t.id));
  // Završena pa obrisana obaveza i dalje je završena. Ona kojoj je skinuta kvačica nije.
  const d = [...(was?.d ?? []).filter(x => !here.has(x.id)), ...mine.filter(t => t.done).map(t => known.get(t.id) ?? { id: t.id, t: t.title.slice(0, 80), h: now.getHours() })].slice(-MAX), p = d.length + mine.filter(t => !t.done).length;
  if (was ? was.p === p && was.d.length === d.length && d.every(x => known.has(x.id)) : !p) return h;
  const from = dayKey(addDays(now, -KEEP));
  return { ...Object.fromEntries(Object.entries(h).filter(([k]) => k >= from && k !== today)), [today]: { d, p } };
}

export type Week = {
  from: string; to: string; days: { key: string; n: number }[]; done: number; /** Od svega što je bilo na spisku, u procentima. */ rate: number | null; before: number;
  best: string | null; slot: Slot | null; habits: { title: string; n: number; goal: number }[]; /** Još ima dana u nedelji. */ open: boolean;
};
/** Nedelja od ponedeljka. `ago` je 0 za ovu, 1 za prošlu. */
export function weekOf(h: History, habits: Habit[], now: Date, ago = 0): Week {
  const start = (a: number) => addDays(now, -((now.getDay() + 6) % 7) - a * 7), keys = (a: number) => Array.from({ length: 7 }, (_, i) => dayKey(addDays(start(a), i)));
  const list = keys(ago), today = dayKey(now), days = list.map(key => ({ key, n: row(h[key])?.d.length ?? 0 })), done = days.reduce((s, d) => s + d.n, 0), planned = list.reduce((s, k) => s + (k < today || ago ? row(h[k])?.p ?? 0 : row(h[k])?.d.length ?? 0), 0);
  // Ova nedelja se poredi sa istim brojem dana prošle, inače bi u utorak uvek bila gora.
  const cut = ago ? 7 : (now.getDay() + 6) % 7 + 1, before = keys(ago + 1).slice(0, cut).reduce((s, k) => s + (row(h[k])?.d.length ?? 0), 0);
  const top = days.reduce((a, b) => (b.n > a.n ? b : a), days[0]), by = new Map<Slot, number>();
  for (const k of list) for (const x of row(h[k])?.d ?? []) { const s = slotFor(new Date(atTime(k, `${String(x.h).padStart(2, '0')}:00`))); by.set(s, (by.get(s) ?? 0) + 1); }
  const slot = [...by].sort((a, b) => b[1] - a[1])[0];
  return { from: list[0], to: list[6], days, done, rate: planned >= 3 ? Math.round((done / planned) * 100) : null, before, best: top.n > 1 ? top.key : null, slot: slot && done >= 5 && slot[1] / done >= 0.4 ? slot[0] : null, open: !ago && today < list[6],
    habits: habits.map(q => ({ title: q.title, n: q.days.filter(d => d >= list[0] && d <= list[6]).length, goal: q.goal ?? 7 })) };
}
/** Nedeljom uveče i ponedeljkom izveštaj se sam ponudi na pregledu. Vraća koju nedelju da pokaže. */
export const reportDue = (now: Date): 0 | 1 | null => (now.getDay() === 0 && now.getHours() >= 17 ? 0 : now.getDay() === 1 ? 1 : null);
