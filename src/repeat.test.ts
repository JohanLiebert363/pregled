import assert from 'node:assert/strict';
import { test } from 'node:test';
import { agenda, airWord, atTime, feed, parseTask, type Task } from './brief.ts';
import { everyLabel, expand, firstDay, tidy, toggleTask } from './repeat.ts';

const now = new Date(2026, 11, 28, 17, 24), K = '2026-12-28'; // ponedeljak
const p = (s: string) => parseTask(s, now, K)!;
test('unos ponavljanja i dana u nedelji', () => {
  assert.deepEqual(p('svaki dan u 20h vitamini'), { title: 'Vitamini', date: K, time: '20:00', done: false, every: [0, 1, 2, 3, 4, 5, 6] });
  assert.equal(p('svakog dana u 8h vitamini').date, '2026-12-29'); // danas je 8h prošlo
  assert.deepEqual(p('radnim danima u 7h autobus').every, [1, 2, 3, 4, 5]);
  assert.deepEqual(p('vikendom trčanje').every, [6, 0]);
  const a = p('svake srede i petka u 18h trening'); assert.deepEqual([a.title, a.every, a.date, a.time], ['Trening', [3, 5], '2026-12-30', '18:00']);
  assert.deepEqual(p('četvrtkom bazen').every, [4]); assert.deepEqual(p('svaki utorak, četvrtak i subota teretana').every, [2, 4, 6]);
  const b = p('u petak u 10:30 zubar'); assert.deepEqual([b.title, b.date, b.time, b.every], ['Zubar', '2027-01-01', '10:30', undefined]);
  assert.equal(p('u ponedeljak sastanak').date, '2027-01-04');
  assert.equal(p('kupi petardu').title, 'Kupi petardu'); assert.equal(p('kupi peticu').every, undefined);
  assert.equal(parseTask('svaki dan', now, K), null);
});
test('natpis', () => {
  assert.deepEqual([[0, 1, 2, 3, 4, 5, 6], [5, 4, 3, 2, 1], [0, 6], [5, 3]].map(everyLabel), ['Svaki dan', 'Radnim danima', 'Vikendom', 'Sre, pet']);
  assert.equal(firstDay([1], '18:00', now), K); assert.equal(firstDay([1], '17:00', now), '2027-01-04');
});
test('primerci, završavanje i čišćenje', () => {
  const raw: Task[] = [{ id: 'a', title: 'Vitamini', date: '2026-12-20', time: '08:00', done: false, every: [0, 1, 2, 3, 4, 5, 6] }, { id: 'b', title: 'Hleb', date: '2026-12-27', done: false }];
  const all = expand(raw, now); assert.equal(all.length, 10); assert.equal(all[0].id, `a@${K}`);
  assert.deepEqual(agenda([], all, K, true).map(r => [r.title, r.sub]), [['Vitamini', 'Svaki dan'], ['Hleb', 'Ostalo od ranije']]);
  const done = toggleTask(raw, all[0], K); assert.deepEqual(done[0].doneOn, [K]); assert.equal(done[0].done, false);
  const again = expand(done, now); assert.deepEqual([again[0].done, again[1].done], [true, false]);
  assert.deepEqual(toggleTask(done, again[0], K)[0].doneOn, []);
  assert.deepEqual([toggleTask(raw, all[9], K)[1].done, toggleTask(raw, all[9], K)[1].date], [true, K]);
  assert.equal(tidy(raw, K), raw); assert.deepEqual(tidy(done, '2026-12-29')[0].doneOn, []);
  assert.deepEqual(tidy([{ ...raw[1], done: true }], K), []);
  assert.equal(expand([{ ...raw[0], date: '2026-12-31' }], now)[0].date, '2026-12-31');
});
test('vazduh i AI kartica', () => {
  assert.deepEqual([0, 20, 21, 60, 61, 100, 180].map(airWord), ['dobar', 'dobar', 'prihvatljiv', 'umeren', 'loš', 'veoma loš', 'izuzetno loš']);
  const on = { ai: true, alarm: false, sledece: false, vreme: true, rezime: false, obaveze: false, nedelja: false, vesti: false };
  const w = (aqi?: number) => ({ fetched: 0, days: [{ key: K, min: 0, max: 5, code: 2, rain: 0, sunrise: 0, sunset: 0, hours: [{ t: atTime(K, '17:00'), temp: 3, feels: 3, rain: 0, code: 2, aqi }] }] });
  const f = feed('dan', now, w(85), [], [], on); assert.deepEqual(f.map(c => c.id), ['ai', 'vazduh']); assert.equal((f[1] as any).title, 'Vazduh je veoma loš');
  assert.deepEqual(feed('dan', now, w(40), [], [], on).map(c => c.id), ['ai']); assert.deepEqual(feed('dan', now, w(), [], [], on).map(c => c.id), ['ai']);
});
