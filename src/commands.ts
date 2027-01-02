// Šta asistent ume da uradi. Isto važi u aplikaciji i u prozoru koji otvara widget.
import { type Leave, NO_LEAVE, ODMOR } from './odmor';
import { Linking } from 'react-native';
import { aboutUser, commandRule, knowsHealth, mayShareDay } from './ai';
import { type Action, clock, plain, understand } from './assistant';
import { addDays, longDate, agenda, agendaLine, type CalEvent, dayKey, dayName, greeting, hhmm, slotFor, wetSpell, type Task, type Weather, weatherLine } from './brief';
import { dayMonth, inDays, type Special, upcoming } from './dates';
import { MAX_MEMORY, toRemember } from './etcode/core/personal';
import type { Message } from './etcode/core/types';
import { askOnce, describe, getState, load as loadAI, updateSettings } from './etcode/state/store';
import { BROJACI, bump, type Counter } from './brojaci';
import { CILJEVI, enter, type Goal, show } from './ciljevi';
import { ENERGIJA, type Energy, NO_ENERGY, setEnergy } from './energija';
import { addMeal, type Food, HRANA, NO_FOOD, totalOn } from './hrana';
import { addFill, AUTO, type Car, fits, NO_CAR } from './auto';
import { convert, parseMeasure, pretty } from './mere';
import { change as grade, type Grades, NO_GRADES, OCENE, SCALES } from './ocene';
import { addFood, NO_PANTRY, OSTAVA, type Pantry } from './ostava';
import { askNotify, timerEnd } from './notify';
import { mark as markThing, NO_THINGS, POSLEDNJI, type Things } from './poslednji';
import { addTimer, face, NO_TIMERS, TAJMERI, type Timers } from './tajmeri';
import { addWish, NO_WISHES, type Wishes, ZELJE } from './zelje';
import { NO_TIMES, PROJEKTI, start as startTime, stop as stopTime, type Times } from './projekti';
import { addBody, type Body, n1, NO_BODY, partOf, TELO } from './telo';
import { type Circle, KRUG, NO_CIRCLE, talked } from './krug';
import { type Lents, NO_LENTS, POZAJMLJENO } from './pozajmljeno';
import { BILJKE, NO_PLANTS, type Plants, thirsty, water } from './biljke';
import { addIncome, type Incomes, NO_INCOMES, PRIHODI } from './bilans';
import { type Church, CRKVA, NO_CHURCH } from './crkva';
import { addSomeday, JEDNOM, NO_SOMEDAY, type Someday } from './vise';
import { addReading, MERENJA, NO_READINGS, type Readings, show as showReading, urgent } from './merenja';
import { toolAnswer, type Tools } from './odgovori';
import { addGift, type Gifts, NO_GIFTS, POKLONI } from './pokloni';
import { NO_TRIPS, PUTOVANJA, type Trips } from './putovanja';
import { BEBA, type Baby, nap, NO_BABY, note } from './beba';
import { DOKUMENTA, NO_PAPERS, type Papers } from './dokumenta';
import { HITNO, NO_URGENT, type Urgent } from './hitno';
import { KREDIT, type Loans, NO_LOANS } from './kredit';
import { done as choreDone, type Home, KUCNI, NO_HOME, turn } from './kucni';
import { CARE, did, LJUBIMCI, NO_PETS, type Pets, weigh } from './ljubimci';
import { arrive, leave, long, minutes, NO_WORK, RADNO, rest as pause, running, type Work } from './radno';
import type { More } from './recenice';
import { addGot, type Habit, needText } from './navike';
import { NO_PAY, type Pay, PLATA } from './plata';
import { addGuests, NO_PARTIES, type Parties, PROSLAVA } from './proslava';
import { addCards, type Boards, NO_BOARDS, TABLA } from './tabla';
import { NO_SAVERS, type Savers, STEDNJA } from './stednja';
import { GARANCIJE, NO_WARRANTIES, type Warranties } from './garancije';
import { GLEDAM, NO_TITLES, type Titles } from './gledam';
import { MENI, type Menu, NO_MENU } from './meni';
import { addDebt, type Debts, DUGOVI, NO_DEBTS, sameWho } from './dugovi';
import { inLanguage, low, plural, speechCode, tr } from './i18n';
import { alarmSupported, askModel, openCalculator } from './phone';
import { outside } from './napolju';
import { posleLabel, repeating, repeatLabel } from './repeat';
import type { Line } from './screens/Assistant';
import { addItems, type Buy } from './shop';
import { change, loadStored, type Settings } from './store';
import { addSpend, homeCur, parseSpend, type Spend, spendAnswer, SPENDS } from './troskovi';
import { type Bill, money } from './racuni';
import { addRun, allMoves, type Log, nameOf, NO_LOG, putSets, sayHow, sayTempo, setsOn, tempo, TRENING } from './trening';
import { entries, type Entry } from './upis';
import { drink, glasses, NO_WATER, VODA, type Water } from './voda';
import { MOST_NOTES, put, ZAPISI, type Zapis } from './zapisi';
import { type Health, healthAnswer } from './zdravlje';

type Deps = {
  settings: Settings; lines: Line[]; weather: Weather | null; allEvents: CalEvent[]; tasks: Task[]; shop: Buy[]; dates: Special[]; health: Health | null; /** Poslednji odgovor sadrži podatke o zdravlju. */ own: { current: boolean };
  push: (t: Omit<Task, 'id'>) => void; addDate: (d: Omit<Special, 'id'>) => void; setShop: (f: (l: Buy[]) => Buy[]) => void; ring: (at: number) => Promise<string>; /** Rečeno je „alarm" bez vremena. */ pickAlarm: () => string; news: () => void; /** „Otvori smene”. */ tool: (win: string) => void;
};

const CAN = 'Mogu, na primer: „kakvo je vreme sutra”, „zubar u petak u 10”, „kupi hleb i jaja”, „šta imam danas” ili „probudi me u 7”.';
/** Kad ništa ne odgovara, a AI nije uključen. Ne ide AI-ju, da ga ne bi ponavljao. */
const unknown = () => tr`To još ne umem. ${tr(CAN)} Za sva druga pitanja se prijavi, pa odgovara AI.`;
/** „Zapisano: Zubar, u petak u 10:00.” Isto se vidi i kad se obaveza upiše u polje. */
export function noted(t: Omit<Task, 'id'>, n: Date): string {
  const on = t.date, at = t.time ? tr` u ${t.time}` : '';
  if (repeating(t)) return tr`Zapisano: ${t.title}, ${low(repeatLabel(t))}${at}.`;
  const again = t.posle ? ` ${tr`Ponovo ${posleLabel(t.posle)}.`}` : '';
  return tr`Zapisano: ${t.title}, ${on === dayKey(n) ? tr('danas') : on === dayKey(addDays(n, 1)) ? tr('sutra') : on === dayKey(addDays(n, 2)) ? tr('prekosutra') : on > dayKey(addDays(n, 7)) ? dayMonth(on) : low(dayName(on))}${at}.` + again;
}
async function loadMore(): Promise<More> { const [papers, pets, baby, work, loans, savers, home, urgent, leave, boards, parties, pay, spends, bills, times, body, church, incomes, plants, lents, circle] = await Promise.all([loadStored<Papers>(DOKUMENTA, NO_PAPERS), loadStored<Pets>(LJUBIMCI, NO_PETS), loadStored<Baby>(BEBA, NO_BABY), loadStored<Work>(RADNO, NO_WORK), loadStored<Loans>(KREDIT, NO_LOANS), loadStored<Savers>(STEDNJA, NO_SAVERS), loadStored<Home>(KUCNI, NO_HOME), loadStored<Urgent>(HITNO, NO_URGENT), loadStored<Leave>(ODMOR, NO_LEAVE), loadStored<Boards>(TABLA, NO_BOARDS), loadStored<Parties>(PROSLAVA, NO_PARTIES), loadStored<Pay>(PLATA, NO_PAY), loadStored<Spend[]>(SPENDS, []), loadStored<Bill[]>('racuni', []), loadStored<Times>(PROJEKTI, NO_TIMES), loadStored<Body>(TELO, NO_BODY), loadStored<Church>(CRKVA, NO_CHURCH), loadStored<Incomes>(PRIHODI, NO_INCOMES), loadStored<Plants>(BILJKE, NO_PLANTS), loadStored<Lents>(POZAJMLJENO, NO_LENTS), loadStored<Circle>(KRUG, NO_CIRCLE)]); return { papers, pets, baby, work, loans, savers, home, urgent, leave, boards, parties, cur: homeCur(), pay, spends, bills, times, body, church, incomes, plants, lents, circle }; }
async function loadTools(dates: Special[]): Promise<Tools> {
  const [warranties, car, gifts, travels, pantry, readings, grades, debts, things, bills, titles, menu] = await Promise.all([loadStored<Warranties>(GARANCIJE, NO_WARRANTIES), loadStored<Car>(AUTO, NO_CAR), loadStored<Gifts>(POKLONI, NO_GIFTS), loadStored<Trips>(PUTOVANJA, NO_TRIPS), loadStored<Pantry>(OSTAVA, NO_PANTRY), loadStored<Readings>(MERENJA, NO_READINGS), loadStored<Grades>(OCENE, NO_GRADES), loadStored<Debts>(DUGOVI, NO_DEBTS), loadStored<Things>(POSLEDNJI, NO_THINGS), loadStored<Bill[]>('racuni', []), loadStored<Titles>(GLEDAM, NO_TITLES), loadStored<Menu>(MENI, NO_MENU)]);
  return { warranties, car, gifts, dates, travels, pantry, readings, grades, debts, things, bills, titles, menu, more: await loadMore() };
}
export function commands(d: Deps) {
  const act = async (a: Action): Promise<string> => {
    const n = new Date(), k = 'day' in a && a.day ? a.day : dayKey('tomorrow' in a && a.tomorrow ? addDays(n, 1) : n), here = k === dayKey(n), next = k === dayKey(addDays(n, 1));
    switch (a.id) {
      case 'alarm':
        if (!alarmSupported) return tr('iPhone ne dozvoljava aplikacijama da naviju alarm. Navij ga u aplikaciji Sat.');
        if (a.late) return tr('Alarm mogu da navijem samo za narednih 24 sata.');
        if (a.at === null) return d.pickAlarm();
        return d.ring(a.at);
      case 'zapisi': {
        if (!a.task) return tr('Reci i šta da zapišem, na primer: dodaj sutra u 18h trening.');
        d.push(a.task); return noted(a.task, n);
      }
      case 'kupi':
        if (!a.items.length) return tr('Reci šta da dodam, na primer: dodaj mleko i hleb na spisak.');
        d.setShop(l => addItems(l, a.items, Date.now())); return tr`Na spisku je: ${a.items.join(', ')}.`;
      case 'spisak': { const left = d.shop.filter(b => !b.done); return left.length ? tr`Treba da kupiš: ${left.map(b => b.title).join(', ')}.` : tr('Spisak za kupovinu je prazan.'); }
      case 'datum': {
        if (!a.date) return tr('Reci i datum, na primer: dodaj rođendan Ane 12. marta.');
        d.addDate(a.date); const [next] = upcoming([{ ...a.date, id: '' }], n); return next ? tr`Zapisano: ${a.date.title}, ${dayMonth(next.key)}, ${inDays(next.days)}.` : tr('Taj datum je prošao.');
      }
      case 'datumi': { const next = upcoming(d.dates, n).slice(0, 3); return next.length ? `${next.map(q => `${q.s.title} ${inDays(q.days)}`).join(', ')}.` : tr('Još nema upisanih datuma.'); }
      case 'pomoc': return `${tr(greeting[slotFor(n)])}! ${tr(CAN)}`;
      case 'hvala': return tr('Nema na čemu!');
      case 'dan': return tr`Danas je ${low(longDate(n))}.`;
      case 'racun': return `${a.n.toLocaleString(speechCode(), { maximumFractionDigits: 6 })}`;
      case 'brisanje': return tr('Brisanje ne radim ja, da se ništa ne obriše greškom. Dodirni stavku na spisku, pa Obriši.');
      case 'sat': return tr`Sada je ${clock(n.getTime())}.`;
      case 'vreme': { const day = d.weather?.days.find(x => x.key === k); if (!day) return d.weather ? tr('Prognozu imam samo za narednih nekoliko dana.') : tr('Prognoza još nije učitana.');
        const line = weatherLine(day, here ? n.getTime() : 0, next), dry = a.rain && !wetSpell(day, here ? n.getTime() : 0), said = `${dry ? `${tr('Kiša se ne očekuje.')} ` : ''}${here || next ? line : `${dayName(k)}: ${low(line)}`}`;
        const home = d.settings.place.name; // „u Nišu” i „Niš”, „u Novom Sadu” i „Novi Sad”
        return a.where && plain(a.where).slice(0, 3) !== plain(home).slice(0, 3) ? tr`Ovde znam samo prognozu za mesto ${home}: ${low(said)} Druga mesta dodaj u kartici Vreme.` : said; }
      case 'obaveze': {
        const open = agenda(d.allEvents, d.tasks, k, here).filter(r => !r.task?.done && (!r.time || !here || r.at > n.getTime()));
        return open.length ? `${here ? tr('Danas') : next ? tr('Sutra') : dayName(k)}: ${open.slice(0, 5).map(r => (r.time ? tr`${r.title} u ${r.time}` : r.title)).join(', ')}.` : here || next ? agendaLine([], here ? 'dan' : 'vece', n.getTime()) : tr`${dayName(k)}: ništa nije upisano.`;
      }
      // Troškovi ne idu AI-ju: `own` izostavlja ovaj odgovor iz razgovora koji on dobija.
      case 'trosak': {
        d.own.current = true; let s: Omit<Spend, 'id'> | null = null;
        await change<Spend[]>(SPENDS, [], l => { s = parseSpend(a.text, n, l.at(-1)?.cur); return s ? addSpend(l, { ...s, id: `${Date.now()}` }) : l; });
        const got = s as Omit<Spend, 'id'> | null; return got ? tr`Upisan trošak: ${got.title}, ${money(got.amount, got.cur)}.` : tr('Reci šta i koliko, na primer: potrošio sam 500 dinara na gorivo.');
      }
      case 'troskovi': d.own.current = true; return spendAnswer(await loadStored<Spend[]>(SPENDS, []), d.settings.limit, n, a.today ? 'danas' : 'mesec');
      // Beleške i voda ostaju na telefonu, isto kao troškovi.
      case 'beleska': {
        d.own.current = true; if (!a.text) return tr('Reci i šta da zapišem, na primer: zapiši belešku šifra kapije 4512.');
        let full = false; await change<Zapis[]>(ZAPISI, [], l => { full = l.length >= MOST_NOTES; return put(l, { id: `${Date.now()}`, text: a.text, at: Date.now() }); });
        return full ? tr('Spisak je pun. Obriši nešto staro.') : tr('Zapisano u beleške, u kartici Obaveze.');
      }
      case 'voda': {
        d.own.current = true; const w = await change<Water>(VODA, NO_WATER, v => (a.n ? drink(v, n, a.n) : v)), c = glasses(w, n);
        return tr`Danas: ${plural(c, 'čaša', 'čaše', 'čaša')} vode, a cilj je ${w.goal}.`;
      }
      case 'zdravlje': d.own.current = true; return healthAnswer(d.health, d.settings.steps, a.what);
      case 'vesti': d.news(); return tr('Otvaram vesti.');
      case 'kalkulator': if (!alarmSupported) return tr('iPhone ne dozvoljava aplikacijama da otvore kalkulator.'); await openCalculator(); return tr('Otvaram kalkulator.');
      case 'alat': d.tool(a.win); return tr`Otvaram ${a.name}.`;
      case 'otvori': await Linking.openURL(a.url); return tr`Otvaram ${a.name}.`;
    }
  };
  /** Više stvari iz jednog reda, svaka na svoje mesto. Zdravlje, ciljevi i brojači ne idu AI-ju. */
  const record = async (list: Entry[]): Promise<string> => {
    const out: string[] = [], n = new Date(), k = dayKey(n); let own = false;
    for (const [i, e] of list.entries()) {
      if (e.kind === 'radnja') { d.own.current = false; out.push(await act(e.a)); own ||= d.own.current; continue; } own = true;
      if (e.kind === 'energija') { await change<Energy>(ENERGIJA, NO_ENERGY, v => setEnergy(v, e.n, n)); out.push(e.n < 50 ? tr`Energija je na ${e.n}%. Otvori Energija da rasteretiš dan.` : tr`Energija je na ${e.n}%.`); }
      else if (e.kind === 'serija') { let name = ''; await change<Log>(TRENING, NO_LOG, l => { const m = allMoves(l).find(q => q.id === e.id); if (!m) return l; name = nameOf(m); return putSets(l, k, e.id, [...setsOn(l, k, e.id), ...e.sets]); }); out.push(`${name}: ${e.sets.map(sayHow).join(', ')}.`); }
      else if (e.kind === 'trcanje') { await change<Log>(TRENING, NO_LOG, l => addRun(l, { id: `${n.getTime()}-${i}`, d: k, km: e.km, min: e.min })); const km = String(e.km).replace('.', ','); out.push(tr`Trčanje: ${km} km, ${sayTempo(tempo(e))}.`); }
      else if (e.kind === 'dug') { let who = e.d.who; await change<Debts>(DUGOVI, NO_DEBTS, q => { who = sameWho(who, q.list); return addDebt(q, { ...e.d, who }, n); }); const sum = money(Math.abs(e.d.n), e.d.cur); out.push(e.d.n > 0 ? tr`${who} ti duguje ${sum}.` : tr`Duguješ: ${who}, ${sum}.`); }
      else if (e.kind === 'hrana') { const v = await change<Food>(HRANA, NO_FOOD, q => addMeal(q, e.title, e.m, n)), all = Math.round(totalOn(v, k).kcal); out.push(tr`${e.title}: oko ${Math.round(e.m.kcal)} kcal. Danas ukupno ${all}.`); }
      else if (e.kind === 'tajmer') { let slot = -1, end = 0; await change<Timers>(TAJMERI, NO_TIMERS, v => { const r = addTimer(v, e.t, Date.now()); if (!r) return v; slot = r.slot; end = r.v.list.at(-1)!.end!; return r.v; }); if (slot < 0) out.push(tr('Pet tajmera već radi. Skloni jedan, pa dodaj nov.')); else { const name = e.t.name || tr('Tajmer'); if (await askNotify().catch(() => false)) await timerEnd(slot, { at: end, title: name, body: tr('Vreme je isteklo.') }); out.push(tr`${name}: ${face(e.t.ms)}, kreće sad.`); } }
      else if (e.kind === 'ostava') { await change<Pantry>(OSTAVA, NO_PANTRY, v => addFood(v, e.q, `${n.getTime()}-${i}`)); out.push(e.q.until ? tr`U ostavi: ${e.q.title}, do ${dayMonth(e.q.until)}.` : tr`U ostavi: ${e.q.title}.`); }
      else if (e.kind === 'zelja') { const v = await change<Wishes>(ZELJE, NO_WISHES, v => addWish(v, e.w, n)); out.push(tr`Na listi želja: ${e.w.title}. Odluka za ${plural(v.wait, 'dan', 'dana', 'dana')}.`); }
      else if (e.kind === 'ocena') { let said = tr('Ta ocena nije u tvojoj skali.'); await change<Grades>(OCENE, NO_GRADES, v => { const q = v.list.find(s => s.id === e.id); if (!q || !SCALES[v.scale].all.includes(e.n)) return v; said = tr`${q.title}: ocena ${e.n}.`; return grade(v, e.id, s => ({ ...s, marks: [...s.marks, { id: `${n.getTime()}-${i}`, n: e.n, d: k }].slice(-200) })); }); out.push(said); }
      else if (e.kind === 'gorivo') { let ok = false; await change<Car>(AUTO, NO_CAR, v => { ok = fits(v, e.f.km); return ok ? addFill(v, e.f, n) : v; }); out.push(ok ? tr`Sipanje: ${String(e.f.l).replace('.', ',')} l na ${e.f.km} km.` : tr('Kilometraža je manja od prošle. Proveri broj.')); }
      else if (e.kind === 'poslednji') { let name = ''; await change<Things>(POSLEDNJI, NO_THINGS, v => { const q = v.list.find(t => t.id === e.id); name = q?.title ?? ''; return q && !q.log.includes(k) ? markThing(v, e.id, k) : v; }); out.push(tr`${name}: upisano za danas.`); }
      else if (e.kind === 'merenje') { await change<Readings>(MERENJA, NO_READINGS, v => addReading(v, e.r, new Date(n.getTime() + i))); out.push([tr`Upisano merenje: ${showReading(e.r)}.`, urgent({ ...e.r, at: n.getTime() }) ?? ''].filter(Boolean).join(' ')); }
      else if (e.kind === 'poklon') { const v = await change<Gifts>(POKLONI, NO_GIFTS, v => addGift(v, e.g, new Date(n.getTime() + i))); out.push(tr`Ideja za poklon, ${v.list.at(-1)!.who}: ${e.g.what}.`); }
      else if (e.kind === 'beba') { let said = ''; const at = n.getTime() + i, ml = e.ml; await change<Baby>(BEBA, NO_BABY, v => {
        if (e.k === 'san') { said = tr`Spava od ${hhmm(v.sleep ?? at)}`; return v.sleep ? v : nap(v, at); }
        if (e.k === 'budna') { said = v.sleep ? tr`Budna od ${hhmm(at)}` : tr('San nije bio upisan.'); return v.sleep ? nap(v, at) : v; }
        const what = e.k === 'flasica' ? `${tr('Flašica')}, ${ml} ml` : tr({ leva: 'Leva', desna: 'Desna', mokra: 'Mokra pelena', puna: 'Puna pelena' }[e.k]); said = tr`Upisano: ${what}`; return note(v, e.k, at, ml); }); out.push(said.endsWith('.') ? said : `${said}.`); }
      else if (e.kind === 'ljubimac') { let said = ''; await change<Pets>(LJUBIMCI, NO_PETS, v => { const p = v.list.find(q => q.id === e.id); if (!p) return v; said = `${p.name}: ${e.kg ? `${String(e.kg).replace('.', ',')} kg` : low(tr(CARE[e.care!][0]))}.`; return e.kg ? weigh(v, e.id, k, e.kg) : did(v, e.id, e.care!, k); }); out.push(said); }
      else if (e.kind === 'kuca') { let said = ''; await change<Home>(KUCNI, NO_HOME, v => { const c = v.list.find(q => q.id === e.id); if (!c) return v; said = tr`${c.title}: upisano za danas.`; return choreDone(v, e.id, n, turn(c, v.people)); }); out.push(said); }
      else if (e.kind === 'tabla') { let said = ''; await change<Boards>(TABLA, NO_BOARDS, v => { const b = v.list.find(q => q.id === e.id); if (!b) return v; said = tr`${b.title}: dodato ${e.t}.`; return addCards(v, e.id, e.t, 0, n.getTime() + i); }); out.push(said); }
      else if (e.kind === 'gost') { let said = ''; await change<Parties>(PROSLAVA, NO_PARTIES, v => ({ list: v.list.map(p => { if (p.id !== e.id) return p; said = `${p.title}: ${e.l.map(g => g.name).join(', ')}, ${low(e.s === 'dolazi' ? tr('Dolazi') : tr('Ne dolazi'))}.`; const names = new Set(e.l.map(g => plain(g.name))), q = addGuests(p, e.l, n.getTime() + i); return { ...q, guests: q.guests.map(g => (names.has(plain(g.name)) ? { ...g, s: e.s } : g)) }; }) })); out.push(said); }
      else if (e.kind === 'jednom') { await change<Someday>(JEDNOM, NO_SOMEDAY, v => addSomeday(v, e.t, n.getTime() + i)); out.push(tr`Jednog dana: ${e.t}.`); }
      else if (e.kind === 'telo') { await change<Body>(TELO, NO_BODY, v => addBody(v, e.k, k, e.v)); const [, name, unit] = partOf(e.k); out.push(`${tr(name)}: ${n1(e.v)} ${unit}.`); }
      else if (e.kind === 'navika') { let said = ''; await change<Habit[]>('navike', [], l => { const r = addGot(l, e.id, k, e.n), h = r.find(q => q.id === e.id); said = h ? `${h.title}: ${needText(h, k)}` : ''; return r; }); out.push(`${said}.`); }
      else if (e.kind === 'krug') { let said = ''; await change<Circle>(KRUG, NO_CIRCLE, v => { said = v.list.filter(f => e.ids.includes(f.id)).map(f => f.name).join(', '); return talked(v, e.ids, k); }); out.push(`${tr`Upisan razgovor: ${said}`}.`); }
      else if (e.kind === 'biljke') { let said = ''; await change<Plants>(BILJKE, NO_PLANTS, v => { const l = e.ids === 'sve' ? thirsty(v, n).map(p => p.id) : e.ids, names = v.list.filter(p => l.includes(p.id)).map(p => p.name); said = names.length ? tr`Zaliveno: ${names.join(', ')}` : tr('Danas niko nije žedan'); return water(v, l, k); }); out.push(`${said}.`); }
      else if (e.kind === 'prihod') { await change<Incomes>(PRIHODI, NO_INCOMES, v => addIncome(v, { ...e.i, id: `${n.getTime() + i}` })); out.push(tr`Upisan prihod: ${e.i.title}, ${money(e.i.amount, e.i.cur)}.`); }
      else if (e.kind === 'meri') { let said = ''; await change<Times>(PROJEKTI, NO_TIMES, v => { const p = v.list.find(q => q.id === e.id); said = p ? tr`Meri se: ${p.name}` : tr('Merenje je zaustavljeno'); return p ? startTime(v, p.id, n.getTime()) : stopTime(v, n.getTime()); }); out.push(`${said}.`); }
      else if (e.kind === 'smena') { let said = ''; const at = n.getTime(); await change<Work>(RADNO, NO_WORK, v => { const on = running(v); if (e.what === 'dolazak') { said = tr`Na poslu od ${hhmm(on?.from ?? at)}`; return arrive(v, at); } if (!on) { said = tr('Dolazak na posao nije upisan'); return v; } if (e.what === 'pauza') { said = on.rest ? tr('Pauza je gotova') : tr`Pauza od ${hhmm(at)}`; return pause(v, at); } const w = leave(v, at); said = tr`Kraj posla, odrađeno ${long(minutes(w.list.find(t => t.id === on.id)!, at))}`; return w; }); out.push(`${said}.`); }
      else if (e.kind === 'brojac') await change<Counter[]>(BROJACI, [], l => l.map(c => { if (c.id !== e.id) return c; const v = bump(c, e.n, n); out.push(`${c.title}: ${v.days[k] ?? 0} / ${c.goal} ${c.unit}.`); return v; }));
      else await change<Goal[]>(CILJEVI, [], l => l.map(g => { if (g.id !== e.id) return g; out.push(`${g.title}: ${g.month ? '+' : ''}${show(e.v)} ${g.unit}.`); return enter(g, e.v, n); }));
    }
    d.own.current = own; return out.join(' ');
  };
  const command = async (text: string, onText?: (piece: string) => void, stop?: AbortSignal): Promise<string> => {
    d.own.current = false;
    const [goals, log, counters, grades, things] = await Promise.all([loadStored<Goal[]>(CILJEVI, []), loadStored<Log>(TRENING, NO_LOG), loadStored<Counter[]>(BROJACI, []), loadStored<Grades>(OCENE, NO_GRADES), loadStored<Things>(POSLEDNJI, NO_THINGS)]), more = await loadMore(), many = entries(text, new Date(), dayKey(new Date()), { goals, log, counters, subjects: grades.list, things: things.list, pets: more.pets, baby: more.baby.name, chores: more.home.list, boards: more.boards.list, parties: more.parties.list, timed: more.times!.list.map(p => ({ id: p.id, title: p.name })), plants: more.plants!.list, friends: more.circle!.list, habits: await loadStored<Habit[]>('navike', []) });
    if (many && (many.length > 1 || many[0].kind !== 'radnja')) return record(many);
    const size = parseMeasure(text); if (size?.to) return `${pretty(size.n)} ${tr(size.from)} = ${pretty(convert(size.g, size.n, size.from, size.to))} ${tr(size.to)}.`;
    // Odgovor iz alata je ličan, pa ne ide AI-ju ni kao deo razgovora.
    const out = outside(text, d.weather, d.allEvents, d.tasks, new Date(), at => { const k = dayKey(new Date(at)), n = new Date(); return k === dayKey(n) ? tr('danas') : k === dayKey(addDays(n, 1)) ? tr('sutra') : low(dayName(k)); }); if (out) return out;
    const known = toolAnswer(text, await loadTools(d.dates), new Date()); if (known) { d.own.current = true; return known; }
    const a = understand(text, new Date(), dayKey(new Date()));
    if (a) return act(a);
    await loadAI();
    const keep = toRemember(text);
    if (keep) { const m = getState().settings.memory; updateSettings({ memory: [...m.filter(x => x !== keep), keep].slice(-MAX_MEMORY) }); return tr`Zapamtio sam: ${keep}`; }
    const ai = getState();
    if (ai.keys[ai.settings.provider]) { // O danu zna samo ako je to dozvoljeno.
      d.own.current = knowsHealth(); // Odgovori sa podacima o zdravlju, i pitanja ispred njih, ne idu AI-ju na internetu.
      const open = d.own.current ? d.lines : d.lines.filter((l, i) => !l.own && !d.lines[i + 1]?.own && ![l.text, d.lines[i + 1]?.text].some(t => t === unknown()));
      const before = open.slice(-8).map((l): Message => (l.me ? { role: 'user', text: l.text, display: l.text } : { role: 'assistant', text: l.text, toolCalls: [], provider: ai.settings.provider, model: '' }));
      while (before.length && before[0].role !== 'user') before.shift();
      try { return await askOnce([`Ti si lični asistent u aplikaciji Pregled. Odgovori kratko, najviše četiri rečenice, ${inLanguage()}, bez oblikovanja teksta. Prilagodi odgovor onome što znaš o korisniku. Kad kaže da mu je teško, prvo ga saslušaj i pokaži da razumeš, a savet daj tek kad ga traži. Ako pomene da bi sebi naudio, nežno ga uputi da odmah pozove nekog bliskog ili broj za hitne slučajeve 112.`, commandRule(), aboutUser(mayShareDay())].filter(Boolean).join('\n\n'), text, before, false, onText, stop); }
      catch (e) { if (stop?.aborted) return ''; if (!d.settings.ollama.trim()) return tr`AI nije odgovorio. ${describe(e)}`; }
    }
    if (!d.settings.ollama.trim()) return unknown();
    try { const m = await askModel(d.settings.ollama, text); return m.action ? await act(m.action) : m.answer || tr('Tu komandu ne znam.'); }
    catch (e) { if (e instanceof Error && e.message === 'adresa') return tr('Adresa računara u podešavanjima nije ispravna. Treba adresa iz tvoje mreže, na primer 192.168.1.5.'); return tr('Model na računaru se ne javlja. Proveri da li je Ollama uključena i da li ste na istoj mreži.'); }
  };
  /** Radnja koju je AI predložio, tek kad je korisnik potvrdi dugmetom. */
  const doIt = async (text: string) => { const a = understand(text, new Date(), dayKey(new Date())); try { return a ? await act(a) : tr('Tu komandu ne znam.'); } catch { return tr('Nije uspelo. Pokušaj ponovo.'); } };
  return { command, doIt, record };
}
