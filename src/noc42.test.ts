import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CalEvent, Day, Task, Weather } from './brief.ts';
import { outside, spots } from './napolju.ts';
import { freeSlots, message, NO_FREE, slotKey, slotText } from './slobodan.ts';

const now = new Date(2027, 0, 4, 11, 20), at = (d: number, h: number, m = 0) => new Date(2027, 0, d, h, m).getTime(), key = (d: number) => `2027-01-0${d}`;
const day = (d: number, rain = 5, temp = 12): Day => ({ key: key(d), min: 5, max: 14, code: 1, rain, sunrise: at(d, 7, 15), sunset: at(d, 16, 10), hours: Array.from({ length: 24 }, (_, h) => ({ t: at(d, h), temp, feels: temp, rain, code: rain > 50 ? 61 : 1, wind: 8, hum: 55 })) });
const w = (...days: Day[]): Weather => ({ fetched: 0, days }), ev = (d: number, a: number, b: number): CalEvent => ({ id: `${d}${a}`, title: 'x', start: at(d, a), end: at(d, b), allDay: false });
test('najbolje vreme napolju izbegava kišu, mrak i zauzeto', () => {
  const l = spots(w(day(4, 80), day(5), day(6, 5, -4)), 'setnja', [ev(5, 8, 13)], [], now); assert.ok(l.length > 0 && l.every(q => new Date(q.from).getDate() === 5 && (q.to <= at(5, 8) || q.from >= at(5, 13)))); assert.ok(l.every(q => q.to <= at(5, 16, 40)));
  assert.deepEqual(spots(w(day(4, 80)), 'setnja', [], [], now), []); assert.ok(spots(w(day(4)), 'setnja', [], [], now).every(q => q.from >= now.getTime()));
  assert.equal(spots(w(day(5), day(6, 90)), 'auto', [], [], now).length, 0); assert.ok(spots(w(day(5), day(6)), 'auto', [], [], now).length > 0);
  assert.ok(spots(w(day(5)), 'ves', [ev(5, 8, 16)], [], now).length > 0); const s = spots(w(day(5)), 'slike', [], [], now); assert.deepEqual(s.map(q => q.from), [at(5, 7, 15), at(5, 15, 20)]);
});
test('asistent kaže kad je najbolje', () => {
  const ask = (t: string) => outside(t, w(day(5)), [], [], now, () => 'sutra'); assert.match(ask('Kad je najbolje vreme za trčanje?')!, /^Trčanje: najbolje sutra, \d\d:\d\d–\d\d:\d\d\. Oko 12°, kiša 5%\.$/); assert.match(ask('kad da operem auto')!, /^Pranje auta/); assert.match(ask('when should i run')!, /^Trčanje/);
  for (const t of ['kakvo je vreme sutra', 'kad je trening', 'najbolje želje Ani', 'kupi deterdžent za veš']) assert.equal(ask(t), null, t);
});
test('slobodni termini za poruku', () => {
  const tasks: Task[] = [{ id: 'a', title: 'Sastanak', date: key(5), time: '10:00', len: 60, done: false }], l = freeSlots([ev(4, 12, 14)], tasks, { ...NO_FREE, days: 3 }, now);
  assert.deepEqual(l.map(q => `${slotKey(q).slice(8)} ${slotText(q)}`), ['04 14:15 14:15–18:00', '05 11:15 11:15–18:00', '06 09:00 09:00–18:00']); assert.equal(freeSlots([], [], { ...NO_FREE, days: 7 }, now).some(q => new Date(q.from).getDay() % 6 === 0), false);
  assert.equal(message(l.slice(0, 2), NO_FREE), 'Mogu u ovim terminima:\n• ponedeljak, 4. januar: 14:15–18:00\n• utorak, 5. januar: 11:15–18:00\nTreba nam oko 60 min. Šta ti odgovara?'); assert.deepEqual(freeSlots([ev(4, 9, 18)], [], { ...NO_FREE, days: 3, len: 600 }, now), []);
});
