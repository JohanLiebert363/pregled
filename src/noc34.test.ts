// Krajnji rok obaveze.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dayKey, hhmm, parseTask, type Task } from './brief.ts';
import { setLang } from './i18n.ts';
import { closing, rokPings, rokText, toRok } from './rok.ts';

const now = new Date(2027, 0, 4, 11, 20), t = (o: Partial<Task> = {}): Task => ({ id: '1', title: 'Seminarski', date: '2027-01-10', done: false, rok: '2027-01-07', ...o });
test('rok iz rečenice, a ostale rečenice sa rečju rok ostaju cele', () => {
  const p = (s: string) => { const q = parseTask(s, now, '2027-01-04')!; return [q.title, q.date, q.time, q.rok]; };
  assert.deepEqual(p('seminarski sutra u 10 rok 15. januar'), ['Seminarski', '2027-01-05', '10:00', '2027-01-15']); assert.deepEqual(p('seminarski rok 15. januar'), ['Seminarski', '2027-01-15', undefined, '2027-01-15']); assert.deepEqual(p('porez u sredu najkasnije do petka'), ['Porez', '2027-01-06', undefined, '2027-01-08']);
  setLang('en'); assert.equal(p('buy ticket deadline friday')[3], '2027-01-08'); assert.equal(p('pay rent due by tomorrow')[3], '2027-01-05'); setLang('de'); assert.equal(p('Bericht Frist Freitag')[3], '2027-01-08'); setLang('sr');
  for (const s of ['rok za porez sutra', 'rok trajanja mleka proveri sutra', 'pozovi Roka sutra', 'trening svaki dan rok petak', 'rok']) assert.equal(p(s)[3], undefined, s);
});
test('koliko je do roka i šta se bliži', () => {
  assert.deepEqual([toRok(t(), now), toRok(t({ done: true }), now), toRok(t({ every: [1] }), now), toRok(t({ rok: undefined }), now)], [3, null, null, null]);
  assert.deepEqual([-1, 0, 1, 3, 40].map(n => rokText('2027-02-13', n)), ['rok je prošao pre 1 dan', 'rok je danas', 'rok je sutra', 'rok je za 3 dana', 'rok je 13. februar']);
  assert.deepEqual(closing([t(), t({ id: '2', date: '2027-01-04' }), t({ id: '3', rok: '2027-01-20' }), t({ id: '4', rok: '2027-01-03' })], now).map(q => q.t.id), ['4', '1']);
});
test('podsetnik veče ranije i ujutru', () => { assert.deepEqual(rokPings([t(), t({ id: '2', done: true })], now).map(q => [dayKey(new Date(q.at)), hhmm(q.at)]), [['2027-01-06', '18:00'], ['2027-01-07', '08:30']]); assert.equal(rokPings([t({ rok: '2027-01-04' })], now).length, 0); });
