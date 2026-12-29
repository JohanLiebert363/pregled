import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays, agenda, airWord, atTime, dayKey, feed, parseTask, type Task } from './brief.ts';
import { setLang } from './i18n.ts';
import { everyLabel, expand, firstDay, occurs, onlyDay, repeatLabel, skipDay, tidy, toggleTask } from './repeat.ts';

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
const rep = (date: string, o: Partial<Task>): Task => ({ id: 'r', title: 'R', date, done: false, ...o }), days = (t: Task, n: number, from = new Date(2026, 11, 30, 9)) => Array.from({ length: n }, (_, i) => dayKey(addDays(from, i))).filter(k => occurs(t, k));
test('na više nedelja, meseci i dana', () => {
  setLang('sr');
  // Druga nedelja se broji od nedelje u kojoj je obaveza počela, i preko Nove godine.
  assert.deepEqual(days(rep('2026-12-30', { every: [1, 3], rep: { u: 'n', n: 2 } }), 30), ['2026-12-30', '2027-01-11', '2027-01-13', '2027-01-25', '2027-01-27']);
  assert.deepEqual(days(rep('2026-12-31', { rep: { u: 'm', n: 1 } }), 130), ['2026-12-31', '2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30']);
  assert.deepEqual(days(rep('2026-12-30', { rep: { u: 'm', n: 2, last: true } }), 130), ['2026-12-31', '2027-02-28', '2027-04-30']);
  assert.deepEqual(days(rep('2026-12-30', { rep: { u: 'd', n: 3 } }), 8), ['2026-12-30', '2027-01-02', '2027-01-05']);
  assert.deepEqual([rep('2026-12-15', { rep: { u: 'm', n: 1 } }), rep('2026-12-15', { rep: { u: 'm', n: 3, last: true } }), rep('2026-12-15', { rep: { u: 'd', n: 2 } }), rep('2026-12-15', { every: [2], rep: { u: 'n', n: 2 } })].map(repeatLabel), ['Svakog 15. u mesecu', 'Na 3 meseca, poslednjeg dana', 'Na 2 dana', 'Na 2 nedelje: uto']);
  assert.deepEqual(expand([rep('2027-03-15', { rep: { u: 'm', n: 1 } })], new Date(2026, 11, 30)).map(t => t.date), ['2027-03-15']); // daleko, ali se vidi
});
test('izmena i brisanje samo jednog dana ne diraju ostale', () => {
  const l = [rep('2026-12-30', { every: [3], time: '18:00' })], moved = onlyDay(l, 'r', '2027-01-06', { ...l[0], date: '2027-01-07', time: '20:00' }, 'nov');
  assert.deepEqual(expand(moved, new Date(2026, 11, 30, 9)).map(t => [t.date, t.time]), [['2026-12-30', '18:00'], ['2027-01-07', '20:00']]);
  assert.equal(moved[1].every, undefined); assert.equal(occurs(moved[0], '2027-01-13'), true);
  assert.deepEqual(days(skipDay(l, 'r', '2027-01-06')[0], 20), ['2026-12-30', '2027-01-13']); assert.equal(tidy(skipDay(l, 'r', '2027-01-06'), '2027-01-07')[0].skip?.length, 0);
});
test('ponavljanje se razume i kad se kaže', () => {
  const said = (s: string) => { const t = parseTask(s, new Date(2026, 11, 30, 9), '2026-12-30'); return t && [t.title, t.date, t.every, t.rep]; };
  assert.deepEqual(said('svake druge srede u 18h trening'), ['Trening', '2026-12-30', [3], { u: 'n', n: 2 }]);
  assert.deepEqual(said('poslednjeg dana u mesecu izveštaj')?.[3], { u: 'm', n: 1, last: true }); assert.deepEqual(said('svaka 3 dana zalij cveće')?.[3], { u: 'd', n: 3 });
});
