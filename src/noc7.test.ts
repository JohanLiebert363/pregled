// Ostava, ocene, pismo sebi i odluka.
import assert from 'node:assert/strict';
import test from 'node:test';
import { average, needed, NO_GRADES, overall, setScale, studyDays, type Subject, toExam, withNext } from './ocene.ts';
import { HUES, MOST, parseWheel, slice, spinTo, topOf } from './odluka.ts';
import { addFood, byDate, endings, NO_PANTRY, parseFood, useUp } from './ostava.ts';
import { type Letters, monthsOn, opened, ready, sealed } from './pismo.ts';
import { soon } from './rokovi.ts';

const now = new Date('2027-01-04T11:20:00');
test('ostava: rok iz rečenice, redosled i bačeno', () => {
  const p = (s: string) => parseFood(s, now); assert.deepEqual(p('mleko do petka'), { title: 'Mleko', until: '2027-01-08' }); assert.deepEqual(p('jogurt do 12.1.'), { title: 'Jogurt', until: '2027-01-12' }); assert.deepEqual(p('pavlaka za 3 dana'), { title: 'Pavlaka', until: '2027-01-07' }); assert.deepEqual(p('mleko do sutra'), { title: 'Mleko', until: '2027-01-05' }); assert.deepEqual(p('pirinač'), { title: 'Pirinač' }); assert.equal(p('do petka'), null); assert.equal(p(' '), null);
  let v = addFood(NO_PANTRY, p('pirinač')!, 'a'); v = addFood(v, p('jogurt do 12.1.')!, 'b'); v = addFood(v, p('sir do 12.1.')!, 'c'); v = addFood(v, { title: 'Staro', until: '2027-01-02' }, 'd'); assert.deepEqual(byDate(v, now).map(q => [q.q.id, q.left]), [['d', -2], ['b', 8], ['c', 8], ['a', null]]);
  assert.deepEqual(endings(v)[0], ['2027-01-12', ['Jogurt', 'Sir']]); v = useUp(v, 'd', 'bad', now); v = useUp(v, 'b', 'ok', now); assert.deepEqual(v.log, { '2027-01': { ok: 1, bad: 1 } }); assert.equal(useUp(v, 'nema', 'ok', now), v);
  assert.deepEqual(soon({ pantry: v }, now).map(s => [new Date(s.at).getDate(), s.url]), [[10, 'pregled://ostava']]); assert.equal(soon({ pantry: v }, now, { ostava: false }).length, 0);
});
test('ocene: prosek, koliko još treba i dani za učenje', () => {
  const s: Subject = { id: 'm', title: 'Matematika', marks: [{ id: '1', n: 3, d: '' }, { id: '2', n: 4, d: '' }], goal: 4.5, exam: '2027-01-12' }; assert.equal(average(s.marks), 3.5); assert.equal(average([{ n: 5, w: 2 }, { n: 2 }]), 4); assert.equal(average([]), null);
  assert.equal(needed(s, 'pet'), 4); assert.equal(needed({ ...s, goal: 3 }, 'pet'), 0); assert.equal(needed({ ...s, goal: 5 }, 'pet'), null); assert.equal(needed({ ...s, marks: [{ id: '1', n: 3, d: '' }], goal: 2 }, 'sest'), 1); assert.equal(withNext(s, 5), 4); assert.equal(toExam(s, now), 8);
  assert.deepEqual(studyDays('2027-01-12', now), ['2027-01-05', '2027-01-07', '2027-01-09', '2027-01-10', '2027-01-11']); assert.equal(overall({ list: [s, { ...s, marks: [{ id: 'x', n: 5, d: '' }] }, { ...s, marks: [] }], scale: 'pet' }), 4.25);
  assert.equal(setScale({ list: [s], scale: 'pet' }, 'sest').scale, 'pet'); assert.equal(setScale(NO_GRADES, 'deset').scale, 'deset'); assert.deepEqual(soon({ grades: { list: [s], scale: 'pet' } }, now).map(q => new Date(q.at).getDate()), [5, 11]);
});
test('pismo: zatvoreno do svog dana, a obaveštenje ne otkriva tekst', () => {
  assert.equal(monthsOn(new Date('2027-01-31T10:00'), 1), '2027-02-28'); const v: Letters = { list: [{ id: 'a', text: 'Tajna', from: '2026-01-04', open: '2027-01-04' }, { id: 'b', text: 'Tajna', from: '2027-01-01', open: '2027-02-01' }, { id: 'c', text: 'x', from: '2026-01-01', open: '2026-12-01', read: true }] };
  assert.deepEqual([ready(v, now), sealed(v, now), opened(v, now)].map(l => l.map(q => q.id).join()), ['a', 'b', 'c']); const s = soon({ letters: v }, now); assert.equal(s.length, 1); assert.ok(!JSON.stringify(s).includes('Tajna'));
});
test('odluka: spisak iz rečenice i točak staje na izabrano', () => {
  assert.deepEqual(parseWheel('pica, testenina ili salata?'), { name: 'Pica, Testenina, Salata', of: ['Pica', 'Testenina', 'Salata'] }); assert.deepEqual(parseWheel('Ručak: pica ili riba'), { name: 'Ručak', of: ['Pica', 'Riba'] }); assert.equal(parseWheel('pica'), null); assert.equal(parseWheel('pica, Pica'), null); assert.equal(HUES.length, MOST);
  for (let n = 2; n <= MOST; n++) for (let i = 0; i < n; i++) for (const r of [0, 0.5, 0.999]) { const d = spinTo(777, i, n, r); assert.equal(topOf(d, n), i); assert.ok(d > 777 + 1080); } assert.ok(slice(0, 2, 100).startsWith('M100 100L100.00 0.00A'));
});
