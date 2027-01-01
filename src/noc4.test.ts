// Pakovanje, auto, garancije, disanje i njihovi podsetnici.
import assert from 'node:assert/strict';
import test from 'node:test';
import { addFill, average, type Car, dues, fits, legs, NO_CAR, parseFill, serviceLeft, spentIn, startOn } from './auto.ts';
import { at, keep, lengthOf, NO_BREATHS, roundOf } from './disanje.ts';
import { byEnd, until } from './garancije.ts';
import { addItem, newTrip, packed, tickItem, unpack } from './pak.ts';
import { soon } from './rokovi.ts';

const now = new Date('2027-01-04T11:20:00');
test('pakovanje: broj komada po danima, bez duplih stvari', () => {
  const t = newTrip('', 4, ['more', 'strano'], 1), n = (q: string) => t.items.find(i => i.t === q)?.n; assert.equal(t.name, 'Put'); assert.equal(n('Majice'), 5); assert.equal(n('Pantalone'), 2); assert.equal(n('Pasoš'), undefined); assert.ok(t.items.some(i => i.t === 'Pasoš') && t.items.some(i => i.t === 'Kupaći kostim'));
  assert.equal(newTrip('x', 30, [], 1).items.find(i => i.t === 'Čarape')!.n, 8); assert.equal(new Set(t.items.map(i => i.t)).size, t.items.length);
  let v = { list: [t] }; v = addItem(v, '1', '3 knjige', 9); v = addItem(v, '1', 'KNJIGE', 10); assert.deepEqual(v.list[0].items.at(-1), { id: '9', t: 'Knjige', g: 'Ostalo', n: 3 }); assert.equal(v.list[0].items.length, t.items.length + 1);
  v = tickItem(v, '1', '9'); assert.equal(packed(v.list[0]), 1); v = tickItem(v, '1', '9'); assert.equal(packed(v.list[0]), 0); assert.equal(packed(unpack(tickItem(v, '1', '9'), '1').list[0]), 0);
});
test('auto: sipanje iz rečenice, potrošnja i trošak', () => {
  assert.deepEqual(parseFill('45,5 l 8.500 din 123.450 km', 'RSD'), { km: 123450, l: 45.5, sum: 8500, cur: 'RSD' }); assert.deepEqual(parseFill('123450km 40l 60 eur', 'RSD'), { km: 123450, l: 40, sum: 60, cur: 'EUR' }); assert.deepEqual(parseFill('40 litara 1200 km', 'RSD'), { km: 1200, l: 40 }); assert.equal(parseFill('sipao 40 l', 'RSD'), null); assert.equal(parseFill('100 km', 'RSD'), null);
  let v: Car = NO_CAR; for (const [km, l, sum] of [[1000, 30, 6000], [1500, 35, 7000], [2000, 30, 6000]]) v = addFill(v, { km, l, sum, cur: 'RSD' }, now);
  assert.deepEqual(legs(v).map(q => q.per), [7, 6]); assert.deepEqual(average(v), { per: 6.5, cost: { n: 1300, cur: 'RSD' } }); assert.equal(average(NO_CAR), null); assert.equal(fits(v, 1999), false); assert.deepEqual(spentIn(v, '2027-01'), [{ cur: 'RSD', n: 19000 }]);
  assert.equal(serviceLeft({ ...v, service: { km: 0, every: 10000 } }), 8000); assert.equal(serviceLeft(v), null);
  assert.deepEqual(dues({ ...v, due: { osiguranje: '2027-03-01', registracija: '2027-01-01' } }, now).map(q => [q.k, q.left]), [['registracija', -3], ['osiguranje', 56]]); assert.equal(startOn('2027-03-01', now), '2027-02-15'); assert.equal(startOn('2027-01-08', now), '2027-01-04');
});
test('garancije: kraj meseca i redosled', () => {
  assert.equal(until({ from: '2026-08-31', months: 6 }), '2027-02-28'); assert.equal(until({ from: '2025-01-15', months: 24 }), '2027-01-15');
  assert.deepEqual(byEnd({ list: [{ id: 'a', title: 'A', from: '2020-01-01', months: 12 }, { id: 'b', title: 'B', from: '2026-01-01', months: 24 }, { id: 'c', title: 'C', from: '2025-02-01', months: 24 }] }, now).map(q => q.w.id), ['c', 'b', 'a']);
});
test('disanje: koraci idu redom i traje ceo broj krugova', () => {
  assert.deepEqual([0, 3900, 4000, 9900, 10000].map(t => at('mirno', t)).map(q => [q.step, q.left, q.big]), [[0, 4, true], [0, 1, true], [2, 6, false], [2, 1, false], [0, 4, true]]); assert.equal(at('san', 5000).step, 1);
  for (const p of ['mirno', 'kvadrat', 'san'] as const) assert.equal(lengthOf(p, 2) % (roundOf(p) * 1000), 0);
  assert.equal(keep(NO_BREATHS, 10e3, now), NO_BREATHS); assert.deepEqual(keep(keep(NO_BREATHS, 60e3, now), 60e3, now).days, { '2027-01-04': 120 });
});
test('podsetnici: dve nedelje i dva dana pre roka auta, mesec pre kraja garancije', () => {
  const v = { car: { ...NO_CAR, due: { registracija: '2027-01-20' } }, warranties: { list: [{ id: 'a', title: 'Frižider', from: '2025-02-10', months: 24 }] } };
  assert.deepEqual(soon(v, now).map(p => [p.at, p.title, p.url]), [[new Date('2027-01-06T10:00').getTime(), 'Auto: Registracija', 'pregled://auto'], [new Date('2027-01-18T10:00').getTime(), 'Auto: Registracija', 'pregled://auto'], [new Date('2027-01-11T10:00').getTime(), 'Garancija: Frižider', 'pregled://garancije']]);
  assert.deepEqual(soon(v, now, { auto: false, garancije: false }), []);
});
