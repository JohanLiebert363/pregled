// Šta omiljeni alat sada ima da kaže, u nekoliko reči: „Pre 2 h”, „3 od 8”. Prazno kad nema ničega. Čista logika, na telefonu.
import type { ProWin } from './alati.ts';
import { type Baby, isMeal } from './beba.ts';
import { dayKey, hhmm, type Task } from './brief.ts';
import { type Counter, countOn } from './brojaci.ts';
import { dayMonth, inDays } from './dates.ts';
import { byUntil, daysTo, type Papers } from './dokumenta.ts';
import { type Debts, totals } from './dugovi.ts';
import { type Energy, energyOn } from './energija.ts';
import { type Food as Eaten, totalOn } from './hrana.ts';
import { plural, tr } from './i18n.ts';
import { active, type Challenges, stateOf } from './izazovi.ts';
import { type Decks, dueOf } from './kartice.ts';
import { type Loans, owed } from './kredit.ts';
import { due, type Home } from './kucni.ts';
import { CARE, type Pets, upcoming } from './ljubimci.ts';
import { type Menu, mealsFor } from './meni.ts';
import { type Readings, show } from './merenja.ts';
import { type Grades, overall, say, toExam } from './ocene.ts';
import { ahead, type Leave, left, nextAway } from './odmor.ts';
import { byUse, type Clubs } from './kodovi.ts';
import { nextParty, type Parties, sum } from './proslava.ts';
import { left as toPayday, type Pay, round } from './plata.ts';
import { type Meters, num, uses } from './brojila.ts';
import { live, type Times, week } from './projekti.ts';
import { type Body, n1, trend } from './telo.ts';
import { type Quits, stateOf as stateOfQuit } from './bez.ts';
import { type Circle, toCall } from './krug.ts';
import { smartList, type Smarts } from './filteri.ts';
import { type Lents, outNow } from './pozajmljeno.ts';
import { type Plants, thirsty } from './biljke.ts';
import { balance, type Incomes, mainCur } from './bilans.ts';
import { type Church, foodOn, foodText, on as feastsOn } from './crkva.ts';
import type { Someday } from './vise.ts';
import { type Boards, inCol } from './tabla.ts';
import { byDate, type Pantry } from './ostava.ts';
import { type Fasts } from './post.ts';
import { sorted, type Trips, whenOf } from './putovanja.ts';
import { type Bill, money } from './racuni.ts';
import type { Spend } from './troskovi.ts';
import { long, minutes, running, type Work } from './radno.ts';
import { type Routines } from './rutine.ts';
import { lessonsOn, type School, shiftOn, type Shifts } from './smene.ts';
import { goalOf, savedOf, type Savers } from './stednja.ts';
import { there, TOWNS, type World } from './svet.ts';
import { glasses, type Water } from './voda.ts';
import type { Pills } from './lekovi.ts';

export type Shown = { tasks: Task[]; water: Water; baby: Baby; work: Work; debts: Debts; savers: Savers; loans: Loans; pets: Pets; house: Home; papers: Papers; leave: Leave; boards: Boards; clubs: Clubs; pay: Pay; meters: Meters; times: Times; body: Body; someday: Someday; church: Church; incomes: Incomes; plants: Plants; lents: Lents; circle: Circle; smarts: Smarts; quits: Quits; spends: Spend[]; bills: Bill[]; parties: Parties; readings: Readings; grades: Grades; fasts: Fasts; challenges: Challenges; travels: Trips; pantry: Pantry; shifts: Shifts; school: School; world: World; menu: Menu; decks: Decks; food: Eaten; energy: Energy; pills: Pills; routines: Routines; counters: Counter[]; diary: boolean };
const short = (min: number) => (min < 60 ? `${Math.max(0, Math.round(min))} min` : long(min)), two = (n: number) => String(n).padStart(2, '0');
export function glance(k: ProWin, v: Shown, now: Date): string {
  const today = dayKey(now), at = now.getTime();
  switch (k) {
    case 'voda': return tr`${glasses(v.water, now)} od ${v.water.goal}`;
    case 'beba': { const e = [...v.baby.list].reverse().find(q => isMeal(q.k)); return v.baby.sleep ? tr`Spava od ${hhmm(v.baby.sleep)}` : e ? tr`Obrok pre ${short((at - e.t) / 6e4)}` : ''; }
    case 'radno': { const on = running(v.work); return on ? tr`Na poslu ${short(minutes(on, at))}` : ''; }
    case 'dugovi': { const s = totals(v.debts).find(q => q.me || q.them); return s ? (s.me ? tr`Duguje ti: ${money(s.me, s.cur)}.` : tr`Duguješ: ${money(Math.abs(s.them), s.cur)}.`).replace(/\.$/, '') : ''; }
    case 'stednja': { const s = v.savers.list.at(-1); return s ? `${s.title}, ${Math.floor((savedOf(s) / goalOf(s)) * 100)}%` : ''; }
    case 'kredit': { const s = v.loans.list.find(q => owed(q, now) > 0); return s ? tr`Još ${money(Math.round(owed(s, now)), s.cur)}` : ''; }
    case 'ljubimci': { const q = upcoming(v.pets, now)[0]; return q ? `${q.p.name}: ${tr(CARE[q.k][0])}, ${q.left < 0 ? tr('kasni') : inDays(q.left)}` : ''; }
    case 'kucni': { const n = due(v.house, now).length; return v.house.list.length ? (n ? tr`Na redu: ${n}` : tr('Sve je sređeno')) : ''; }
    case 'dokumenta': { const p = byUntil(v.papers)[0], n = p ? daysTo(p, now) : 0; return p ? `${p.title}, ${n < 0 ? tr('isteklo') : n > 90 ? `${dayMonth(p.until)} ${p.until.slice(0, 4)}` : inDays(n)}` : ''; }
    case 'tabla': { const b = v.boards.list.at(-1), n = b ? inCol(b, 1).length : 0; return b ? (n ? tr`${b.title}, radi se ${n}` : b.title) : ''; }
    case 'proslava': { const p = nextParty(v.parties, now); return p ? `${p.title}, ${inDays(daysTo({ until: p.date }, now))}` : ''; }
    case 'odmor': { if (v.leave.land === null) return ''; const a = nextAway(v.leave, now), h = ahead(v.leave, now, 1)[0], n = a && daysTo({ until: a.from }, now); return n !== undefined && n <= 60 ? (n <= 0 ? tr`Odmor do ${dayMonth(a!.to)}` : tr`Odmor ${inDays(n)}`) : h && daysTo({ until: h.date }, now) <= 14 ? `${h.name}, ${inDays(daysTo({ until: h.date }, now))}` : tr`Ostalo ${plural(left(v.leave, now.getFullYear()), 'dan', 'dana', 'dana')}`; }
    case 'merenja': { const r = [...v.readings.list].sort((a, b) => b.at - a.at)[0]; return r ? show(r) : ''; }
    case 'ocene': { const e = v.grades.list.filter(s => (toExam(s, now) ?? -1) >= 0).sort((a, b) => a.exam!.localeCompare(b.exam!))[0], n = overall(v.grades); return e ? `${e.title}, ${inDays(toExam(e, now)!)}` : n !== null ? tr`Prosek ${say(n)}` : ''; }
    case 'post': return v.fasts.now ? tr`${short((at - v.fasts.now.from) / 6e4)} od ${v.fasts.now.goal} h` : '';
    case 'izazovi': { const c = active(v.challenges, now)[0], s = c && stateOf(c, now); return c && s ? tr`${c.title}, dan ${s.day}` : ''; }
    case 'putovanja': { const t = sorted(v.travels, now).find(q => q.to >= today), w = t && whenOf(t, now); return t && w ? `${t.title}, ${w.kind === 'pre' ? inDays(w.n) : w.kind === 'sad' ? tr`dan ${w.n} od ${w.of}` : ''}` : ''; }
    case 'ostava': { const q = byDate(v.pantry, now).find(x => x.left !== null && x.left <= 5); return q ? `${q.q.title}, ${q.left! < 0 ? tr('isteklo') : inDays(q.left!)}` : v.pantry.list.length ? plural(v.pantry.list.length, 'namirnica', 'namirnice', 'namirnica') : ''; }
    case 'smene': { const s = shiftOn(v.shifts, today); return s ? `${s.name}, ${s.from}-${s.to}` : v.shifts.list.length ? tr('Danas slobodno') : ''; }
    case 'casovi': { const l = lessonsOn(v.school, today), q = l.find(x => x.to > hhmm(at)); return q ? `${q.title}, ${q.from}` : v.school.list.length ? tr('Nema više časova danas') : ''; }
    case 'plata': { const q = toPayday(v.pay, v.spends, v.bills, now); return q ? (q.left < 0 ? tr('nedostaje do plate') : tr`danas još ${money(Math.max(0, round(q.today, v.pay.cur)), v.pay.cur)}`) : ''; }
    case 'brojila': { const m = v.meters.list.find(x => uses(x).length), u = m && uses(m).at(-1); return m && u ? `${m.name}, ${num(u.month)} ${m.unit}` : ''; }
    case 'projekti': { const on = live(v.times), p = on && v.times.list.find(q => q.id === on.p), w = week(v.times, now).all; return p ? `${p.name}, ${short((at - on!.from) / 6e4)}` : w ? tr`Ove nedelje ${short(w)}` : ''; }
    case 'telo': { const q = trend(v.body, 'tezina').at(-1); return q ? `${n1(q.t)} kg` : ''; }
    case 'bilans': { if (!v.incomes.list.length) return ''; const c = mainCur(v.incomes, v.spends, v.pay.cur), b = balance(v.incomes, v.spends, today.slice(0, 7), c, now); return b.left < 0 ? tr`otišlo više za ${money(-b.left, c)}` : tr`ostaje ${money(b.left, c)}`; }
    case 'pozajmljeno': { const n = outNow(v.lents, now).length; return n ? tr`stvari: ${n}` : ''; }
    case 'pametne': { const f = v.smarts.list[0]; return f ? `${f.name}: ${smartList(v.tasks, f, now).length}` : ''; }
    case 'krug': { const l = toCall(v.circle, now); return l.length ? tr`javi se: ${l[0].name}` : ''; }
    case 'biljke': { const n = thirsty(v.plants, now).length; return n ? tr`žednih: ${n}` : ''; }
    case 'bez': { const q = [...v.quits.list].sort((a, b) => a.from - b.from)[0]; return q ? plural(stateOfQuit(q, now.getTime()).days, 'dan', 'dana', 'dana') : ''; }
    case 'crkva': { const c = v.church.side; if (!c) return ''; const h = feastsOn(c, today)[0]; return h ? tr(h.name) : foodText(foodOn(c, today)); }
    case 'jednom': return v.someday.list[0]?.t ?? '';
    case 'klub': return v.clubs.list.length ? byUse(v.clubs)[0].name : '';
    case 'svet': { const t = TOWNS.find(x => x.zone === v.world.list[0]), w = t && there(t.zone, at); return t && w ? `${tr(t.name)} ${two(w.h)}:${two(w.m)}` : ''; }
    case 'meni': return mealsFor(v.menu, today).map(r => r.name).join(', ');
    case 'kartice': { const n = v.decks.decks.reduce((a, d) => a + dueOf(d, today).length, 0); return v.decks.decks.length ? (n ? tr`Za ponavljanje: ${n}` : tr('Sve je ponovljeno')) : ''; }
    case 'hrana': { const n = Math.round(totalOn(v.food, today).kcal); return n ? `${n} kcal` : ''; }
    case 'energija': { const n = energyOn(v.energy, now); return n === undefined ? '' : `${n}%`; }
    case 'lekovi': return v.pills.list.length ? tr`${v.pills.list.filter(p => v.pills.took[today]?.[p.id]).length} od ${v.pills.list.length}` : '';
    case 'rutine': { const l = v.routines.list, n = l.filter(r => v.routines.days[r.id]?.includes(today)).length; return l.length ? tr`${n} od ${l.length}` : ''; }
    case 'brojaci': { const c = v.counters[0]; return c ? `${c.title}: ${countOn(c, today)} / ${c.goal}` : ''; }
    case 'dnevnik': return v.diary ? tr('Današnji dan je upisan') : '';
    case 'danas': { const l = v.tasks.filter(t => t.date === today && !t.done).length; return l ? plural(l, 'obaveza', 'obaveze', 'obaveza') : ''; }
    default: return '';
  }
}
