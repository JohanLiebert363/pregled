import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ACTS, actsOf, backThen, findings, type Journal, often, readAct, toggleAct, write } from './dnevnik.ts';
import { setLang, tr } from './i18n.ts';
import { soon } from './rokovi.ts';

const now = new Date(2027, 0, 4, 11, 20), T = '2027-01-04';
test('označavanje ne dira raspoloženje i tekst, a bez raspoloženja se ne čuva', () => {
  let j = write({}, T, { m: 4, t: 'Lep dan' }); j = toggleAct(j, T, 'setnja'); j = toggleAct(j, T, 'Pecanje'); assert.deepEqual(j[T], { m: 4, t: 'Lep dan', a: ['setnja', 'Pecanje'] });
  assert.deepEqual(write(j, T, { m: 2 })[T].a, ['setnja', 'Pecanje']); j = toggleAct(toggleAct(j, T, 'setnja'), T, 'Pecanje'); assert.deepEqual(j[T], { m: 4, t: 'Lep dan' }); assert.deepEqual(toggleAct({}, T, 'sport'), {});
});
test('sopstvena reč', () => { assert.equal(readAct('  pecanje '), 'Pecanje'); assert.equal(readAct('šetnja'), 'setnja'); assert.equal(readAct('  '), null); const j: Journal = { [T]: { m: 3, a: ['Pecanje'] }, '2025-01-01': { m: 3, a: ['Staro'] } }; assert.deepEqual(actsOf(j, now).slice(Object.keys(ACTS).length), ['Pecanje']); });
test('najčešće i nekad na ovaj dan', () => {
  const j: Journal = { '2027-01-01': { m: 5, a: ['setnja'] }, '2027-01-02': { m: 4, a: ['setnja', 'stres'] }, '2026-01-04': { m: 2 }, '2026-12-04': { m: 3 }, '2024-01-04': { m: 5 } };
  assert.deepEqual(often(j, Object.keys(j)), [{ a: 'setnja', n: 2, mean: 4.5 }, { a: 'stres', n: 1, mean: 4 }]); assert.deepEqual(backThen(j, now).map(q => [q.key, q.years]), [['2026-12-04', 0], ['2026-01-04', 1], ['2024-01-04', 3]]);
  assert.deepEqual(backThen({ '2027-02-28': { m: 3 }, '2027-03-03': { m: 3 } }, new Date(2027, 2, 31)), []);
});
test('šta prija gleda samo dane u kojima je nešto označeno', () => {
  const j: Journal = Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`2026-12-${String(i + 1).padStart(2, '0')}`, i < 5 ? { m: 5, a: ['setnja'] } : i < 10 ? { m: 2, a: ['stres'] } : { m: 1 }])) as Journal, l = findings(j, {}, [], { days: {} } as never, now).map(q => q.text);
  assert.ok(l.includes('Bolji su ti dani kad je tu: šetnja.'), l.join()); assert.ok(l.includes('Lošiji su ti dani kad je tu: stres.'));
});
test('večernje pitanje ćuti kad je dan upisan', () => {
  const at = (diary: string[], dnevnik?: string) => soon({ diary }, now, { dnevnik }).length; assert.equal(at([]), 0); assert.equal(at([], '21:00'), 7); assert.equal(at([T], '21:00'), 6); assert.equal(at([], '09:00'), 6);
});
test('prevedeno', () => { for (const l of ['en', 'de', 'hu'] as const) { setLang(l); for (const a of Object.values(ACTS)) assert.ok(tr(a) !== a || a === 'Sport', `${l} ${a}`); } setLang('sr'); });
