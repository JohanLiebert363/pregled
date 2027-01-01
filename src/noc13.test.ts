// Kućni poslovi i „imam 15 minuta”.
import assert from 'node:assert/strict';
import test from 'node:test';
import { toolCommand, waiting } from './alati.ts';
import type { Task } from './brief.ts';
import { type Chore, done, due, fit, fresh, type Home, left, NO_HOME, rooms, save, setPeople, tidy, turn, week } from './kucni.ts';
import { ideas } from './sad.ts';

const now = new Date(2027, 0, 4, 12), D = '2027-01-04', c = (id: string, every: number, size: 1 | 2 | 3, last?: string, room = 'Kuhinja'): Chore => ({ id, title: id, room, every, size, log: last ? [{ d: last }] : [] });
const home: Home = { people: ['Ana', 'Marko'], list: [c('sudovi', 1, 2, '2027-01-02'), c('pod', 7, 2, '2026-12-27'), c('prozori', 90, 3, '2026-10-01', 'Soba'), c('tuš', 14, 2, '2027-01-04', 'Kupatilo')] };
test('kuća: rok, red i svežina', () => {
  assert.deepEqual(home.list.map(q => left(q, now)), [-1, -1, -5, 14]); assert.deepEqual(due(home, now).map(q => q.id), ['sudovi', 'pod', 'prozori']); assert.equal(left(c('x', 7, 1), now), 0); assert.equal(fresh(home.list[3], now), 1); assert.equal(fresh(c('x', 7, 1), now), 0);
  assert.equal(tidy([], now), 1); assert.deepEqual(rooms(home, now).map(r => r.part), [0, 0, 1]); assert.deepEqual(fit(home, 30, now).map(q => q.id), ['sudovi', 'pod']); assert.deepEqual(fit(home, 5, now), []); assert.deepEqual(fit(home, 60, now).map(q => q.id), ['sudovi', 'pod', 'prozori']);
});
test('kuća: ko je na redu i koliko je ko radio', () => {
  let v = done(home, 'sudovi', now, turn(home.list[0], home.people)); assert.equal(v.list[0].log.at(-1)!.w, 'Ana'); assert.equal(turn(v.list[0], v.people), 'Marko'); v = done(v, 'sudovi', now, 'Marko'); assert.equal(v.list[0].log.filter(q => q.d === D).length, 1); assert.equal(turn(v.list[0], v.people), 'Ana');
  assert.deepEqual(week(v, now), [{ w: 'Ana', min: 0 }, { w: 'Marko', min: 15 }]); assert.equal(turn(home.list[0], []), undefined); assert.equal(turn({ ...home.list[0], log: [{ d: D, w: 'Otišao' }] }, home.people), 'Ana');
  assert.deepEqual(setPeople(NO_HOME, 'Ana, Marko i Jova, Ana').people, ['Ana', 'Marko', 'Jova']); assert.equal(save(save(NO_HOME, c('a', 7, 1)), c('a', 3, 1)).list[0].every, 3);
});
const T = (id: string, o: Partial<Task> = {}): Task => ({ id, title: id, date: D, done: false, ...o }), none = { home: NO_HOME, habits: [], decks: { decks: [] } as never, titles: { kind: 'knjiga' as const, list: [] } };
test('imam 15 minuta: samo ono što staje i što se ne čeka za kasnije', () => {
  const tasks = [T('kratko', { len: 15 }), T('dugo', { len: 60 }), T('kasnije', { len: 15, time: '18:00' }), T('propušteno', { len: 15, time: '09:00' }), T('juče', { len: 15, date: '2027-01-03' }), T('sutra', { len: 15, date: '2027-01-05' }), T('gotovo', { len: 15, done: true })];
  const ids = (m: number, skip: string[] = []) => ideas({ ...none, tasks }, m, now, skip).map(i => i.title || i.kind); assert.deepEqual(ids(15), ['juče', 'disanje', 'kratko', 'propušteno']); assert.deepEqual(ids(5), ['disanje']); assert.deepEqual(ids(60), ['juče', 'dugo', 'kratko', 'propušteno']); assert.deepEqual(ids(15, ['ojuče', 'disanje']), ['kratko', 'propušteno']);
  const mix = ideas({ tasks, home, habits: [{ id: 'h', title: 'Čitanje', days: [] }], decks: none.decks, titles: { kind: 'knjiga', list: [{ id: 'k', kind: 'knjiga', name: 'Roman', at: 40 }] } }, 30, now).map(i => i.kind); assert.deepEqual(mix, ['obaveza', 'posao', 'navika', 'knjiga']);
  for (const q of ['imam 15 minuta', 'i have 30 min', 'ich habe 20 Minuten Zeit', 'imam 15 min vremena']) assert.equal(toolCommand(q)?.win, 'sad', q); for (const q of ['imam 15 dinara', 'imam sastanak u 15', 'imam trening 15 minuta']) assert.equal(toolCommand(q), null, q);
});
test('čeka te: kuća i dan koji kasni', () => { const w = waiting({ decks: { decks: [] } as never, things: { list: [] }, fasts: { now: null, log: [] } as never, menu: { recipes: [], plan: {} }, home, behind: true }, now); assert.deepEqual(w.map(q => q.win), ['raspored', 'kucni']); });
