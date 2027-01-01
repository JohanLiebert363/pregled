// Fokus: odbrojavanje za jednu obavezu. Kraj se pamti kao vreme, pa radi i kad je aplikacija zatvorena. Ostaje na telefonu.
import { addDays, dayKey } from './brief.ts';
import { plural, tr } from './i18n.ts';

export type Running = { end: number; min: number; title: string; /** Obaveza i dan, da se posle štiklira. */ task?: { id: string; date: string }; pause?: boolean };
export type Focus = { now: Running | null; /** Minuti po danima. */ days: Record<string, number>; last: { title: string; min: number; task?: Running['task'] } | null };
export const FOCUS = 'fokus', NONE: Focus = { now: null, days: {}, last: null };
/** Plan Free ima 25 minuta, a Pro bira. */
export const FREE_MIN = 25, LONG = [15, 25, 45, 60, 90], PAUSES = [5, 15];
const KEEP = 400, LEAST = 5;

const count = (f: Focus, key: string, min: number): Record<string, number> => { const from = dayKey(addDays(new Date(`${key}T12:00:00`), -KEEP)); return { ...Object.fromEntries(Object.entries(f.days).filter(([k]) => k >= from)), [key]: Math.min(1440, (f.days[key] ?? 0) + min) }; };
export const begin = (f: Focus, r: Omit<Running, 'end'>, now: number): Focus => ({ ...f, last: null, now: { ...r, end: now + r.min * 60e3 } });
/** Vreme je isteklo: minuti se upišu danu u kom je počelo da važi. Vraća isti objekat dok još traje. */
export function settle(f: Focus, now: number): Focus {
  const r = f.now; if (!r || now < r.end) return f;
  return r.pause ? { ...f, now: null, last: null } : { days: count(f, dayKey(new Date(r.end)), r.min), now: null, last: { title: r.title, min: r.min, task: r.task } };
}
/** Prekid. Ono što je odrađeno važi, ako je bar pet minuta. */
export function stop(f: Focus, now: number): Focus {
  const r = f.now; if (!r) return f; if (now >= r.end) return settle(f, now);
  const min = Math.floor((now - (r.end - r.min * 60e3)) / 60e3);
  return { ...f, now: null, last: null, days: !r.pause && min >= LEAST ? count(f, dayKey(new Date(now)), min) : f.days };
}
export const leftIn = (r: Running, now: number) => Math.max(0, Math.ceil((r.end - now) / 1000));
export const mmss = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
/** "1 h 20 min". */
export const hours = (min: number): string => { const h = Math.floor(min / 60), m = min % 60; return [h && `${h} h`, (m || !h) && `${m} min`].filter(Boolean).join(' '); };
/** Nedelja od ponedeljka. */
export function weekFocus(f: Focus, now: Date, ago = 0): { days: { key: string; n: number }[]; sum: number } {
  const days = Array.from({ length: 7 }, (_, i) => { const key = dayKey(addDays(now, i - ((now.getDay() + 6) % 7) - ago * 7)); return { key, n: f.days[key] ?? 0 }; }); return { days, sum: days.reduce((a, d) => a + d.n, 0) };
}
export const todayFocus = (f: Focus, now: Date) => f.days[dayKey(now)] ?? 0;
export const minutesLeft = (r: Running, now: number) => { const n = Math.ceil(leftIn(r, now) / 60); return tr`Još ${plural(n, 'minut', 'minuta', 'minuta')}`; };
