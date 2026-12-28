import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advice, agenda, agendaLine, atTime, type Day, parseTask, plural, slotFor, targetDate, weatherLine } from './brief.ts';
const now = new Date(2026, 11, 28, 17, 24), K = '2026-12-28';
const day = (code: (h: number) => number, temp = 5): Day => ({ key: K, min: 0, max: 7.6, code: 3, rain: 0, sunrise: 0, sunset: 0,
  hours: Array.from({ length: 24 }, (_, h) => ({ t: atTime(K, `${h}:00`), temp, feels: temp, rain: code(h) > 50 ? 80 : 0, code: code(h) })) });
test('unos obaveze', () => {
  const p = (s: string) => parseTask(s, now, K);
  assert.deepEqual(p('sutra u 18h trening'), { title: 'Trening', date: '2026-12-29', time: '18:00', done: false });
  assert.deepEqual(p('Zubar 9:30'), { title: 'Zubar', date: K, time: '09:30', done: false });
  assert.deepEqual(p('prekosutra u 7:05, voz'), { title: 'Voz', date: '2026-12-30', time: '07:05', done: false });
  assert.equal(p('kupi 2 hleba')!.time, undefined); assert.equal(p('kupi 2 hleba')!.title, 'Kupi 2 hleba');
  assert.equal(p('  '), null); assert.equal(p('sutra'), null);
});
test('rečenice o vremenu', () => {
  const r = day(h => (h >= 14 && h < 19 ? 61 : 2));
  assert.equal(weatherLine(r, atTime(K, '7:00')), 'Kiša od 14h do 19h, najviše 8°.');
  assert.equal(weatherLine(r, atTime(K, '15:30')), 'Kiša do 19h, najviše 8°.');
  assert.equal(weatherLine(r, atTime(K, '20:00')), 'Oblačno, najviše 8°.');
  assert.equal(weatherLine(day(h => (h >= 22 ? 73 : 1)), 0, true), 'Sutra sneg od 22h, najviše 8°.');
  assert.match(advice(r, 0), /kišobran.*jakna/); assert.equal(advice(day(() => 0, 20), 0), '');
});
test('raspored', () => {
  const ev = [{ id: '1', title: 'Sastanak', start: atTime(K, '18:00'), end: atTime(K, '19:00'), allDay: false }];
  const ts = [{ id: 'a', title: 'Staro', date: '2026-12-27', done: false }, { id: 'b', title: 'Sutra', date: '2026-12-29', done: false }];
  const rows = agenda(ev, ts, K, true);
  assert.deepEqual(rows.map(r => r.title), ['Sastanak', 'Staro']);
  assert.equal(agendaLine(rows, 'dan', now.getTime()), 'Sledeće: Sastanak u 18:00.');
  assert.equal(agendaLine([rows[1]], 'dan', now.getTime()), 'Na spisku je 1 stavka.');
  assert.equal(agendaLine([], 'vece', 0), 'Dan ti je slobodan.');
});
test('delovi dana i množina', () => {
  assert.equal(slotFor(now), 'vece'); assert.equal(targetDate('vece', now).getDate(), 29);
  assert.equal(targetDate('vece', new Date(2026, 11, 29, 1)).getDate(), 29);
  assert.deepEqual([1, 2, 5, 11, 12, 21, 22].map(n => plural(n, 'a', 'b', 'c')), ['1 a', '2 b', '5 c', '11 c', '12 c', '21 a', '22 b']);
});
