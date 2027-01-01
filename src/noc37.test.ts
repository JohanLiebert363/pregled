import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Task } from './brief.ts';
import { keyOf, later, NO_LATER, type Press, pressed, pressOf } from './dugmad.ts';
import { plan } from './notify.ts';
import { expand } from './repeat.ts';
import type { Settings } from './store.ts';

const now = new Date(2027, 0, 4, 11, 20), K = '2027-01-04', t = (o: Partial<Task> = {}): Task => ({ id: 'a', title: 'Zubar', date: K, time: '11:00', done: false, ...o }), p = (action: string, o: Partial<Press> = {}): Press => ({ action, id: 'a', day: K, stamp: 'n 1', ...o });
test('samo dugme obaveze je dodir koji se računa', () => {
  const r = (a: string, data: unknown) => ({ actionIdentifier: a, notification: { date: 1, request: { identifier: 'n', content: { data } } } });
  assert.deepEqual(pressOf(r('kasnije', { obaveza: 'a', dan: K })), p('kasnije')); assert.equal(pressOf(r('expo.modules.notifications.actions.DEFAULT', { obaveza: 'a', dan: K })), null); assert.equal(pressOf(r('kasnije', { url: 'x' })), null); assert.equal(pressOf(null), null);
});
test('završeno, sutra i kasnije', () => {
  assert.equal(pressed([t()], p('zavrseno'), now)[0].done, true); assert.equal(pressed([t()], p('sutra'), now)[0].date, '2027-01-05'); const l = [t()]; assert.equal(pressed(l, p('kasnije'), now), l); const d = [t({ done: true })]; assert.equal(pressed(d, p('zavrseno'), now), d); assert.equal(pressed([], p('sutra'), now).length, 0);
  const e = [t({ every: [1, 2] })], id = `a@${K}`, f = pressed(e, p('zavrseno', { id }), now); assert.deepEqual(f[0].doneOn, [K]); assert.equal(pressed(f, p('zavrseno', { id }), now), f); assert.equal(pressed(e, p('sutra', { id }), now), e, 'ponavljana ne menja dan');
});
test('isti dodir važi jednom, a odloženo se zakazuje dok obaveza nije gotova', () => {
  const v = later(NO_LATER, p('kasnije'), now), at = now.getTime() + 6e5; assert.deepEqual(v.at, { [keyOf('a', K)]: at }); assert.equal(later(v, p('kasnije'), new Date(+now + 9e5)), v); assert.deepEqual(later(v, p('zavrseno', { stamp: 'n 2' }), now).at, {});
  const s = { on: {}, times: {}, cards: {} } as unknown as Settings, go = (l: Task[]) => plan(s, null, [], l, now, [], [], undefined, { later: v }).filter(q => q.title === 'Zubar');
  assert.deepEqual(go([t()]).map(q => q.at), [at]); assert.equal(go([t({ done: true })]).length, 0);
  const r = go(expand([t({ every: [1], time: '12:00' })], now)).find(q => q.at > at)!; assert.equal(r.task?.rep, true);
});
