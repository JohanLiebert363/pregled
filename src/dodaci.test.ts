import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dayNumber, doneOn, type Habit, lastSeven, mark, progress, streak } from './navike.ts';
import { type Bill, billEvents, billFault, dueSoon, money, monthly, nextDue, parseBill, pay, readAmount } from './racuni.ts';
import { distance, mapsUrl, tripMinutes } from './put.ts';
import { spoken } from './jutro.ts';
import { gather, plan } from './notify.ts';
import { setLang } from './i18n.ts';
import type { Settings } from './store.ts';

const now = new Date(2026, 11, 29, 9, 0);
test('navike: niz se ne prekida dok današnji dan traje', () => {
  const h: Habit = { id: '1', title: 'Voda', days: ['2026-12-25', '2026-12-27', '2026-12-28'] };
  assert.equal(streak(h, now), 2); const [on] = mark([h], '1', '2026-12-29'); assert.equal(streak(on, now), 3); assert.equal(doneOn(on, '2026-12-29'), true);
  assert.deepEqual(mark([on], '1', '2026-12-29')[0].days, h.days); assert.equal(streak({ ...h, days: ['2026-12-27'] }, now), 0);
  assert.deepEqual(lastSeven(h, now).map(d => +d.on), [0, 0, 1, 0, 1, 1, 0]); assert.equal(dayNumber('2027-01-01') - dayNumber('2026-12-31'), 1);
});
test('računi: iznos, valuta i rok', () => {
  assert.deepEqual([readAmount('4.500'), readAmount('4.500,50'), readAmount('4,500.50'), readAmount('9,99'), readAmount('599')], [4500, 4500.5, 4500.5, 9.99, 599]);
  const b = (s: string) => { const r = parseBill(s, now); return r && [r.title, r.amount, r.cur, r.due, r.every]; };
  assert.deepEqual(b('struja 4.500 din 15.'), ['Struja', 4500, 'RSD', '2027-01-15', 'mesec']);
  assert.deepEqual(b('Netflix 9,99 eur svakog 5. u mesecu'), ['Netflix', 9.99, 'EUR', '2027-01-05', 'mesec']);
  assert.deepEqual(b('Osiguranje 120 € 12. marta godišnje'), ['Osiguranje', 120, 'EUR', '2027-03-12', 'godina']);
  assert.deepEqual(b('Kirija 300 evra'), ['Kirija', 300, 'EUR', '2026-12-29', 'mesec']);
  assert.deepEqual(b('Internet 2500'), ['Internet', 2500, 'RSD', '2026-12-29', 'mesec']);
  assert.equal(b('500 din'), null);
});
test('računi: minus i datum koji ne postoji se ne upisuju kao nešto drugo', () => {
  const b = (s: string) => { const r = parseBill(s, now); return r && [r.title, r.amount, r.due]; };
  for (const s of ['Struja -4500 din 15.', 'Struja −4500', '-50 € Netflix']) assert.deepEqual([b(s), billFault(s)], [null, 'iznos'], s);
  for (const s of ['Osiguranje 120 € 30. februara', 'Osiguranje 120 € 31.4.', 'Osiguranje 120 € 29.2.2027.', 'Porez 5000 din 15.13.']) assert.deepEqual([b(s), billFault(s)], [null, 'datum'], s);
  // Ovo je i dalje ispravno.
  assert.deepEqual(b('Struja - 4500 din 15.'), ['Struja', 4500, '2027-01-15']); assert.deepEqual(b('Osiguranje 120 € 28. februara'), ['Osiguranje', 120, '2027-02-28']);
  assert.deepEqual(b('E-račun 700 din 30.'), ['E-račun', 700, '2026-12-30']); assert.deepEqual(b('Kirija 300 evra 31.'), ['Kirija', 300, '2026-12-31']);
  for (const s of ['struja 4500', 'Netflix 9.99 eur 5.', 'Telefon 12,50 € 1.3.', '']) assert.equal(billFault(s), null, s);
});
test('računi: plaćen prelazi na sledeći rok, a 31. ostaje 31.', () => {
  const one: Bill = { id: '1', title: 'Kirija', amount: 300, cur: 'EUR', due: '2027-01-31', day: 31, every: 'mesec' };
  const feb = pay([one], '1'); assert.equal(feb[0].due, '2027-02-28'); assert.equal(pay(feb, '1')[0].due, '2027-03-31'); assert.equal(pay([{ ...one, due: '2026-12-31' }], '1')[0].due, '2027-01-31');
  assert.equal(pay([{ ...one, every: 'godina' }], '1')[0].due, '2028-01-31'); assert.deepEqual(pay([{ ...one, every: 'jednom' }], '1'), []); assert.equal(nextDue(31, new Date(2027, 3, 5)), '2027-04-30');
  assert.deepEqual(monthly([one, { ...one, id: '2', every: 'godina', amount: 120 }, { ...one, id: '3', cur: 'RSD', amount: 4500 }, { ...one, every: 'jednom' }]), ['4.500 RSD', '310 EUR']); assert.equal(money(1234567.5, 'RSD'), '1.234.567,50 RSD');
  const late = { ...one, due: '2026-12-20' }; assert.equal(dueSoon([one, late], now).length, 1); assert.equal(billEvents([late], now)[0].start, new Date(2026, 11, 29).getTime());
});
test('put: procena i link za mape', () => {
  const bg = { lat: 44.804, lon: 20.465 }, ns = { lat: 45.267, lon: 19.833 };
  assert.ok(Math.abs(distance(bg, ns) - 71.5) < 2); assert.equal(tripMinutes(bg, bg, 'peske'), 5); assert.equal(tripMinutes(bg, bg, 'kola'), 5); assert.ok(tripMinutes(bg, ns, 'kola') > 150); assert.equal(tripMinutes(bg, { lat: -30, lon: 100 }, 'peske'), 600);
  assert.equal(mapsUrl('Knez Mihailova 5 & x', 'prevoz'), 'https://www.google.com/maps/dir/?api=1&destination=Knez%20Mihailova%205%20%26%20x&travelmode=transit');
});
test('jutro: kratke rečenice', () => {
  const said = spoken({ name: 'Ana', now, events: [], tasks: [{ id: '1', title: 'Zubar', date: '2026-12-29', time: '12:00', done: false }, { id: '2', title: 'Hleb', date: '2026-12-29', done: false }], news: ['Prva vest', 'Druga?'] });
  assert.equal(said, 'Dobro jutro, Ana. Danas te čeka: Zubar u 12:00. Bez vremena: Hleb. Vesti: Prva vest. Druga?');
});
test('podsetnici: ranije, u zakazano vreme, kad se kreće i pred rok računa', () => {
  const s = { on: {}, times: {}, cards: { upozorenje: true } } as unknown as Settings, t = { id: '1', title: 'Zubar', date: '2026-12-29', time: '12:00', done: false, remind: [60, 1440], place: 'Bulevar 1', go: 25, mode: 'kola' as const };
  const at = (list: ReturnType<typeof plan>) => list.map(p => [new Date(p.at).getHours() * 60 + new Date(p.at).getMinutes(), p.title]).sort((a, b) => +a[0] - +b[0]);
  assert.deepEqual(at(plan(s, null, [], [t], now)), [[660, 'Zubar'], [690, 'Vreme je da kreneš'], [720, 'Zubar']]);
  const b: Bill = { id: '1', title: 'Struja', amount: 4500, cur: 'RSD', due: '2026-12-30', day: 30, every: 'mesec' };
  assert.deepEqual(at(plan(s, null, [], [], now, [], [b])), [[600, 'Sutra je rok: Struja'], [600, 'Danas je rok: Struja']]);
  const w = { fetched: 0, days: [{ key: '2026-12-29', min: 0, max: 5, code: 3, rain: 0, sunrise: 0, sunset: 0, hours: [{ t: now.getTime() + 5 * 3600e3, temp: 5, feels: 3, rain: 0, code: 3, gust: 90 }] }] };
  assert.deepEqual(plan(s, w, [], [], now).map(p => [p.title, p.at - now.getTime()]), [['Olujni vetar', 3 * 3600e3]]); assert.equal(plan({ ...s, cards: { ...s.cards, upozorenje: false } }, w, [], [], now).length, 0);
});
test('navike: cilj na nedelju ne pada zbog jednog dana', () => {
  setLang('sr'); const h: Habit = { id: '1', title: 'Trening', goal: 3, days: ['2026-12-14', '2026-12-16', '2026-12-18', '2026-12-21', '2026-12-23', '2026-12-26', '2026-12-28'] };
  assert.equal(progress(h, now), '1 od 3 ove nedelje, 2 nedelje zaredom'); assert.equal(progress({ ...h, days: ['2026-12-28'] }, now), '1 od 3 ove nedelje'); assert.equal(progress({ ...h, goal: undefined }, now), '1 dan zaredom');
});
test('podsetnici u istom minutu stižu kao jedan', () => {
  setLang('sr'); const at = now.getTime(), p = (title: string, o = {}) => ({ at, title, body: 'x', ...o });
  assert.deepEqual(gather([p('A'), { ...p('B'), at: at + 60e3 }]).length, 2); const [two] = gather([p('A'), p('B', { url: 'pregled://racuni' })]); assert.deepEqual([two.title, two.body, two.url], ['A, B', 'A: x\nB: x', 'pregled://racuni']);
  assert.equal(gather([p('A'), p('B'), p('C')])[0].title, 'A i još 2');
  const s = { on: {}, times: {}, cards: {}, tell: { racuni: false, datumi: true } } as unknown as Settings; assert.equal(plan(s, null, [], [], now, [], [{ id: '1', title: 'Struja', cur: 'RSD', due: '2026-12-30', day: 30, every: 'mesec' }]).length, 0);
});
