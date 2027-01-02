// Podsetnici iz alata: „Poslednji put”, auto i garancije. Čista logika.
import { type Car, DUES, dues, type Due } from './auto.ts';
import { addDays, atTime, dayKey } from './brief.ts';
import { dayMonth, type Special } from './dates.ts';
import { dueDay, type Plants } from './biljke.ts';
import { type Gifts, toBuy } from './pokloni.ts';
import type { Trips } from './putovanja.ts';
import { CARE, type Pets, upcoming } from './ljubimci.ts';
import { type Papers, WARN } from './dokumenta.ts';
import { type Warranties, until } from './garancije.ts';
import type { Later } from './dugmad.ts';
import { byTurn, callDay, type Circle } from './krug.ts';
import { type Lents, outNow } from './pozajmljeno.ts';
import { plural, tr } from './i18n.ts';
import { doneOn, dueOn, type Habit, progress, thisWeek } from './navike.ts';
import { type Grades, toExam } from './ocene.ts';
import { endings, type Pantry } from './ostava.ts';
import type { Letters } from './pismo.ts';
import { nextDay, type Things } from './poslednji.ts';
import { type Routines, total } from './rutine.ts';

export type Dues = { things?: Things; car?: Car; warranties?: Warranties; pantry?: Pantry; grades?: Grades; letters?: Letters; habits?: Habit[]; routines?: Routines; gifts?: Gifts; dates?: Special[]; travels?: Trips; papers?: Papers; pets?: Pets; plants?: Plants; lents?: Lents; circle?: Circle; /** Dani koji su već upisani u dnevnik. */ diary?: string[]; /** Podsećanja odložena dugmetom na obaveštenju. */ later?: Later };
type Soon = { at: number; title: string; body: string; url: string };
const AHEAD = 40 * 864e5, before = (day: string, n: number) => atTime(dayKey(addDays(new Date(atTime(day, '12:00')), -n)), '10:00');
export function soon({ things, car, warranties, pantry, grades, letters, habits, routines, gifts, dates, travels, papers, pets, plants, lents, circle, diary }: Dues, now: Date, on: { poslednji?: boolean; auto?: boolean; garancije?: boolean; ostava?: boolean; ocene?: boolean; pismo?: boolean; navike?: boolean; rutine?: boolean; putovanja?: boolean; pokloni?: boolean; dokumenta?: boolean; ljubimci?: boolean; biljke?: boolean; krug?: boolean; pozajmljeno?: boolean; /** Vreme večernjeg pitanja. */ dnevnik?: string } = {}): Soon[] {
  const out: Soon[] = [], put = (at: number, title: string, body: string, url: string) => { if (at > now.getTime() && at - now.getTime() < AHEAD) out.push({ at, title, body, url: `pregled://${url}` }); };
  if (on.poslednji !== false) for (const t of things?.list ?? []) if (t.every && t.log.length) { const day = nextDay(t, now); put(atTime(day, '10:00'), t.title, tr`Prošlo je ${plural(Math.round((atTime(day, '12:00') - atTime(t.log.at(-1)!, '12:00')) / 864e5), 'dan', 'dana', 'dana')} od poslednjeg puta.`, 'poslednji'); }
  if (on.auto !== false && car) for (const { k, day } of dues(car, now)) for (const n of [14, 2]) put(before(day, n), tr`Auto: ${tr(DUES[k as Due])}`, tr`Ističe ${dayMonth(day)}, za ${plural(n, 'dan', 'dana', 'dana')}.`, 'auto');
  if (on.garancije !== false) for (const w of warranties?.list ?? []) put(before(until(w), 30), tr`Garancija: ${w.title}`, tr`Ističe ${dayMonth(until(w))}. Ako nešto nije u redu, sad je vreme za servis.`, 'garancije');
  if (on.dokumenta !== false) for (const p of papers?.list ?? []) for (const n of WARN) put(before(p.until, n), p.title, tr`Ističe ${dayMonth(p.until)}, za ${plural(n, 'dan', 'dana', 'dana')}.`, 'dokumenta');
  if (on.ljubimci !== false && pets) for (const q of upcoming(pets, now)) for (const n of [3, 0]) put(before(q.day, n), `${q.p.name}: ${tr(CARE[q.k][0])}`, n ? tr`Na redu je ${dayMonth(q.day)}, za ${plural(n, 'dan', 'dana', 'dana')}.` : tr('Danas je na redu.'), 'ljubimci');
  // Jedan podsetnik po danu za sve biljke. Ona koja kasni javlja se narednog jutra.
  if (on.biljke !== false && plants?.list.length) { const by = new Map<string, string[]>(), t = dayKey(now), next = now.getTime() < atTime(t, '09:00') ? t : dayKey(addDays(now, 1)); for (const p of plants.list) { const d = dueDay(p, now), k = d < next ? next : d; by.set(k, [...(by.get(k) ?? []), p.name]); } for (const [k, l] of by) put(atTime(k, '09:00'), tr('Vreme je za zalivanje'), `${l.slice(0, 5).join(', ')}.`, 'biljke'); }
  if (on.pozajmljeno !== false && lents) for (const l of outNow(lents, now)) if (l.back) for (const n of [1, 0]) put(before(l.back, n), l.mine ? tr`Vrati: ${l.what}` : tr`Vraća se: ${l.what}`, `${n ? tr('Dogovor je do sutra') : tr('Dogovor je do danas')}${l.who ? `, ${l.who}` : ''}.`, 'pozajmljeno');
  // Jedno podsećanje, bez imena, jer se vidi i na zaključanom ekranu.
  if (on.krug !== false && circle?.list.length) { const t = dayKey(now), next = now.getTime() < atTime(t, '18:00') ? t : dayKey(addDays(now, 1)), first = byTurn(circle, now)[0].f, d = callDay(first); put(atTime(d < next ? next : d, '18:00'), tr('Javi se nekom svom'), tr('Dugo se niste čuli. Dodirni da vidiš ko te čeka.'), 'krug'); }
  if (on.ostava !== false && pantry) for (const [day, names] of endings(pantry)) put(before(day, 2), tr('Potroši uskoro'), tr`${names.slice(0, 4).join(', ')}: rok je ${dayMonth(day)}.`, 'ostava');
  if (on.ocene !== false) for (const s of grades?.list ?? []) if (s.exam && (toExam(s, now) ?? -1) >= 0) for (const n of [7, 1]) put(before(s.exam, n), tr`Ispit: ${s.title}`, n === 1 ? tr('Sutra je. Ponovi najvažnije i naspavaj se.') : tr`Za ${plural(n, 'dan', 'dana', 'dana')}, ${dayMonth(s.exam)}.`, 'ocene');
  const week = Array.from({ length: 7 }, (_, i) => addDays(now, i));
  // Navika sa ciljem ćuti kad je cilj za tu nedelju ispunjen.
  if (on.navike !== false) for (const h of habits ?? []) if (h.at) for (const d of week) { const k = dayKey(d); if (!doneOn(h, k) && dueOn(h, k) && !(h.goal && h.goal < 7 && thisWeek(h, d) >= h.goal)) put(atTime(k, h.at), h.title, h.note?.trim() || (k === dayKey(now) ? progress(h, now) : tr('Vreme je za naviku.')), 'navike'); }
  if (on.dnevnik) for (const d of week) { const k = dayKey(d); if (!diary?.includes(k)) put(atTime(k, on.dnevnik), tr('Kakav je bio dan?'), tr('Jedan dodir je dosta. Dnevnik ostaje na telefonu.'), 'dnevnik'); }
  if (on.rutine !== false) for (const r of routines?.list ?? []) if (r.at) for (const d of week) { const k = dayKey(d); if (!routines!.days[r.id]?.includes(k)) put(atTime(k, r.at), r.name, tr`${plural(r.steps.length, 'korak', 'koraka', 'koraka')}, ${total(r)} min. Dodirni i kreni.`, 'rutine'); }
  if (on.pokloni !== false && gifts) for (const p of toBuy(gifts, dates ?? [], now, 40)) put(before(p.next!.key, 10), tr`Poklon: ${p.who}`, tr`${p.next!.title} je za ${plural(10, 'dan', 'dana', 'dana')}. Ideja: ${p.list.find(g => !g.got)!.what}.`, 'pokloni');
  if (on.putovanja !== false) for (const t of travels?.list ?? []) put(atTime(dayKey(addDays(new Date(atTime(t.from, '12:00')), -1)), '18:00'), tr`Sutra: ${t.title}`, tr('Proveri kofer, dokumenta i rezervacije.'), 'putovanja');
  // Tekst pisma se nikad ne vidi na zaključanom ekranu.
  if (on.pismo !== false) for (const l of letters?.list ?? []) if (!l.read) put(atTime(l.open, '10:00'), tr('Stiglo ti je pismo'), tr`Pisano ${dayMonth(l.from)} ${l.from.slice(0, 4)}.`, 'pismo');
  return out;
}
