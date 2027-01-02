import assert from 'node:assert/strict';
import { test } from 'node:test';
import { basket, cleanItems, dropRecipe, NO_MENU, planned, putOn, saveRecipe } from './meni.ts';
import { dueThings, mark, nextDay, since, sorted } from './poslednji.ts';
import { aim, begin, hoursOf, lessonEvents, lessonsOn, monthSum, parseLesson, type School, shiftEvents, shiftOn, swapDay, weekNo } from './smene.ts';

const now = new Date(2027, 0, 1, 12, 0), D = '2027-01-01'; // petak
test('smene: obrazac, zamena i događaji', () => {
  let v = begin('dvanaest', now, s => s); const row = (n: number) => Array.from({ length: n }, (_, i) => shiftOn(v, `2027-01-0${i + 1}`)?.id ?? '-').join(''); assert.equal(row(6), 'an--an'); assert.equal(shiftOn(v, '2026-12-31'), null);
  assert.equal(hoursOf(v.list[1]), 12); const e = shiftEvents(v, now, 3); assert.deepEqual(e.map(q => q.id), ['s2027-01-01', 's2027-01-02']); assert.equal(e[1].end, new Date(2027, 0, 3, 7).getTime());
  v = swapDay(v, D); assert.equal(shiftOn(v, D)?.id, 'n'); v = swapDay(v, D); assert.equal(shiftOn(v, D), null); v = swapDay(v, D); assert.deepEqual(v.swap, {}); assert.equal(shiftOn(aim(v, 1, now), D)?.id, 'n');
  const m = monthSum(begin('stalna', now, s => s), 2027, 0); assert.deepEqual([m.hours, m.free, m.by[0].n], [21 * 8, 10, 21]); assert.equal(begin('tri', now, s => s).start, '2026-12-28'); assert.deepEqual(shiftEvents({ ...v, show: false }, now), []);
});
test('časovi: red, A i B nedelja, raspust', () => {
  assert.deepEqual(parseLesson('pon 8:00-8:45 matematika, kabinet 12'), { title: 'Matematika', day: 1, from: '08:00', to: '08:45', room: 'kabinet 12' }); assert.deepEqual(parseLesson('četvrtak 10.15 fizika B'), { title: 'Fizika', day: 4, from: '10:15', to: '11:00', week: 1 }); assert.deepEqual(parseLesson('9-10 hemija', 2), { title: 'Hemija', day: 2, from: '09:00', to: '10:00' });
  for (const q of ['matematika', '9-10 hemija', 'pon 25:00 x', 'pon 10-9 x']) assert.equal(parseLesson(q), null, q);
  const v: School = { show: true, list: [{ id: '1', title: 'A', day: 5, from: '09:00', to: '09:45', week: weekNo({ list: [], show: true }, D) }, { id: '2', title: 'B', day: 5, from: '08:00', to: '08:45' }] }; assert.deepEqual(lessonsOn(v, D).map(l => l.id), ['2', '1']); assert.deepEqual(lessonsOn(v, '2027-01-08').map(l => l.id), ['2']); assert.deepEqual(lessonsOn({ ...v, flip: true }, D).map(l => l.id), ['2']); assert.equal(lessonEvents({ ...v, off: D }, now).length, 1);
});
test('meni: spisak sabira količine', () => {
  let v = saveRecipe(NO_MENU, { id: '1', name: 'Palačinke', items: cleanItems('300 g brašna\n2 jaja, 0,5 l mleka; so') }); v = saveRecipe(v, { id: '2', name: 'Pita', items: ['0,8 kg brašna', '3 jaja', 'So'] }); assert.deepEqual(v.recipes[0].items, ['300 g brašna', '2 jaja', '0,5 l mleka', 'so']);
  v = putOn(putOn(v, D, '1', now), '2027-01-03', '2', now); assert.deepEqual(basket(planned(v, now)), ['1,1 kg brašna', '5 jaja', '500 ml mleka', 'so']); assert.deepEqual(putOn(v, D, '1', now).plan, { '2027-01-03': ['2'] }); assert.deepEqual(dropRecipe(v, '2').plan, { [D]: ['1'] });
});
test('poslednji put: prošlo, rok i red', () => {
  let v = { list: [{ id: 'a', title: 'Filter', every: 30, log: ['2026-11-01', '2026-11-30'] }, { id: 'b', title: 'Zubar', every: 180, log: ['2026-12-01'] }, { id: 'c', title: 'Kosa', every: 0, log: [] }] }; assert.deepEqual(since(v.list[0], now), { ago: 32, left: -2, usual: 29 }); assert.deepEqual(sorted(v, now).map(q => q.t.id), ['a', 'b', 'c']); assert.equal(dueThings(v, now).length, 1); assert.equal(nextDay(v.list[0], now), D);
  v = mark(v, 'a', D); assert.equal(since(v.list[0], now).ago, 0); assert.equal(dueThings(v, now).length, 0); assert.deepEqual(mark(v, 'a', D).list[0].log, ['2026-11-01', '2026-11-30']);
});
