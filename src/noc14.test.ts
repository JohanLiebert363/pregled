// Radno vreme i štednja na koverte.
import assert from 'node:assert/strict';
import test from 'node:test';
import { arrive, add, leave, long, minutes, monthOf, NO_WORK, overlaps, parseTurn, report, rest, running } from './radno.ts';
import { draw, fill, goalOf, savedOf, type Saver, stepFor, worth } from './stednja.ts';
import { COUNTS } from './words.ts';

const now = new Date(2027, 0, 4, 12), at = (d: number, h: number, m = 0) => new Date(2027, 0, d, h, m).getTime();
test('radno vreme: dugme, pauza i odlazak', () => {
  let v = arrive(NO_WORK, at(4, 8)); assert.equal(arrive(v, at(4, 9)), v); v = rest(v, at(4, 10)); assert.equal(minutes(running(v)!, at(4, 11)), 120); v = rest(v, at(4, 10, 30)); assert.equal(running(v)!.pause, 30); assert.equal(minutes(running(v)!, at(4, 12)), 210);
  v = leave(rest(v, at(4, 15)), at(4, 16)); assert.equal(running(v), undefined); assert.equal(v.list[0].pause, 90); assert.equal(v.list[0].rest, undefined); assert.equal(minutes(v.list[0], 0), 390);
});
test('radno vreme: upis rukom', () => {
  assert.deepEqual(parseTurn('8-16:30', now), { from: at(4, 8), to: at(4, 16, 30), pause: 0 }); assert.deepEqual(parseTurn('juče 22-6 pauza 30', now), { from: at(3, 22), to: at(4, 6), pause: 30 }); assert.deepEqual(parseTurn('3.1. 8:00-16:00 30', now), { from: at(3, 8), to: at(3, 16), pause: 30 });
  assert.equal(new Date(parseTurn('30.12. 8-16', now)!.from).getFullYear(), 2026); for (const bad of ['', 'danas', '8', '25-30', '8-8', 'sastanak 8-16', '31.2. 8-16', '8-9 pauza 90']) assert.equal(parseTurn(bad, now), null, bad);
  let v = add(NO_WORK, parseTurn('juče 8-18', now)!, 'a'); assert.equal(overlaps(v, parseTurn('juče 17-19', now)!, at(4, 12)), true); assert.equal(overlaps(v, parseTurn('juče 18-19', now)!, at(4, 12)), false); v = add(v, parseTurn('2.1. 8-14', now)!, 'b'); v = { ...v, rate: 10, cur: 'EUR' };
  const m = monthOf(v, now); assert.deepEqual([m.min, m.days, m.over, m.sum], [960, 2, 0, 160]); assert.equal(monthOf(v, now, 1).days, 0); assert.equal(monthOf(arrive(v, at(4, 11)), now).over, 0); assert.match(report(v, m, 'X', at(4, 12)), /^X\n2\. januar: 08:00 – 14:00, 6 h\n3\. januar.*10 h\n\nUkupno: 16 h\n160 EUR$/); assert.deepEqual([long(90), long(-30), long(0)], ['1 h 30 min', '−0 h 30 min', '0 h']);
});
test('štednja: zbir, izvlačenje i korak', () => {
  const s: Saver = { id: 'a', title: 'More', n: 52, step: 1, grow: true, cur: 'EUR', done: {} }; assert.equal(goalOf(s), 1378); assert.equal(goalOf({ ...s, grow: false, step: 20 }), 1040); let v = fill({ list: [s] }, 'a', 10, 'd'); v = fill(v, 'a', 52, 'd'); assert.equal(savedOf(v.list[0]), 62); v = fill(v, 'a', 10, 'd'); assert.equal(savedOf(v.list[0]), 52); assert.equal(fill(v, 'a', 53, 'd').list[0], v.list[0]);
  for (const [goal, n, grow] of [[1000, 52, true], [1000, 100, true], [500, 20, false], [99, 30, false], [150000, 52, true], [7, 100, true]] as const) { const step = stepFor(goal, n, grow); assert.ok(goalOf({ n, step, grow }) >= goal && goalOf({ n, step, grow }) <= goal * 1.6, `${goal} ${n} ${step}`); }
  const almost = { ...s, n: 20, done: Object.fromEntries(Array.from({ length: 19 }, (_, i) => [i + 1, 'd'])) }; assert.equal(draw(almost, () => 0.99), 20); assert.equal(draw({ ...almost, done: { ...almost.done, 20: 'd' } }), null); assert.equal(draw(s, () => 0.999, 5), 5); assert.equal(worth({ step: 2.5, grow: true }, 3), 7.5);
});
test('broj kartica ima prevod', () => { assert.equal(COUNTS.kartica.length, 3); });
