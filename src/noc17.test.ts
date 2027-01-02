import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MOST_PINS, PACKS, pinned } from './alati.ts';
import { type Baby, between, days, drop, nap, NO_BABY, note, shift, side, sumOf } from './beba.ts';
import { did, NO_PETS, nextCare, type Pets, readKg, upcoming, weigh } from './ljubimci.ts';
import { soon } from './rokovi.ts';

const at = (d: number, h: number, m = 0) => new Date(2027, 0, d, h, m).getTime(), now = new Date(2027, 0, 4, 12);
test('beba: obroci, strana na redu i san preko ponoći', () => {
  let v: Baby = note(note(NO_BABY, 'leva', at(4, 6)), 'flasica', at(4, 9), 120); assert.equal(side(v), 'desna'); assert.equal(side(NO_BABY), null); assert.equal(v.ml, 120); v = note(note(v, 'mokra', at(4, 9, 10)), 'puna', at(4, 10));
  v = nap(nap(v, at(3, 23)), at(4, 1, 30)); assert.equal(v.sleep, null); assert.equal(sumOf(v, '2027-01-03', now.getTime()).sleep, 60); const d = sumOf(v, '2027-01-04', now.getTime()); assert.deepEqual(d, { meals: 2, ml: 120, wet: 1, full: 1, sleep: 90 });
  assert.equal(nap(nap(NO_BABY, at(4, 1)), at(4, 1) + 3e4).list.length, 0); assert.equal(nap(nap(NO_BABY, at(1, 1)), at(4, 1)).list.length, 0); assert.equal(sumOf(nap(NO_BABY, at(4, 11)), '2027-01-04', now.getTime()).sleep, 60);
  const e = v.list.find(q => q.k === 'puna')!; assert.equal(shift(v, e, 10).list.find(q => q.k === 'puna')!.t, at(4, 9, 50)); assert.equal(drop(v, e).list.length, v.list.length - 1); assert.deepEqual(days(v, now).map(q => q.k), ['2027-01-04', '2027-01-03']);
  assert.equal(between(v, now.getTime()), null); let m: Baby = NO_BABY; for (const h of [2, 5, 8, 11]) m = note(m, 'leva', at(4, h)); assert.equal(between(m, now.getTime()), 180);
});
test('ljubimci: sledeći put, podsetnik i težina', () => {
  let v: Pets = { list: [{ id: 'a', name: 'Maza', kind: 'macka', care: {}, kg: [] }] }; assert.deepEqual(upcoming(NO_PETS, now), []); v = did(did(v, 'a', 'buve', '2026-12-10'), 'a', 'vakcina', '2026-01-01');
  assert.equal(nextCare(v.list[0].care.buve!), '2027-01-09'); assert.deepEqual(upcoming(v, now).map(q => [q.k, q.left]), [['vakcina', -3], ['buve', 5]]); assert.deepEqual(soon({ pets: v }, now).map(q => [q.title, new Date(q.at).getDate()]), [['Maza: Protiv buva i krpelja', 6], ['Maza: Protiv buva i krpelja', 9]]);
  v = weigh(weigh(v, 'a', '2027-01-04', 4.2), 'a', '2027-01-04', 4.3); assert.deepEqual(v.list[0].kg, [{ d: '2027-01-04', v: 4.3 }]); assert.equal(readKg('4,25 kg'), 4.25); for (const bad of ['', '0', '300', 'teška']) assert.equal(readKg(bad), null);
});
test('gotov izbor: najviše šest, i svaki alat postoji', () => { for (const p of PACKS) { assert.ok(p.tools.length <= MOST_PINS, p.name); assert.equal(pinned(p.tools).length, p.tools.length, p.name); } });
