import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dayKey, parseTask, type Task } from './brief.ts';
import { setLang } from './i18n.ts';
import { toIcs } from './izvoz.ts';
import { expand, follow, lives, nths, occurs, repeatLabel, tidy } from './repeat.ts';

const now = new Date(2027, 0, 4, 11, 20), T = '2027-01-04', t = (p: Partial<Task>): Task => ({ id: 'a', title: 'Stanari', date: T, done: false, ...p });
const days = (q: Task, n: number) => Array.from({ length: n }, (_, i) => dayKey(new Date(2027, 0, 4 + i))).filter(k => occurs(q, k));
test('prvi ponedeljak i poslednji petak u mesecu', () => {
  assert.deepEqual(days(t({ rep: { u: 'm', n: 1, nth: 1 } }), 100), ['2027-01-04', '2027-02-01', '2027-03-01', '2027-04-05']); assert.deepEqual(days(t({ date: '2027-01-29', rep: { u: 'm', n: 2, nth: -1 } }), 160), ['2027-01-29', '2027-03-26', '2027-05-28']);
  assert.deepEqual([nths(T), nths('2027-01-25'), nths('2027-01-29')], [[1], [4, -1], [-1]]); assert.deepEqual(follow({ u: 'm', n: 1, nth: 1 }, '2027-01-13'), { u: 'm', n: 1, nth: 2 });
});
test('kraj ponavljanja', () => {
  const q = t({ every: [1], kraj: '2027-01-18' }); assert.deepEqual(days(q, 60), [T, '2027-01-11', '2027-01-18']); assert.equal(expand([q], new Date(2027, 0, 19)).length, 0); assert.deepEqual(tidy([q], '2027-01-18'), [q]); assert.deepEqual(tidy([q], '2027-01-19'), []);
  assert.equal(lives(t({ every: [1], kraj: '2027-01-08' }), '2027-01-05'), false); assert.equal(lives(q, T), true);
});
test('natpisi', () => {
  const l = [t({ rep: { u: 'm', n: 1, nth: 1 } }), t({ date: '2027-01-13', rep: { u: 'm', n: 3, nth: 2 } }), t({ every: [1], kraj: '2027-03-01' }), t({ rep: { u: 'm', n: 12 } })]; assert.deepEqual(l.map(repeatLabel), ['Prvi ponedeljak u mesecu', 'Na 3 meseca: druga sreda', 'Pon, do 1. mart', 'Svake godine, 4. januar']);
  setLang('de'); assert.equal(repeatLabel(l[0]), 'Erster Montag im Monat'); setLang('en'); assert.equal(repeatLabel(l[0]), 'First Monday of the month'); setLang('sr');
});
test('jednom rečenicom, na tri jezika', () => {
  const go = (s: string) => { const q = parseTask(s, now, T); return [q?.title, q?.date, q?.time, q?.rep?.nth]; };
  assert.deepEqual(go('svakog prvog ponedeljka u mesecu u 18h sastanak stanara'), ['Sastanak stanara', T, '18:00', 1]); assert.deepEqual(go('svakog poslednjeg petka izveštaj'), ['Izveštaj', '2027-01-29', undefined, -1]); assert.deepEqual(go('druga sreda u mesecu frizer'), ['Frizer', '2027-01-13', undefined, 2]);
  assert.deepEqual(parseTask('svaki drugi ponedeljak frizer', now, T)?.rep, { u: 'n', n: 2 });
  setLang('en'); assert.deepEqual(go('every first monday of the month rent'), ['Rent', T, undefined, 1]); setLang('de'); assert.deepEqual(go('jeden letzten Freitag im Monat Bericht'), ['Bericht', '2027-01-29', undefined, -1]); setLang('hu'); assert.deepEqual(go('minden hónap első hétfőjén lakbér')[3], 1); setLang('sr');
});
test('izvoz u kalendar', () => { const s = toIcs([t({ time: '18:00', rep: { u: 'm', n: 1, nth: -1 }, date: '2027-01-29', kraj: '2027-06-01' })], now); assert.match(s, /RRULE:FREQ=MONTHLY;BYDAY=-1FR;UNTIL=20270601T235959/); });
