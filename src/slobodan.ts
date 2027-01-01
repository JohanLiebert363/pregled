// „Kad mogu”: slobodni termini iz kalendara i obaveza, kao poruka za dogovor. Čista logika, ništa se ne šalje samo.
import { addDays, atTime, type CalEvent, dayKey, dayName, hhmm, type Task } from './brief.ts';
import { dayMonth } from './dates.ts';
import { low, tr } from './i18n.ts';
import { gaps } from './slozi.ts';

export type Free = { from: string; to: string; len: number; days: 3 | 7 | 14; /** Bez subote i nedelje. */ work: boolean };
export const SLOBODAN = 'slobodan', NO_FREE: Free = { from: '09:00', to: '18:00', len: 60, days: 7, work: true };
export const FROMS = ['08:00', '09:00', '12:00', '17:00'], TOS = ['14:00', '16:00', '18:00', '21:00'], LENS = [30, 60, 90, 120];
export type Slot = { day: string; from: number; to: number };
const Q = 15 * 6e4, up = (t: number) => Math.ceil(t / Q) * Q, down = (t: number) => Math.floor(t / Q) * Q;
/** Slobodno po danima. Ceo dan iz kalendara (rođendan, praznik) ne zauzima sate. Za danas počinje za pola sata. */
export function freeSlots(events: CalEvent[], tasks: Task[], f: Free, now: Date): Slot[] {
  const out: Slot[] = [];
  for (let i = 0, n = 0; n < f.days && i < 30; i++) {
    const d = addDays(now, i), day = dayKey(d); if (f.work && d.getDay() % 6 === 0) continue; n++;
    const from = Math.max(atTime(day, f.from), i ? 0 : up(now.getTime() + 30 * 6e4)), to = atTime(day, f.to); if (to - from < f.len * 6e4) continue;
    for (const g of gaps(events, tasks, new Set(), from, to)) { const a = up(g.from), b = down(g.to); if (b - a >= f.len * 6e4) out.push({ day, from: a, to: b }); }
  }
  return out;
}
export const slotKey = (s: Slot) => `${s.day} ${hhmm(s.from)}`;
export const slotText = (s: Slot) => `${hhmm(s.from)}–${hhmm(s.to)}`;
export function message(slots: Slot[], f: Free): string {
  const by = new Map<string, Slot[]>(); for (const s of slots) by.set(s.day, [...(by.get(s.day) ?? []), s]);
  return [tr('Mogu u ovim terminima:'), ...[...by].map(([d, l]) => `• ${low(dayName(d))}, ${dayMonth(d)}: ${l.map(slotText).join(', ')}`), tr`Treba nam oko ${f.len} min. Šta ti odgovara?`].join('\n');
}
