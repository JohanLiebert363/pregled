import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addGot, amounts, type Habit, inMonth, lastMonths, mark } from './navike.ts';

const now = new Date(2027, 0, 4, 11, 20), h = (p: Partial<Habit>): Habit => ({ id: 'a', title: 'Čitanje', days: [], ...p });
test('stari dan se ispravlja i vraća', () => {
  const a = mark([h({ days: ['2027-01-02'] })], 'a', '2026-11-20'); assert.deepEqual(a[0].days, ['2026-11-20', '2027-01-02']); assert.deepEqual(mark(a, 'a', '2026-11-20')[0].days, ['2027-01-02']);
});
test('količina se upisuje i za stari dan, a kvačica dolazi kad je dosta', () => {
  let l = addGot([h({ need: 20, unit: 'strana' })], 'a', '2026-12-10', 15); assert.deepEqual(l[0].days, []); l = addGot(l, 'a', '2026-12-10', 5); assert.deepEqual(l[0].days, ['2026-12-10']); assert.deepEqual(inMonth(l[0], 2026, 11), { days: 1, sum: 20 }); assert.deepEqual(addGot(l, 'a', '2026-12-10', -5)[0].days, []);
});
test('količine starije od 60 dana ostaju', () => {
  const got = Object.fromEntries(Array.from({ length: 100 }, (_, i) => [new Date(Date.UTC(2026, 8, 1 + i)).toISOString().slice(0, 10), 3])); const l = addGot([h({ need: 20, got })], 'a', '2027-01-04', 5); assert.equal(Object.keys(l[0].got!).length, 101);
});
test('meseci i poslednjih četrnaest dana', () => {
  const q = h({ days: ['2026-08-31', '2026-11-20', '2026-12-31', '2027-01-04'] }); assert.deepEqual(lastMonths(q, now).map(d => [d.m, d.n]), [[7, 1], [8, 0], [9, 0], [10, 1], [11, 1], [0, 1]]);
  const d = amounts(h({ need: 20, got: { '2027-01-03': 7 }, days: ['2027-01-04'] }), now); assert.equal(d.length, 14); assert.deepEqual(d.slice(-3).map(q => q.n), [0, 7, 20]);
});
