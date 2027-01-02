// Više obaveza odjednom i „Jednog dana”.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Task } from './brief.ts';
import { NO_LOG } from './trening.ts';
import { entries } from './upis.ts';
import { addSomeday, applyTo, dropSomeday, NO_SOMEDAY, nextMonday, openOnes, pickFrom, revert, tagName, toTask } from './vise.ts';

const t = (id: string, date: string, o: Partial<Task> = {}): Task => ({ id, title: `obaveza ${id}`, date, done: false, ...o }), all = [t('a', '2027-01-04', { time: '10:00' }), t('b', '2027-01-02', { title: 'farba #stan' }), t('c', '2027-01-04', { every: [1] }), t('d', '2027-01-03', { done: true }), t('e', '2027-01-04', { time: '08:00' })];
test('u izboru su samo otvorene koje se ne ponavljaju', () => {
  const l = openOnes(all); assert.deepEqual(l.map(q => q.id), ['b', 'e', 'a']); assert.deepEqual([pickFrom(l, 'kasni', '2027-01-04'), pickFrom(l, 'danas', '2027-01-04'), pickFrom(l, { tag: 'stan' }, '2027-01-04')].map(x => x.map(q => q.id)), [['b'], ['e', 'a'], ['b']]);
});
test('pomeranje, lista, kraj i brisanje, pa nazad', () => {
  const ids = ['a', 'b'], was = all.filter(q => ids.includes(q.id)); assert.deepEqual(applyTo(all, ids, { do: 'dan', d: '2027-01-11' }).filter(q => q.date === '2027-01-11').map(q => q.id), ids); assert.equal(applyTo(all, ids, { do: 'dan', d: '2027-01-11' })[0].time, '10:00');
  assert.deepEqual(applyTo(all, ids, { do: 'lista', tag: 'stan' }).slice(0, 2).map(q => q.title), ['obaveza a #stan', 'farba #stan']); const done = applyTo(all, ids, { do: 'gotovo', today: '2027-01-04' }); assert.ok(done[0].done && done[1].done && done[1].date === '2027-01-04');
  const gone = applyTo(all, ids, { do: 'brisi' }); assert.equal(gone.length, 3); const back = revert([...gone, t('nova', '2027-01-05')], was); assert.equal(back.length, 6); assert.deepEqual(back.find(q => q.id === 'b'), all[1]); assert.deepEqual(revert(done, was), all);
});
test('naziv liste i prvi ponedeljak', () => { assert.deepEqual(['#posao', 'kupatilo i hodnik', '  ', '123', 'a!b'].map(tagName), ['posao', 'kupatilo-i-hodnik', null, null, 'ab']); assert.deepEqual([4, 5, 10].map(d => nextMonday(new Date(2027, 0, d))), ['2027-01-11', '2027-01-11', '2027-01-11']); });
test('jednog dana: upis, isto dvaput i dan', () => {
  const v = addSomeday(NO_SOMEDAY, 'naučiti gitaru\n\nvideti Lisabon', 5); assert.deepEqual(v.list.map(q => q.t), ['Naučiti gitaru', 'Videti Lisabon']); assert.equal(addSomeday(v, 'NAUČITI GITARU', 6), v); assert.equal(dropSomeday(v, [v.list[0].id]).list.length, 1); assert.deepEqual(toTask('x', '2027-01-04'), { title: 'x', date: '2027-01-04', done: false });
});
test('rečenica „jednog dana” ne postaje obaveza za danas', () => {
  const e = (q: string) => entries(q, new Date(2027, 0, 4, 11), '2027-01-04', { goals: [], log: NO_LOG, counters: [] }); for (const q of ['jednog dana naučiti gitaru', 'Jednog dana: naučiti gitaru.', 'jednog dana bih da naučiti gitaru']) assert.deepEqual(e(q), [{ kind: 'jednom', t: 'naučiti gitaru' }], q); assert.deepEqual(e('someday learn guitar'), [{ kind: 'jednom', t: 'learn guitar' }]); assert.notEqual(e('jednog dana')?.[0].kind, 'jednom');
});
