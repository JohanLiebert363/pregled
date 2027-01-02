import assert from 'node:assert/strict';
import { test } from 'node:test';
import { todoWidget } from './alatiWidget.ts';
import type { Task } from './brief.ts';
import { tickTasks } from './dodiri.ts';
import { expand } from './repeat.ts';

const now = new Date(2027, 0, 4, 11, 20), T = '2027-01-04';
const l: Task[] = [{ id: 'a', title: 'Frizer', date: T, time: '14:00', done: false }, { id: 'b', title: 'Hleb', date: '2027-01-02', done: false }, { id: 'c', title: 'Gotovo', date: T, done: true }, { id: 'd', title: 'Sutra', date: '2027-01-05', done: false }, { id: 'r', title: 'Lek', date: '2027-01-01', time: '20:00', done: false, every: [0, 1, 2, 3, 4, 5, 6] }];
test('widget Obaveze ima ostalo od ranije, bez završenog, i zna naredne dane', () => {
  const w = todoWidget(expand(l, now), now), t = w.days[0].l.map(q => q.t); assert.equal(w.days.length, 3);
  assert.ok(t.includes('Frizer') && t.includes('Hleb') && t.includes('Lek')); assert.ok(!t.includes('Gotovo') && !t.includes('Sutra')); assert.ok(w.days[1].l.some(q => q.t === 'Sutra')); assert.equal(w.days[0].l.find(q => q.t === 'Frizer')!.h, '14:00');
});
test('kvačica sa widgeta završava baš tu obavezu i baš taj dan', () => {
  const w = todoWidget(expand(l, now), now), key = (t: string) => w.days[0].l.find(q => q.t === t)!.i;
  const a = tickTasks(l, { [key('Hleb')]: 5, [key('Lek')]: 6 }, now); assert.equal(a.find(q => q.id === 'b')!.done, true); const r = a.find(q => q.id === 'r')!; assert.equal(r.done, false); assert.ok(r.doneOn?.includes(key('Lek').split(' ')[1]));
  const left = todoWidget(expand(a, now), now).days[0].l.map(q => q.t); assert.ok(!left.includes('Hleb') && !left.includes('Lek') && left.includes('Frizer')); assert.ok(todoWidget(expand(a, now), now).days[1].l.some(q => q.t === 'Lek'));
  const back = tickTasks(a, { [key('Hleb')]: -7, [key('Lek')]: -8 }, now); assert.equal(back.find(q => q.id === 'b')!.done, false); assert.ok(!back.find(q => q.id === 'r')!.doneOn?.length);
  assert.equal(tickTasks(l, { 'nema 2027-01-04': 5, [key('Hleb')]: -5 }, now), l);
});
