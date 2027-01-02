import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addGot, dueOn, type Habit, habitsWidget, mark, needText, readNeed, saidHabit, streak } from './navike.ts';
import { medals } from './danas.ts';
import { statsOf } from './statistika.ts';

const now = new Date('2027-01-06T10:00:00'), K = '2027-01-06'; // sreda
const h = (p: Partial<Habit> = {}): Habit => ({ id: '1', title: 'Čitanje', days: [], ...p });

test('kad se skupi dovoljno, dan dobija kvačicu, a oduzimanje je skida', () => {
  let l = [h({ need: 20, unit: 'strana' })];
  l = addGot(l, '1', K, 15); assert.deepEqual(l[0].days, []); assert.equal(needText(l[0], K), '15/20 strana');
  l = addGot(l, '1', K, 5); assert.deepEqual(l[0].days, [K]);
  l = addGot(l, '1', K, -5); assert.deepEqual(l[0].days, []);
  l = mark(l, '1', K); assert.equal(needText(l[0], K), '20/20 strana'); l = mark(l, '1', K); assert.equal(needText(l[0], K), '0/20 strana'); assert.deepEqual(l[0].days, []);
});
test('dani koji nisu izabrani ne prekidaju niz', () => {
  const p = h({ on: [1, 3, 5], days: ['2027-01-01', '2027-01-04'] });
  assert.equal(dueOn(p, K), true); assert.equal(dueOn(p, '2027-01-05'), false); assert.equal(streak(p, now), 2); assert.equal(streak({ ...p, on: undefined }, now), 0);
  assert.equal(streak({ ...p, days: ['2026-12-30', '2027-01-04'] }, now), 1, 'propušten petak prekida');
  const st = statsOf(p, now); assert.equal(st.best, 2); assert.equal(st.rate, 100);
  assert.equal(medals([p, h({ id: '2', days: ['2027-01-05'] })], now)[1].on, true); assert.equal(medals([p], now)[1].on, false, 'bez posla nema medalje');
  assert.deepEqual(habitsWidget([p], {} as never).list[0].w, [1, 3, 5]);
});
test('količina se čita iz teksta i iz rečenice', () => {
  assert.deepEqual(readNeed('20 strana'), { need: 20, unit: 'strana' }); assert.deepEqual(readNeed('1,5 l'), { need: 1.5, unit: 'l' }); assert.deepEqual(readNeed('8'), { need: 8 }); assert.equal(readNeed('strana'), null); assert.equal(readNeed('0'), null);
  const l = [h({ need: 20, unit: 'strana' }), h({ id: '2', title: 'Šetnja' })];
  assert.deepEqual(saidHabit('čitanje 10 strana', l), { id: '1', n: 10 }); assert.deepEqual(saidHabit('Čitanje 10', l), { id: '1', n: 10 }); assert.equal(saidHabit('čitanje 10 minuta', l), null); assert.equal(saidHabit('šetnja 10', l), null); assert.equal(saidHabit('čitanje u 10', l), null);
});
