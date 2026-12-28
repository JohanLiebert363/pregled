import assert from 'node:assert/strict';
import { test } from 'node:test';
import { barEntries } from './bar.ts';

const at = (h: number) => new Date(2026, 11, 28, h).getTime() / 60e3;
test('traka: vreme, prva obaveza i kraj podataka', () => {
  const rows = [{ id: '1', time: '18:00', title: 'Trening' }, { id: '2', time: '', title: 'Mleko' }];
  const [day, evening, none, end] = barEntries([
    { min: at(13), slot: 'dan', hello: 'Dobar dan', lead: 'Suvo, najviše 8°.', p: 'w_vedro_dan', t: 7, w: 'Vedro', rows },
    { min: at(20), slot: 'vece', hello: 'Dobro veče', lead: 'Sutra kiša.', t: 0, w: 'Kiša', rows },
    { min: at(21), slot: 'vece', hello: 'Dobro veče', lead: 'Dan ti je slobodan.', rows: [] },
    { min: at(22), slot: 'vece', hello: 'Pregled', lead: 'Podaci su stari.', rows: [] },
  ]);
  assert.deepEqual([day.title, day.text, day.chip, day.photo], ['7° Vedro', '18:00 Trening', '7°', 'w_vedro_dan']);
  assert.equal(day.more, 'Suvo, najviše 8°.\n18:00 Trening\nMleko');
  assert.deepEqual([evening.title, evening.text], ['0° Kiša', 'Sutra 18:00 Trening']);
  assert.deepEqual([none.title, none.text, none.chip], ['Dobro veče', 'Dan ti je slobodan.', '']);
  assert.equal(end.title, '');
  assert.equal(day.at, new Date(2026, 11, 28, 13).getTime());
});
