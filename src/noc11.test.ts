// Putovanja, pokloni i merenja.
import assert from 'node:assert/strict';
import test from 'node:test';
import { waiting } from './alati.ts';
import type { Special } from './dates.ts';
import { addReading, bars, meanOf, NO_READINGS, parseReading, report, show, urgent } from './merenja.ts';
import { addGift, dateFor, type Gifts, NO_GIFTS, parseGift, people, step, toBuy } from './pokloni.ts';
import { daysOfTrip, parsePaid, parseStop, perDay, sorted, span, spent, type Trip, tripEvents, whenOf } from './putovanja.ts';
import { soon } from './rokovi.ts';

const now = new Date(2027, 0, 4, 12), at = (d: number, h = 12) => new Date(2027, 0, d, h);
const trip: Trip = { id: 'a', title: 'Beč', from: '2027-01-08', to: '2027-01-10', cur: 'EUR', budget: 300, plan: [], paid: [] };
test('put: dani, pomeranje, gde smo i budžet', () => {
  assert.deepEqual(daysOfTrip(trip), ['2027-01-08', '2027-01-09', '2027-01-10']); assert.equal(daysOfTrip({ from: '2027-03-27', to: '2027-03-29' }).length, 3); // letnje vreme
  assert.equal(span(trip, { from: '2027-01-20' }).to, '2027-01-20'); assert.equal(span(trip, { to: '2027-01-02' }).from, '2027-01-02');
  assert.deepEqual([whenOf(trip, now), whenOf(trip, at(9)), whenOf(trip, at(11))], [{ kind: 'pre', n: 4 }, { kind: 'sad', n: 2, of: 3 }, { kind: 'posle' }]);
  assert.deepEqual(parsePaid('večera 25', 'EUR'), { t: 'Večera', n: 25 }); assert.deepEqual(parsePaid('25 večera', 'EUR'), { t: 'Večera', n: 25 }); assert.equal(parsePaid('večera 2500 din', 'EUR'), 'valuta'); assert.equal(parsePaid('večera', 'EUR'), null);
  const t = { ...trip, paid: [{ id: '1', t: 'A', n: 60 }] }; assert.equal(spent(t), 60); assert.deepEqual([perDay(t, now), perDay(t, at(9)), perDay(t, at(11)), perDay({ ...t, budget: 50 }, now)], [80, 120, null, 0]);
  assert.deepEqual(parseStop('u 10h muzej', '2027-01-09', now), { d: '2027-01-09', t: 'Muzej', time: '10:00' }); assert.equal(parseStop('  ', '2027-01-09', now), null);
  const e = tripEvents({ list: [{ ...trip, plan: [{ id: 'q', d: '2027-01-09', t: 'Muzej', time: '10:00' }, { id: 'w', d: '2027-01-09', t: 'Šetnja' }] }] }, now); assert.equal(e.length, 1); assert.equal(e[0].start, at(9, 10).getTime()); assert.equal(e[0].place, 'Beč');
  assert.deepEqual(sorted({ list: [{ ...trip, id: 's', from: '2026-01-01', to: '2026-01-02' }, { ...trip, id: 'k', from: '2027-05-01', to: '2027-05-02' }, trip] }, now).map(q => q.id), ['a', 'k', 's']);
});
const dates: Special[] = [{ id: '1', title: 'Anin rođendan', md: '01-15', yearly: true }, { id: '2', title: 'Rođendan Ivana', md: '01-06', yearly: true }];
test('pokloni: ime, datum i šta još treba kupiti', () => {
  assert.deepEqual(parseGift('ana: crveni šal 2000', 'RSD'), { who: 'Ana', what: 'Crveni šal', sum: 2000, cur: 'RSD' }); assert.equal(parseGift('crveni šal', 'RSD'), null);
  assert.equal(dateFor('Ana', dates, now)?.days, 11); assert.equal(dateFor('Ivan', dates, now)?.days, 2); assert.equal(dateFor('Iva', dates, now), null); assert.equal(dateFor('Marko', dates, now), null);
  let v: Gifts = addGift(NO_GIFTS, parseGift('Ana: šal', 'RSD')!, now); v = addGift(v, parseGift('ana: knjiga', 'RSD')!, at(5)); assert.deepEqual(people(v, dates, now).map(p => [p.who, p.list.length]), [['Ana', 2]]); assert.equal(toBuy(v, dates, now).length, 1);
  const id = v.list[0].id; v = step(v, id, now); assert.equal(v.list[0].got, 'kupljen'); assert.equal(toBuy(v, dates, now).length, 0); v = step(v, id, now); assert.deepEqual([v.list[0].got, v.list[0].y], ['dat', 2027]); v = step(v, id, now); assert.deepEqual([v.list[0].got, v.list[0].y], [undefined, undefined]);
  const s = soon({ gifts: v, dates, travels: { list: [trip] } }, now); assert.deepEqual(s.map(q => [q.url, new Date(q.at).getDate(), new Date(q.at).getHours()]), [['pregled://pokloni', 5, 10], ['pregled://putovanja', 7, 18]]); assert.deepEqual(soon({ gifts: v, dates, travels: { list: [trip] } }, now, { pokloni: false, putovanja: false }), []);
  const w = waiting({ decks: { decks: [] } as never, things: { list: [] }, fasts: { now: null, log: [] } as never, menu: { recipes: [], plan: {} } as never, gifts: v, dates, travels: { list: [trip] } }, now); assert.deepEqual(w.map(q => q.win), ['putovanja', 'pokloni']);
});
test('merenja: čitanje, prosek i hitno', () => {
  assert.deepEqual(parseReading('130/85 72 posle kafe', 'pritisak'), { k: 'pritisak', a: 130, b: 85, p: 72, n: 'posle kafe' }); assert.deepEqual(parseReading('130 na 85', 'pritisak'), { k: 'pritisak', a: 130, b: 85 }); assert.deepEqual(parseReading('130/85, puls 72', 'pritisak'), { k: 'pritisak', a: 130, b: 85, p: 72 });
  for (const bad of ['85/130', '13/8', 'dobro', '130', '1300/85']) assert.equal(parseReading(bad, 'pritisak'), null, bad);
  assert.deepEqual(parseReading('5,6 pre jela', 'secer'), { k: 'secer', a: 5.6, n: 'pre jela' }); assert.equal(parseReading('101 mg', 'secer')?.a, 5.6); assert.equal(parseReading('101', 'secer')?.a, 5.6); assert.equal(parseReading('37.2', 'temp')?.a, 37.2); assert.equal(parseReading('37,2 °C', 'temp')?.n, undefined); assert.equal(parseReading('372', 'temp'), null);
  let v = NO_READINGS; for (const [d, t] of [[1, '120/80 60'], [2, '130/90'], [3, '140/85']] as const) v = addReading(v, parseReading(t, 'pritisak')!, at(d)); assert.deepEqual(meanOf(v, 'pritisak', 7, now), { text: '130/85', n: 3 }); assert.equal(meanOf(v, 'secer', 7, now), null);
  const b = bars(v, 'pritisak'); assert.equal(b.length, 3); assert.ok(b.every(q => q.from >= 0 && q.from + q.size <= 1)); assert.match(report(v, 'pritisak', now), /130\/85[\s\S]*140\/85[\s\S]*120\/80, puls 60/); assert.equal(show(v.list[0]), '120/80');
  const u = (t: string, k: 'pritisak' | 'secer' | 'temp') => !!urgent({ ...parseReading(t, k)!, at: 0 }); assert.deepEqual([u('180/100', 'pritisak'), u('179/119', 'pritisak'), u('3,8', 'secer'), u('5', 'secer'), u('17', 'secer'), u('40', 'temp'), u('38', 'temp')], [true, false, true, false, true, true, false]);
});
