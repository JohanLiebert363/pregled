// „Ko mi duguje?”, „do kada važi garancija za frižider?”: odgovori iz alata, na telefonu i bez AI-ja.
import { plain } from './assistant.ts';
import { type Car, DUES, type Due, dues } from './auto.ts';
import { dayKey } from './brief.ts';
import { dayMonth, inDays, type Special } from './dates.ts';
import { type Debts, people as owing } from './dugovi.ts';
import { daysLeft, until, type Warranties } from './garancije.ts';
import { shelf, type Titles } from './gledam.ts';
import { plural, tr } from './i18n.ts';
import { mealsFor, type Menu } from './meni.ts';
import { meanOf, ofKind, type Readings, show } from './merenja.ts';
import { average, type Grades, overall, say, toExam } from './ocene.ts';
import { byDate, type Pantry } from './ostava.ts';
import { type Gifts, people } from './pokloni.ts';
import { since, type Things } from './poslednji.ts';
import { look, NO_SUBS } from './pretplate.ts';
import { sorted, stopsOn, type Trips, whenOf } from './putovanja.ts';
import { type Bill, money } from './racuni.ts';

export type Tools = { warranties: Warranties; car: Car; gifts: Gifts; dates: Special[]; travels: Trips; pantry: Pantry; readings: Readings; grades: Grades; debts: Debts; things: Things; bills: Bill[]; titles: Titles; menu: Menu };
const ASKS = /\?\s*$|^(?:ko|kome|koj[aei]|kolik[oi]|kakav|kako|sta|kada?|do kada?|gde|ima|imam li|ideje|daj|reci|who|how|what|when|where|do i|until|which|wer|wem|wie|was|wann|wo|bis|habe ich|welche[rs]?|ki|kinek|mi|mit|mikor|mennyi|mekkora|hol|meddig|van)\b/;
const words = (t: string) => plain(t).split(/[^a-z0-9]+/).filter(w => w.length > 2);
/** Koliko se reči naziva čuje u pitanju, i kad je padež drugačiji: „Ani” je „Ana”, a „frižideru” je „frižider”. */
export const heard = (q: string, name: string) => { const said = words(q); return words(name).filter(w => { const stem = w.replace(/[aeiou]$/, ''); return said.some(s => s.startsWith(stem) && Math.abs(s.length - w.length) <= 2); }).length; };
const best = <T>(q: string, l: T[], name: (t: T) => string): T | undefined => l.map(t => ({ t, n: heard(q, name(t)) })).filter(x => x.n).sort((a, b) => b.n - a.n)[0]?.t;
const CAR: [Due, RegExp][] = [['registracija', /registr|zulassung|forgalmi/], ['osiguranje', /osigur|insurance|versicherung|biztosit/], ['tehnicki', /tehnick|inspection|hauptuntersuchung|tuv|muszaki/], ['gume', /\bgum[aei]|tires?\b|tyres?\b|reifen|gumi/], ['vinjeta', /vinjet|vignett|matrica/]];

/** null znači da pitanje nije za alate, ili da u njima nema ničega, pa odgovara neko drugi. */
export function toolAnswer(text: string, v: Tools, now: Date): string | null {
  const q = plain(text).trim(), today = dayKey(now); if (!ASKS.test(q)) return null;
  if (/garanc|warrant|garantie/.test(q)) {
    const l = v.warranties.list, w = best(q.replace(/garanc\w*/, ''), l, x => x.title) ?? (l.length === 1 ? l[0] : undefined); if (!w) return null;
    return `${daysLeft(w, now) < 0 ? tr`${w.title}: garancija je istekla ${dayMonth(until(w))} ${until(w).slice(0, 4)}.` : tr`${w.title}: garancija važi do ${dayMonth(until(w))} ${until(w).slice(0, 4)}.`}${w.note ? ` ${tr`Račun: ${w.note}.`}` : ''}`;
  }
  const due = CAR.find(([, rx]) => rx.test(q)), ends = due && /istic|kad|traje|vazi|expire|when|until|wann|ablauf|lauft|lejar|mikor|meddig/.test(q) ? dues(v.car, now).find(d => d.k === due[0]) : undefined;
  if (ends) { const name = tr(DUES[ends.k as Due]), on = dayMonth(ends.day); return ends.left < 0 ? tr`${name}: rok je prošao, ${on}.` : tr`${name}: ${on}, ${inDays(ends.left)}.`; }
  if (/poklon|gift|geschenk|ajandek|kupim|buy for|(?:what|was) .*(?:get|kaufe|schenke)/.test(q)) {
    const all = people(v.gifts, v.dates, now), p = best(q, all, x => x.who) ?? (/poklon|gift|geschenk|ajandek/.test(q) ? all.find(x => x.next && x.next.days <= 60) : undefined), ideas = p?.list.filter(g => g.got !== 'dat') ?? [];
    if (p && ideas.length) return `${p.who}: ${ideas.map(g => `${g.what}${g.got ? ` (${tr('Kupljen').toLowerCase()})` : ''}`).join(', ')}.${p.next ? ` ${p.next.title}, ${inDays(p.next.days)}.` : ''}`;
  }
  const trips = sorted(v.travels, now).filter(t => t.to >= today), trip = /putovanj|na put\b|do puta\b|putujem|\btrips?\b|travel|reise|utazas|utazom/.test(q) ? best(q, trips, t => t.title) ?? trips[0] : /kad|koliko|when|how|wann|wie|mikor|hany/.test(q) ? best(q, trips, t => t.title) : undefined;
  if (trip) { const w = whenOf(trip, now), plan = w.kind === 'sad' ? stopsOn(trip, today) : []; return w.kind === 'pre' ? tr`${trip.title}: polazak ${inDays(w.n)}, ${dayMonth(trip.from)}.` : `${trip.title}: ${w.kind === 'sad' ? tr`dan ${w.n} od ${w.of}` : ''}. ${plan.length ? plan.map(p => (p.time ? `${p.time} ${p.t}` : p.t)).join(', ') : tr('Za ovaj dan još nema plana.').replace(/\.$/, '')}.`; }
  if (/prosek|average|schnitt|atlag/.test(q) && !/potros|trosk|plat|spen|ausgab|kolt/.test(q)) {
    const s = best(q, v.grades.list, x => x.title), n = s ? average(s.marks) : overall(v.grades); if (n !== null) return s ? tr`${s.title}: prosek ${say(n)}.` : tr`Ukupan prosek je ${say(n)}.`;
  }
  if (/ispit|kontroln|exam|\btest\b|prufung|klausur|vizsga/.test(q)) { const l = v.grades.list.filter(s => (toExam(s, now) ?? -1) >= 0).sort((a, b) => a.exam!.localeCompare(b.exam!)), s = best(q, l, x => x.title) ?? l[0]; if (s) return tr`${s.title}: ispit je ${inDays(toExam(s, now)!)}, ${dayMonth(s.exam!)}.`; }
  const kind = /pritis|blood pressure|blutdruck|vernyomas/.test(q) && !/vazdus|gum|tire|tyre|reifen|luft/.test(q) ? 'pritisak' as const : /(?:moj|mi je|mi bio|my|mein|vercukrom).*(?:secer|sugar|zucker)|secer mi|vercukrom/.test(q) ? 'secer' as const : null, r = kind && ofKind(v.readings, kind)[0];
  if (r) { const m = meanOf(v.readings, r.k, 30, now); return `${tr`Poslednje merenje: ${show(r)}, ${dayMonth(dayKey(new Date(r.at)))}.`}${m ? ` ${tr`Prosek za 30 dana: ${m.text}`}.` : ''}`; }
  if (/duguj|owes?\b|schulde|tartoz/.test(q)) {
    const all = owing(v.debts).filter(p => p.sums.some(s => s.n)), one = best(q, all, p => p.who), line = (p: (typeof all)[number], sign: number) => p.sums.filter(s => s.n * sign > 0).map(s => `${p.who} ${money(Math.abs(s.n), s.cur)}`);
    const me = (one ? [one] : all).flatMap(p => line(p, 1)), them = (one ? [one] : all).flatMap(p => line(p, -1)), mine = /dugujem|do i owe|i owe|schulde ich|ich schulde|tartozom/.test(q);
    if (all.length) return one ? [me.length ? tr`Duguje ti: ${me.join(', ')}.` : '', them.length ? tr`Duguješ: ${them.join(', ')}.` : ''].filter(Boolean).join(' ') : mine ? (them.length ? tr`Duguješ: ${them.join(', ')}.` : tr('Nikome ne duguješ.')) : me.length ? tr`Duguje ti: ${me.join(', ')}.` : tr('Niko ti ne duguje.');
  }
  if (/poslednji put|zadnji put|last time|did i last|have i last|zuletzt|letzte mal|utoljara/.test(q)) { const t = best(q, v.things.list, x => x.title), s = t && since(t, now); if (t && s && s.ago !== null) return tr`${t.title}: ${dayMonth(t.log.filter(d => d <= today).at(-1)!)}, ${s.ago ? tr`pre ${plural(s.ago, 'dan', 'dana', 'dana')}` : tr('danas')}.`; }
  if (/pretplat|subscription|\babos?\b|elofizet/.test(q)) { const l = look(v.bills, NO_SUBS); if (l.all.length) return tr`Godišnje na sve račune i pretplate: ${l.all.map(s => money(s.n, s.cur)).join(' + ')}.`; }
  const food = byDate(v.pantry, now);
  if (/ostav[aiu]|frizider|pantry|fridge|vorrat|kuhlschrank|kamra|huto/.test(q)) { const soon = food.filter(x => x.left !== null && x.left <= 3); if (food.length) return `${tr`U ostavi: ${food.slice(0, 12).map(x => x.q.title).join(', ')}.`}${soon.length ? ` ${tr`Prvo potroši: ${soon.map(x => x.q.title).join(', ')}.`}` : ''}`; }
  if (/^(?:ima li|imam li|imamo li|do i have|habe ich|van (?:meg )?)/.test(q)) { const x = best(q, food, f => f.q.title); if (x) return x.q.until ? tr`Ima: ${x.q.title}, rok je ${dayMonth(x.q.until)}.` : tr`Ima: ${x.q.title}.`; }
  const sort = /\b(?:da )?citam|to read|should i read|lesen|olvas/.test(q) ? 'knjiga' : /\b(?:da )?gledam|to watch|should i watch|schauen|nezz/.test(q) ? 'serija' : null;
  if (sort) { const a = shelf(v.titles, sort), b = sort === 'serija' ? shelf(v.titles, 'film') : null, l = [...a.now, ...a.next, ...(b ? [...b.now, ...b.next] : [])].slice(0, 4); if (l.length) return tr`Na tvom spisku: ${l.map(t => t.name).join(', ')}.`; }
  if (/\bruc(?:ak|ku)\b|\bvecer[aiu]\b|da kuvam|na meniju|for (?:lunch|dinner)|should i cook|kochen|mittagessen|abendessen|ebed|vacsor|fozz/.test(q)) { const m = mealsFor(v.menu, today); if (m.length) return tr`Danas na meniju: ${m.map(r2 => r2.name).join(', ')}.`; }
  return null;
}
