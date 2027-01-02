import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fresh, habitTaps, keyFrom, shopTaps, tickHabits, tickShop } from './dodiri.ts';
import { dayNumber, type Habit } from './navike.ts';
import { shopWidget } from './alatiWidget.ts';

const K = '2027-01-04', n = dayNumber(K), b = (id: string, done = false) => ({ id, title: id, done });
test('kvačice sa widgeta se čitaju i kad su podaci pokvareni', () => {
  assert.deepEqual(shopTaps('{"list":["Hleb"],"done":{"a":5,"b":"x"}}'), { a: 5 }); for (const s of [null, '', '{', '[]', '{"done":[1]}', 'null']) { assert.deepEqual(shopTaps(s), {}); assert.deepEqual(habitTaps(s), {}); }
  assert.deepEqual(habitTaps(`{"tap":{"h":[${n},1,9],"g":[1]}}`), { h: [n, 1, 9] }); assert.equal(keyFrom(n), K);
});
test('spiskovi dobijaju kvačicu, a isti spisak ostaje kad nema promene', () => {
  const l = [b('a'), b('b', true), b('c')]; assert.deepEqual(tickShop(l, { a: 5, b: 5 }).map(q => q.done), [true, true, false]); assert.deepEqual(tickShop(l, { b: -6 }).map(q => q.done), [false, false, false]); assert.equal(tickShop(l, { b: 5, z: 1 }), l);
  const h: Habit[] = [{ id: 'h', title: 'Šetnja', days: [] }, { id: 'g', title: 'Čitanje', days: [K], need: 20, got: { [K]: 20 } }];
  assert.deepEqual(tickHabits(h, { h: [n, 1, 1], g: [n, 0, 1] }).map(q => q.days), [[K], []]); assert.equal(tickHabits(h, { h: [n, 0, 1], g: [n, 1, 1] }), h); const t = tickHabits([{ ...h[0], need: 8 }], { h: [n, 1, 1] }); assert.equal(t[0].got![K], 8);
});
test('isti dodir se prenosi jednom', () => { const seen = new Set<string>(); assert.deepEqual(fresh({ a: 5 }, seen, 'k'), { a: 5 }); assert.deepEqual(fresh({ a: 5, b: 6 }, seen, 'k'), { b: 6 }); assert.deepEqual(fresh({ a: -7 }, seen, 'k'), { a: -7 }); });
test('svaka stavka na widgetu zna koja je', () => { const w = shopWidget([b('x'), b('y', true), b('z')], true); assert.deepEqual([w.list, w.ids], [['x', 'z'], ['x', 'z']]); });
