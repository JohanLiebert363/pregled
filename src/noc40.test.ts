import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseTask, type Task } from './brief.ts';
import { later, NO_LATER, pressOf } from './dugmad.ts';
import { plan } from './notify.ts';
import { posleLabel, readPosle, toggleTask } from './repeat.ts';
import { setLang } from './i18n.ts';
import type { Settings } from './store.ts';
import { applyTo, revert } from './vise.ts';

const now = new Date(2027, 0, 4, 11, 20), T = '2027-01-04', f: Task = { id: 'f', title: 'Filter', date: '2027-01-02', done: false, posle: 30, steps: [{ t: 'kupi', on: T }] };
test('posle završetka nova obaveza čeka od dana kad je štiklirano, a skinuta kvačica je sklanja', () => {
  const a = toggleTask([f], f, T); assert.equal(a.length, 2); assert.equal(a[0].done, true); assert.deepEqual([a[1].id, a[1].date, a[1].done, a[1].steps], ['f_p1', '2027-02-03', false, [{ t: 'kupi' }]]);
  const b = toggleTask(a, a[0], T); assert.deepEqual(b.map(t => [t.id, t.done]), [['f', false]]);
  const c = toggleTask(a, a[1], '2027-02-05'); assert.deepEqual(c.map(t => t.id), ['f', 'f_p1', 'f_p2']); assert.equal(c[2].date, '2027-03-07');
  const m = applyTo([f, { ...f, id: 'g', posle: undefined }], ['f', 'g'], { do: 'gotovo', today: T }); assert.deepEqual(m.map(t => t.done), [true, true, false]); assert.deepEqual(revert(m, [f]).map(t => [t.id, t.done]), [['f', false], ['g', true]]);
});
test('rečenica sa danima posle završetka', () => {
  const t = parseTask('filter za vodu svakih 30 dana posle završetka', now, T)!; assert.deepEqual([t.title, t.posle, t.date, t.rep], ['Filter za vodu', 30, T, undefined]); assert.equal(parseTask('sutra u 9 zalij cveće 5 dana od završetka', now, T)!.date, '2027-01-05');
  assert.equal(readPosle('water filter every 30 days after completion')!.n, 30); assert.equal(readPosle('Filter alle 30 Tage nach Erledigung')!.rest, 'Filter'); assert.equal(readPosle('posle završetka škole'), null); assert.equal(parseTask('svakih 5 dana zalij', now, T)!.posle, undefined);
  assert.equal(posleLabel(1), '1 dan posle završetka'); setLang('de'); assert.equal(posleLabel(3), '3 Tage nach dem Erledigen'); setLang('sr');
});
test('predah ućutka sve osim obaveza sa vremenom', () => {
  const s = { on: { jutro: true, dan: true, vece: true }, times: { jutro: '07:00', dan: '13:00', vece: '20:00' }, cards: {}, tell: {} } as unknown as Settings, l: Task[] = [{ id: 'a', title: 'Zubar', date: T, time: '15:00', done: false }];
  assert.ok(plan(s, null, [], l, now).some(p => p.at === new Date(2027, 0, 4, 13).getTime())); const q = plan({ ...s, predah: '2027-01-05' }, null, [], l, now); assert.deepEqual(q.filter(p => p.at < new Date(2027, 0, 6).getTime()).map(p => p.title), ['Zubar']); assert.ok(q.some(p => p.at === new Date(2027, 0, 6, 7).getTime()));
});
test('dugme za odlaganje pamti izabrane minute', () => {
  const r = (za?: unknown) => pressOf({ actionIdentifier: 'kasnije', notification: { date: 1, request: { identifier: 'x', content: { data: { obaveza: 'a', dan: T, za } } } } })!; assert.equal(later(NO_LATER, r(30), now).at[`a ${T}`], now.getTime() + 30 * 6e4); assert.equal(later(NO_LATER, r(), now).at[`a ${T}`], now.getTime() + 10 * 6e4); assert.equal(r(9999).min, undefined);
});
