import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Task } from './brief.ts';
import { allPoints, award, bestStreak, EMPTY, lastDays, pointsOn, type Score, streakOf, weekPoints } from './poeni.ts';
import { expand, tidy, toggleTask } from './repeat.ts';
import { merge, type Remote } from './sinhro.ts';

const now = new Date(2026, 11, 30, 9, 0), K = '2026-12-30', next = new Date(2026, 11, 31, 9, 0), N = '2026-12-31'; // sreda
const t = (id: string, p: Partial<Task> = {}): Task => ({ id, title: id, date: K, done: false, ...p });
const go = (s: Score, l: Task[], at = now) => award(s, expand(l, at), {}, at);

test('poeni: kvačica daje, a skinuta kvačica vraća', () => {
  const l = [t('a', { done: true }), t('b', { done: true, poeni: 50 }), t('c')], s = go(EMPTY, l);
  assert.equal(pointsOn(s, K), 60); assert.equal(streakOf(s, now), 1); assert.equal(go(s, l), s); // ništa novo, isti objekat
  const back = go(s, l.map(q => ({ ...q, done: false }))); assert.equal(allPoints(back), 0); assert.equal(streakOf(back, now), 0);
});
test('poeni: obrisana završena obaveza ih zadržava, i ne donosi ih ponovo kad se vrati', () => {
  const s = go(EMPTY, [t('a', { done: true })]), gone = go(s, []); assert.equal(pointsOn(gone, K), 10);
  assert.equal(pointsOn(go(gone, [t('a', { done: true })]), K), 10);
});
test('poeni: promena vrednosti završene obaveze menja zbir', () => { assert.equal(pointsOn(go(go(EMPTY, [t('a', { done: true })]), [t('a', { done: true, poeni: 20 })]), K), 20); });
test('poeni: obaveza završena unapred se računa danas i nikad dvaput', () => {
  const l = [t('a', { date: N, done: true })], s = go(EMPTY, l), after = go(s, l, next);
  assert.equal(pointsOn(s, K), 10); assert.equal(pointsOn(after, N), 0); assert.equal(allPoints(after), 10);
});
test('poeni: ponavljana obaveza donosi poene svakog dana', () => {
  let l = [t('v', { every: [0, 1, 2, 3, 4, 5, 6], poeni: 5 })]; l = toggleTask(l, expand(l, now)[0], K); let s = go(EMPTY, l);
  l = tidy(l, N); s = go(s, l, next); assert.equal(allPoints(s), 5); assert.equal(streakOf(s, next), 1); // jučerašnji niz još važi
  l = toggleTask(l, expand(l, next)[0], N); s = go(s, l, next); assert.equal(allPoints(s), 10); assert.equal(streakOf(s, next), 2);
  assert.deepEqual(Object.values(s.got).map(g => g.d), [N]); // staro se ne gomila
});
test('poeni: obaveza završena ranije, a tek sada viđena, ne ulazi u današnji dan', () => { assert.equal(allPoints(go(EMPTY, [t('a', { date: '2026-12-28', done: true })])), 0); });
test('poeni: istorija daje početni niz, a današnje se ne broji dvaput', () => {
  const h = { '2026-12-28': { d: [{ id: 'x', t: 'X', h: 9 }], p: 2 }, '2026-12-29': { d: [{ id: 'y', t: 'Y', h: 9 }, { id: 'z', t: 'Z', h: 9 }], p: 2 }, [K]: { d: [{ id: 'a', t: 'A', h: 8 }], p: 1 } };
  const s = award(EMPTY, [t('a', { done: true })], h, now); assert.equal(streakOf(s, now), 3); assert.equal(allPoints(s), 40);
  assert.equal(award(s, [t('a', { done: true })], h, now), s);
});
test('niz: prekid, najduži i nedelja', () => {
  const s: Score = { v: 1, got: {}, days: { '2026-12-20': [1, 10], '2026-12-21': [1, 10], '2026-12-22': [1, 10], '2026-12-27': [1, 10], '2026-12-28': [2, 25], '2026-12-30': [1, 5] } };
  assert.equal(streakOf(s, now), 1); assert.equal(bestStreak(s), 3); assert.equal(weekPoints(s, now), 30); assert.deepEqual(lastDays(s, now).map(d => +d.on), [0, 0, 0, 1, 1, 0, 1]);
  assert.equal(bestStreak({ v: 1, got: {}, days: { '2026-12-31': [1, 10], '2027-01-01': [1, 10] } }), 2); assert.equal(streakOf(EMPTY, now), 0); assert.equal(bestStreak(EMPTY), 0);
});
test('usklađivanje: poeni obaveze prolaze samo kad su ispravni', () => {
  const r = (poeni: unknown): Remote => ({ vrsta: 'obaveza', id: 'a', podaci: { title: 'A', date: K, done: false, poeni }, obrisano: false, izmenjeno: '' });
  assert.equal(merge<Task>([], {}, 'obaveza', [r(20)]).list[0].poeni, 20); for (const bad of ['20', -5, 1e9, 2.5]) assert.equal(merge([], {}, 'obaveza', [r(bad)]).list.length, 0);
});
