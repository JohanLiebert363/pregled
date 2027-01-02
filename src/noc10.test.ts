// Plan nedelje, skorije otvarani alati i pitanje dana u dnevniku.
import assert from 'node:assert/strict';
import test from 'node:test';
import { lately, TOOLS } from './alati.ts';
import type { Task } from './brief.ts';
import { asks, QUESTIONS } from './dnevnik.ts';
import { behind, daysOf, pastWeeks, setAims, thisMonday, tick, timeToPlan, type Weeks, weekStart } from './nedelja.ts';

const T = (id: string, date: string, o: Partial<Task> = {}): Task => ({ id, title: id, date, done: false, ...o });
test('plan nedelje: od petka se planira sledeća', () => {
  const at = (d: number, h = 12) => new Date(2027, 0, d, h); // 4. januar je ponedeljak
  assert.deepEqual([4, 7, 8, 10].map(d => weekStart(at(d))), ['2027-01-04', '2027-01-04', '2027-01-11', '2027-01-11']); assert.equal(thisMonday(at(10)), '2027-01-04'); assert.deepEqual(daysOf('2027-01-04', at(7)), ['2027-01-07', '2027-01-08', '2027-01-09', '2027-01-10']); assert.equal(daysOf('2027-01-11', at(10)).length, 7);
  const l = [T('juce', '2027-01-06'), T('danas', '2027-01-07'), T('gotovo', '2027-01-05', { done: true }), T('stalno', '2027-01-01', { every: [1] })]; assert.deepEqual(behind(l, '2027-01-04', at(7)).map(t => t.id), ['juce']); assert.deepEqual(behind(l, '2027-01-11', at(8)).map(t => t.id), ['danas', 'juce']);
  let v: Weeks = setAims({}, '2027-01-04', [{ t: 'A', done: false }, { t: 'B', done: false }, { t: 'C', done: false }, { t: 'D', done: false }]); assert.equal(v['2027-01-04'].length, 3); v = tick(v, '2027-01-04', 1); assert.equal(v['2027-01-04'][1].done, true); assert.deepEqual(setAims(v, '2027-01-04', []), {});
  assert.deepEqual([timeToPlan(v, at(10, 17)), timeToPlan(v, at(10, 9)), timeToPlan({}, at(10, 17)), timeToPlan(setAims(v, '2027-01-11', [{ t: 'x', done: false }]), at(10, 17))], [true, false, false, false]); assert.deepEqual(pastWeeks(v, at(12)).map(([k]) => k), ['2027-01-04']);
});
test('skorije: najnovije prvo, bez ponavljanja i nepoznatih', () => {
  assert.deepEqual(lately(['voda', 'post'], 'post'), ['post', 'voda']); assert.deepEqual(lately(['voda'], 'alati'), ['voda']); let l = [] as ReturnType<typeof lately>; for (const t of TOOLS.slice(0, 9)) l = lately(l, t[0]); assert.equal(l.length, 4); assert.equal(l[0], TOOLS[8][0]);
});
test('pitanje dana: isto ceo dan, a drugo sutra', () => { assert.equal(asks('2027-01-04'), asks('2027-01-04')); assert.notEqual(asks('2027-01-04'), asks('2027-01-05')); assert.equal(new Set(QUESTIONS).size, QUESTIONS.length); });
