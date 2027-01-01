import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Task } from './brief.ts';
import { addSmart, asText, fits, flip, MOST_SMART, READY, rules, smartList, type Smarts } from './filteri.ts';
import { expand } from './repeat.ts';

const now = new Date(2027, 0, 4, 11, 20), q = (id: string, date: string, o: Partial<Task> = {}): Task => ({ id, title: id, date, done: false, ...o });
const l = [q('a', '2027-01-04', { len: 10 }), q('b', '2027-01-02', { time: '09:00' }), q('c #posao', '2027-01-20', { rok: '2027-01-25', poeni: 50 }), q('d', '2027-01-04', { done: true }), q('r', '2027-01-01', { every: [0, 1, 2, 3, 4, 5, 6], time: '08:00' })], all = expand(l, now), ids = (f: object) => smartList(all, { id: 'x', name: 'x', ...f }, now).map(t => t.id.split('@')[0]);
test('pravila pametne liste', () => {
  assert.deepEqual(ids({}), ['b', 'r', 'a', 'c #posao']); assert.deepEqual(ids({ when: 'kasni' }), ['b']); assert.deepEqual(ids({ when: 'danas', has: ['bezvremena'] }), ['a']); assert.deepEqual(ids({ when: 'mesec', tag: 'posao' }), ['c #posao']); assert.deepEqual(ids({ when: 'nedelja', tag: 'posao' }), []);
  assert.deepEqual(ids({ max: 15 }), ['a']); assert.deepEqual(ids({ has: ['ponavlja', 'vreme'] }), ['r']); assert.deepEqual(ids({ has: ['vazno', 'rok'] }), ['c #posao']); assert.equal(fits(q('Pozovi klijenta', '2027-01-04', { info: 'Čačak' }), { id: 'x', name: 'x', word: 'cacak' }, now), true);
});
test('suprotna pravila se isključuju, a opis i slanje su čitljivi', () => {
  assert.deepEqual(flip(['vreme', 'rok'], 'bezvremena'), ['rok', 'bezvremena']); assert.equal(flip(['rok'], 'rok'), undefined);
  assert.equal(rules({ id: 'x', name: 'x' }), 'Sve otvoreno'); assert.equal(rules({ id: 'x', name: 'x', tag: 'dom', when: 'nedelja', has: ['rok'], max: 15, word: 'a' }), '#dom, Narednih 7 dana, Ima rok, Do 15 min, „a”');
  assert.equal(asText('Brzo', [l[0], l[1]], k => k), 'Brzo\n• a, 2027-01-04\n• b, 2027-01-02 09:00'); let v: Smarts = { list: [] }; for (let i = 0; i < MOST_SMART; i++) v = addSmart(v, READY[0], `${i}`)!; assert.equal(addSmart(v, READY[1], 'z'), null);
});
