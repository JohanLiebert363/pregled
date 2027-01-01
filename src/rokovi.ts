// Podsetnici iz alata: „Poslednji put”, auto i garancije. Čista logika.
import { type Car, DUES, dues, type Due } from './auto.ts';
import { addDays, atTime, dayKey } from './brief.ts';
import { dayMonth } from './dates.ts';
import { type Warranties, until } from './garancije.ts';
import { plural, tr } from './i18n.ts';
import { nextDay, type Things } from './poslednji.ts';

export type Dues = { things?: Things; car?: Car; warranties?: Warranties };
type Soon = { at: number; title: string; body: string; url: string };
const AHEAD = 40 * 864e5, before = (day: string, n: number) => atTime(dayKey(addDays(new Date(atTime(day, '12:00')), -n)), '10:00');
export function soon({ things, car, warranties }: Dues, now: Date, on: { poslednji?: boolean; auto?: boolean; garancije?: boolean } = {}): Soon[] {
  const out: Soon[] = [], put = (at: number, title: string, body: string, url: string) => { if (at > now.getTime() && at - now.getTime() < AHEAD) out.push({ at, title, body, url: `pregled://${url}` }); };
  if (on.poslednji !== false) for (const t of things?.list ?? []) if (t.every && t.log.length) { const day = nextDay(t, now); put(atTime(day, '10:00'), t.title, tr`Prošlo je ${plural(Math.round((atTime(day, '12:00') - atTime(t.log.at(-1)!, '12:00')) / 864e5), 'dan', 'dana', 'dana')} od poslednjeg puta.`, 'poslednji'); }
  if (on.auto !== false && car) for (const { k, day } of dues(car, now)) for (const n of [14, 2]) put(before(day, n), tr`Auto: ${tr(DUES[k as Due])}`, tr`Ističe ${dayMonth(day)}, za ${plural(n, 'dan', 'dana', 'dana')}.`, 'auto');
  if (on.garancije !== false) for (const w of warranties?.list ?? []) put(before(until(w), 30), tr`Garancija: ${w.title}`, tr`Ističe ${dayMonth(until(w))}. Ako nešto nije u redu, sad je vreme za servis.`, 'garancije');
  return out;
}
