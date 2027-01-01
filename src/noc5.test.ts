// Izazovi, tajmeri, lista želja, knjige i serije.
import assert from 'node:assert/strict';
import test from 'node:test';
import { addTitle, finish, goTo, inYear, NO_TITLES, parseTitle, rate, shelf } from './gledam.ts';
import { active, begin, type Challenges, mark, stateOf } from './izazovi.ts';
import { addTimer, change, face, hold, leftOf, more, NO_TIMERS, parseTimer, resume, type Timers } from './tajmeri.ts';
import { addWish, decide, kept, leftFor, NO_WISHES, open, parseWish } from './zelje.ts';

const now = new Date('2027-01-04T11:20:00');
test('izazov: dan, propušteno, niz i kraj', () => {
  const c = { ...begin('bez slatkiša', 7, new Date('2027-01-01T10:00')), done: ['2027-01-01', '2027-01-03'] }; assert.equal(c.title, 'Bez slatkiša');
  assert.deepEqual(stateOf(c, now), { day: 4, done: 2, missed: 1, over: false, today: false, row: 1 });
  let v: Challenges = { list: [c] }; v = mark(v, c.id, '2027-01-04', now); assert.equal(stateOf(v.list[0], now).row, 2); v = mark(v, c.id, '2027-01-05', now); assert.equal(v.list[0].done.length, 3); v = mark(v, c.id, '2026-12-31', now); assert.equal(v.list[0].done.length, 3);
  assert.equal(stateOf(v.list[0], new Date('2027-01-08T10:00')).over, true); assert.equal(active(v, new Date('2027-01-07T10:00')).length, 1); assert.equal(active(mark(v, c.id, '2027-01-07', new Date('2027-01-07T10:00')), new Date('2027-01-07T10:00')).length, 0);
});
test('tajmer: iz rečenice, pauza, još minut i pet mesta', () => {
  assert.deepEqual(parseTimer('testenina 9 min'), { name: 'Testenina', ms: 540e3 }); assert.deepEqual(parseTimer('1h 20 min pečenje'), { name: 'Pečenje', ms: 4800e3 }); assert.deepEqual(parseTimer('90 sek'), { name: '', ms: 90e3 }); assert.deepEqual(parseTimer('12'), { name: '', ms: 720e3 }); assert.deepEqual(parseTimer('tajmer 1,5 h'), { name: '', ms: 5400e3 }); assert.equal(parseTimer('testo'), null); assert.equal(parseTimer('30 h'), null);
  let v: Timers = NO_TIMERS; for (let i = 0; i < 5; i++) v = addTimer(v, { name: `T${i}`, ms: 60e3 * (i + 1) }, 0)!.v; assert.equal(addTimer(v, { name: 'x', ms: 60e3 }, 0), null); assert.equal(v.last.length, 5);
  v = change(v, 1, t => hold(t, 30e3)); const t = v.list[1]; assert.equal(leftOf(t, 1e9), 90e3); assert.equal(resume(t, 1e6).end, 1e6 + 90e3); assert.equal(more(t, 0).left, 150e3); assert.equal(more(v.list[0], 100e3).end, 160e3);
  assert.equal(face(4800e3), '1:20:00'); assert.equal(face(59001), '1:00'); assert.equal(face(0), '0:00');
});
test('želje: cena, čekanje i koliko nije potrošeno', () => {
  assert.deepEqual(parseWish('slušalice 15000 din', 'RSD'), { title: 'Slušalice', sum: 15000, cur: 'RSD' }); assert.deepEqual(parseWish('patike 120 eur', 'RSD'), { title: 'Patike', sum: 120, cur: 'EUR' }); assert.deepEqual(parseWish('sto 9500', 'RSD'), { title: 'Sto', sum: 9500, cur: 'RSD' }); assert.deepEqual(parseWish('bicikl', 'RSD'), { title: 'Bicikl' }); assert.equal(parseWish(' ', 'RSD'), null);
  let v = addWish({ ...NO_WISHES, wait: 7 }, { title: 'A', sum: 500, cur: 'RSD' }, new Date('2026-12-28T10:00')); v = addWish({ ...v, wait: 30 }, { title: 'B' }, now); assert.equal(leftFor(v.list[0], now), 0); assert.deepEqual(open(v, now).map(q => [q.w.title, q.left]), [['A', 0], ['B', 30]]);
  v = decide(v, v.list[0].id, 'ne', now); assert.deepEqual(kept(v), [{ cur: 'RSD', n: 500 }]); assert.equal(open(v, now).length, 1);
});
test('knjige i serije: broj strana, kraj, ocena i godina', () => {
  assert.deepEqual(parseTitle('Na Drini ćuprija 320', 'knjiga'), { name: 'Na Drini ćuprija', of: 320 }); assert.deepEqual(parseTitle('dark, 26 epizoda', 'serija'), { name: 'Dark', of: 26 }); assert.deepEqual(parseTitle('Blade Runner 2049', 'film'), { name: 'Blade Runner 2049' }); assert.deepEqual(parseTitle('1984', 'knjiga'), { name: '1984' });
  let v = addTitle(NO_TITLES, { name: 'A', of: 100 }, 1); v = addTitle(v, { name: 'a' }, 2); assert.equal(v.list.length, 1); v = goTo(v, '1', 40, now); assert.equal(shelf(v, 'knjiga').now.length, 1); v = goTo(v, '1', 400, now); assert.deepEqual([v.list[0].at, v.list[0].done], [100, '2027-01-04']); assert.equal(inYear(v, 'knjiga', 2027), 1);
  v = rate(v, '1', 4); assert.equal(v.list[0].stars, 4); assert.equal(rate(v, '1', 4).list[0].stars, undefined); v = goTo(v, '1', 50, now); assert.equal(v.list[0].done, undefined); assert.equal(finish(v, '1', now).list[0].at, 100);
});
