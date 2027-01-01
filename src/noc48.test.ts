import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setLang, tr } from './i18n.ts';
import { dropPlan, type GymPlan, lastDay, oneMax, planNow, planState, plates, putPlan, READY, target } from './teretana.ts';
import { type Log, MOVES, NO_LOG, putSets } from './trening.ts';

const now = new Date(2027, 0, 4, 18), T = '2027-01-04', P: GymPlan = { id: 'a', name: 'Noge', steps: [{ id: 'cucanj', s: 2, n: 8 }, { id: 'iskorak', s: 2, n: 10 }] }, Q: GymPlan = { id: 'b', name: 'Ruke', steps: [{ id: 'biceps', s: 3, n: 12 }] };
const s = (kg: number, n: number) => ({ kg, n });
test('dokle se stiglo i šta je sledeće', () => {
  let l: Log = putPlan(NO_LOG, P); assert.deepEqual(planState(P, l, T), { rows: [{ ...P.steps[0], done: 0 }, { ...P.steps[1], done: 0 }], done: 0, all: 4, next: 'cucanj' });
  l = putSets(l, T, 'cucanj', [s(60, 8), s(60, 8), s(60, 8)]); const q = planState(P, l, T); assert.deepEqual([q.done, q.next], [2, 'iskorak']); assert.equal(l.plans?.length, 1);
  assert.equal(planState({ ...P, steps: [...P.steps, { id: 'obrisana', s: 3, n: 3 }] }, l, T).all, 4);
});
test('danas je na redu plan koji najduže čeka, osim ako je neki započet', () => {
  let l: Log = putPlan(putPlan(NO_LOG, P), Q); l = putSets(l, '2027-01-02', 'cucanj', [s(60, 8)]); assert.equal(lastDay(P, l), '2027-01-02'); assert.equal(planNow(l, now)?.id, 'b'); l = putSets(l, T, 'iskorak', [s(20, 10)]); assert.equal(planNow(l, now)?.id, 'a'); assert.equal(planNow(dropPlan(dropPlan(l, 'a'), 'b'), now), null);
});
test('predlog težine, procena i tegovi', () => {
  const l = putSets(NO_LOG, '2027-01-02', 'cucanj', [s(60, 8), s(60, 9)]); assert.deepEqual(target(l, 'cucanj', T, P.steps[0]), { set: s(62.5, 8), up: true }); assert.equal(target(l, 'cucanj', T, { id: 'cucanj', s: 3, n: 8 })?.up, false); assert.equal(target(l, 'benc', T, P.steps[0]), null);
  assert.equal(oneMax([s(60, 10), s(70, 1)]), 80); assert.equal(oneMax([s(20, 20), s(0, 10)]), null); assert.deepEqual(plates(72.5), [25, 1.25]); assert.deepEqual(plates(20), []); assert.equal(plates(61), null); assert.equal(plates(15), null);
});
test('gotovi planovi imaju poznate vežbe i prevode', () => { const ids = MOVES.map(m => m.id); for (const r of READY) for (const q of r.steps) assert.ok(ids.includes(q.id), q.id); for (const l of ['en', 'de', 'hu'] as const) { setLang(l); for (const r of READY) assert.notEqual(tr(r.name), r.name); } setLang('sr'); });
