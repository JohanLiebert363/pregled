// Statistika jedne navike: najduži niz, koliko se drži i poslednjih 26 nedelja u kvadratićima. Računa se iz kvačica na telefonu.
import { addDays, dayKey } from './brief.ts';
import { dueOn, type Habit } from './navike.ts';

export const WEEKS = 26;
export type Stats = { total: number; /** Najviše dana zaredom. */ best: number; /** Koliko je urađeno od cilja za poslednjih 30 dana, najviše 100. Bez kvačica nema procenta. */ rate: number | null; /** Dan u nedelji sa najviše kvačica, 0 je nedelja. */ top: number | null; /** Nedelje od ponedeljka, najstarija prva. `null` su dani koji tek dolaze. */ weeks: ({ key: string; on: boolean } | null)[][] };
export function statsOf(h: Habit, now: Date): Stats {
  const today = dayKey(now), off = (a: string, b: string) => { for (let i = 1; i < 8; i++) { const k = dayKey(addDays(noon(a), i)); if (k === b) return true; if (dueOn(h, k)) return false; } return false; }, days = [...new Set(h.days)].filter(d => d <= today).sort(), had = new Set(days), noon = (k: string) => new Date(`${k}T12:00:00`);
  let best = 0, run = 0, prev = '';
  for (const d of days) { run = prev && off(prev, d) ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  // Nova navika se ne poredi sa danima kad je još nije bilo, a današnji dan bez kvačice još nije propušten.
  const age = days.length ? Math.round((noon(today).getTime() - noon(days[0]).getTime()) / 864e5) + 1 : 0, span = Math.min(30, age), open = had.has(today) ? 0 : 1, last = Array.from({ length: span }, (_, i) => dayKey(addDays(now, -i))).filter(k => had.has(k)).length;
  const due = Math.max(1, h.on?.length ? Array.from({ length: span }, (_, i) => dayKey(addDays(now, -i))).slice(open).filter(k => dueOn(h, k)).length : ((span - open) * (h.goal ?? 7)) / 7), by = Array<number>(7).fill(0); for (const d of days) by[noon(d).getDay()]++;
  const most = Math.max(...by), monday = addDays(now, -((now.getDay() + 6) % 7) - (WEEKS - 1) * 7);
  return { total: days.length, best, rate: days.length ? Math.min(100, Math.round((last / due) * 100)) : null, top: days.length >= 7 && by.filter(n => n === most).length === 1 ? by.indexOf(most) : null,
    weeks: Array.from({ length: WEEKS }, (_, w) => Array.from({ length: 7 }, (_, d) => { const key = dayKey(addDays(monday, w * 7 + d)); return key > today ? null : { key, on: had.has(key) }; })) };
}
