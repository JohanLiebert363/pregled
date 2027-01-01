import assert from 'node:assert/strict';
import { test } from 'node:test';
import { overdue } from './notify.ts';
import { arrange, type BlockId, full, MOVABLE, ORDER, shift } from './redosled.ts';

const b = (...l: BlockId[]) => l.map(id => ({ id })), ids = (l: { id: string }[]) => l.map(q => q.id);
test('obaveze za dan stoje pre alata, a vesti poslednje', () => { assert.deepEqual(ids(arrange(b('sledece', 'ai', 'obaveze', 'vesti', 'danas', 'ceka', 'fokus', 'ostalo'), undefined)), ['fokus', 'sledece', 'ai', 'obaveze', 'danas', 'ceka', 'ostalo', 'vesti']); assert.equal(new Set(ORDER).size, ORDER.length); });
test('izabrani redosled važi, a nova kartica nađe svoje mesto', () => {
  const own = ['vesti', ...MOVABLE.filter(k => k !== 'vesti' && k !== 'voda')]; assert.equal(full(own)[0], 'vesti'); assert.equal(full(own).length, MOVABLE.length); assert.equal(full(own)[full(own).indexOf('voda') - 1], 'zdravlje'); assert.deepEqual(full(['nema', 'vesti', 'vesti']).filter(k => k === 'vesti'), ['vesti']);
  assert.deepEqual(ids(arrange(b('rezime', 'obaveze', 'poruke', 'vesti', 'fokus', 'alarm', 'sledece'), own)), ['fokus', 'vesti', 'sledece', 'alarm', 'rezime', 'obaveze', 'poruke']);
});
test('strelica preskače isključene, a prva i poslednja ostaju', () => {
  const seen: BlockId[] = ['obaveze', 'navike', 'vesti'], a = shift(undefined, 'vesti', -1, seen), on = (l: BlockId[]) => l.filter(k => seen.includes(k)); assert.deepEqual(on(a), ['obaveze', 'vesti', 'navike']); assert.deepEqual(on(shift(a, 'obaveze', 1, seen)), ['vesti', 'obaveze', 'navike']);
  assert.deepEqual(on(shift(a, 'obaveze', -1, seen)), on(a)); assert.deepEqual(on(shift(a, 'navike', 'vrh', seen)), ['navike', 'obaveze', 'vesti']);
});
test('podsetnik koji kasni ne nestane kad se aplikacija otvori', () => {
  const now = new Date(2027, 0, 1, 10, 0, 40).getTime(), at = new Date(2027, 0, 1, 10, 0).getTime(), old = [{ id: 'a', title: 'Zubar', at }, { id: 'b', title: 'Završeno', at }, { id: 'c', title: 'Staro', at: at - 20 * 60e3 }, { id: 'd', title: 'Kasnije', at: at + 60e3 }], want = ['Zubar', 'Staro', 'Kasnije'].map((title, i) => ({ at: old[[0, 2, 3][i]].at, title, body: '' }));
  assert.deepEqual(overdue(old, want, now), ['a']); assert.deepEqual(overdue([{ id: 'a', title: 'Zubar', at }], [{ at: at + 3600e3, title: 'Zubar', body: '' }], now), []);
});
