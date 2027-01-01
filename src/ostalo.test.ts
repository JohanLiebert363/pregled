import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays, dayKey } from './brief.ts';
import { look, lengths, markOf, NO_CYCLE, often, starts, toggleDay, toggleFelt, type Cycle } from './ciklus.ts';
import { moon, rangeOf, reading, SIGNS } from './horoskop.ts';
import { addMeal, coachText, dropMeal, eaten, estimate, FOODS, NO_FOOD, readEstimate, totalOn, usuals } from './hrana.ts';
import { begin, draw, finish, type Live, meters, pack, pause, paceNow, resume, sayTime, seconds, splits, step, unpack } from './ruta.ts';
import { past, readiness, sayOf } from './spremnost.ts';
import { addRun, NO_LOG } from './trening.ts';
import type { HealthDay } from './zdravlje.ts';

test('mesec: poznati puni i mladi, i horoskop isti za isti dan', () => {
  // Pun 3. 1. 2026. u 10:03 UTC, mlad 18. 1. 2026. u 19:52 UTC, pun 22. 1. 2027. u 12:17 UTC.
  assert.equal(moon(new Date(Date.UTC(2026, 0, 3, 10))).name, 'Pun mesec'); assert.equal(moon(new Date(Date.UTC(2026, 0, 18, 20))).name, 'Mlad mesec'); assert.ok(moon(new Date(Date.UTC(2027, 0, 22, 12))).light > 0.98);
  const full = moon(new Date(2027, 0, 10, 12)).full; assert.ok(full >= '2027-01-21' && full <= '2027-01-23', full);
  assert.deepEqual(rangeOf('ovan'), ['03-21', '04-19']); assert.deepEqual(rangeOf('jarac'), ['12-22', '01-19']);
  assert.deepEqual(reading('rak', '2027-01-01'), reading('rak', '2027-01-01')); const all = SIGNS.map(s => JSON.stringify(reading(s[0], '2027-01-01'))); assert.equal(new Set(all).size, 12);
  for (let i = 0; i < 60; i++) { const r = reading('lav', `d${i}`); for (const q of [r.love, r.work, r.body]) assert.ok(q.stars >= 2 && q.stars <= 5); }
});
test('ciklus: počeci, dužina, naredni, kašnjenje i preskočen upis', () => {
  let c: Cycle = NO_CYCLE; assert.equal(look(c, '2027-01-01'), null);
  for (const a of ['2026-10-10', '2026-11-07', '2026-12-07']) for (let i = 0; i < 5; i++) if (i !== 3) c = toggleDay(c, dayKey(addDays(new Date(`${a}T12:00:00`), i)));
  assert.deepEqual(starts(c), ['2026-10-10', '2026-11-07', '2026-12-07']); assert.deepEqual(lengths(c), [28, 30]);
  const v = look(c, '2027-01-01')!; assert.deepEqual([v.day, v.length, v.next, v.left, v.phase, v.guess], [26, 29, '2027-01-05', 4, 'kraj', false]); assert.deepEqual(v.fertile, ['2026-12-17', '2026-12-23']);
  assert.equal(look(c, '2027-01-08')!.left, -3); assert.equal(look(c, '2026-12-08')!.phase, 'krv'); assert.equal(look(c, '2026-12-20')!.phase, 'ovulacija'); assert.equal(look(c, '2027-06-01'), null);
  assert.equal(markOf(c, v, '2026-12-08', '2027-01-01'), 'krv'); assert.equal(markOf(c, v, '2027-01-06', '2027-01-01'), 'ocekivano'); assert.equal(markOf(c, v, '2027-01-17', '2027-01-01'), 'plodno'); assert.equal(markOf(c, v, '2027-01-28', '2027-01-01'), null);
  const one = look(toggleDay(NO_CYCLE, '2026-12-30'), '2027-01-01')!; assert.ok(one.guess && one.length === 28);
  let f = toggleFelt(c, '2026-12-07', 'umor'); f = toggleFelt(f, '2026-11-07', 'umor'); assert.deepEqual(often(f), ['umor']); assert.deepEqual(toggleFelt(f, '2026-12-07', 'umor').felt['2026-12-07'], undefined);
});
test('hrana: procena sa telefona, ručne kalorije i odgovor AI-ja', () => {
  const e = estimate('2 jaja, 100 g pilećeg belog i parče hleba')!; assert.equal(e.kcal, 157 + 165 + 89); assert.ok(e.p > 45 && e.p < 50);
  assert.equal(estimate('0,5 l mleka')!.kcal, 275); assert.equal(estimate('dve banane')!.kcal, 214); assert.equal(estimate('2 eggs and 50 g rice')!.kcal, 222); assert.equal(estimate('mamina čorba iznenađenja i ufo'), null); assert.equal(estimate(''), null); assert.equal(estimate('100 g'), null); assert.equal(estimate('burek 650 kcal')!.kcal, 650); assert.equal(estimate('nešto 300 kcal')!.kcal, 300); assert.equal(estimate('300 kcal')!.kcal, 300);
  assert.equal(estimate('sira i medved'), null); assert.equal(new Set(FOODS).size, FOODS.length);
  assert.equal(eaten('pojeo sam 2 jaja'), '2 jaja'); assert.equal(eaten('ručak: pasulj i hleb'), 'pasulj i hleb'); assert.equal(eaten('večera kod mene u 20h'), null);
  const n = new Date(2027, 0, 1, 12); let v = addMeal(NO_FOOD, '2 jaja', e, n); v = addMeal(v, '2 jaja', e, n, true); assert.equal(totalOn(v, '2027-01-01').kcal, 822); assert.equal(usuals(v).length, 1); assert.equal(new Set(v.list.map(m => m.id)).size, 2); assert.equal(dropMeal(v, v.list[0].id).list.length, 1); assert.match(coachText(v, n, ''), /822 kcal/);
  assert.deepEqual(readEstimate('Evo: {"kcal": 520.4, "p": 30, "c": 40, "f": 20.05}'), { kcal: 520, p: 30, c: 40, f: 20.1 }); assert.equal(readEstimate('{}'), null); assert.equal(readEstimate('{"kcal": 99999, "p": 1, "c": 1, "f": 1}'), null); assert.equal(readEstimate('ne znam'), null);
});
const T0 = 1_800_000_000_000, run = (v: Live, n: number, from: number, t: number, near = 8) => { for (let i = 0; i < n; i++) v = step(v, { lat: 44.8 + (from + i) * 0.00009, lon: 20.46, t: t + i * 3000, near }); return v; };
test('ruta: put, pauza, skokovi, kilometri i zapis', () => {
  assert.ok(Math.abs(meters([44.8, 20.46], [44.81, 20.46]) - 1112) < 2);
  let v = run(begin(T0), 251, 0, T0); assert.ok(Math.abs(v.km - 2.502) < 0.01, `${v.km}`); assert.equal(seconds(v, T0 + 750e3), 750);
  const jump = step(v, { lat: 45.5, lon: 20.46, t: T0 + 753e3, near: 5 }); assert.equal(jump, v); assert.equal(step(v, { lat: 44.9, lon: 20.46, t: T0 + 753e3, near: 80 }), v); assert.equal(step(v, { lat: v.dots.at(-1)![0] + 0.00001, lon: 20.46, t: T0 + 753e3, near: 5 }), v);
  const s = splits(v); assert.equal(s.length, 2); assert.ok(s.every(q => Math.abs(q - 300) < 3), s.join()); assert.ok(Math.abs(paceNow(v)! - 5) < 0.1);
  v = pause(v, T0 + 750e3); assert.equal(step(v, { lat: 44.83, lon: 20.46, t: T0 + 800e3 }), v); v = resume(v, T0 + 1050e3); const km = v.km; v = run(v, 11, 500, T0 + 1050e3); assert.ok(Math.abs(v.km - km - 0.1) < 0.005, 'prostor preko pauze se ne računa'); assert.equal(seconds(v, T0 + 1080e3), 780);
  const p = unpack(pack(v)); assert.equal(p.length, 2); assert.ok(meters(p[0][0], v.dots[0]) < 2 && meters(p[1].at(-1)!, v.dots.at(-1)!) < 2); assert.ok(draw(p, 300, 200)!.d.startsWith('M')); assert.equal(draw([], 300, 200), null);
  const r = finish(v, T0 + 1080e3, '2027-01-01')!; assert.equal(r.min, 13); assert.ok(r.path!.length < 200); assert.equal(finish(begin(T0), T0 + 60e3, '2027-01-01'), null); assert.equal(sayTime(3725), '1:02:05'); assert.equal(sayTime(65), '1:05');
  let l = NO_LOG; for (let i = 0; i < 70; i++) l = addRun(l, { ...r, id: `${i}` }); assert.equal(l.runs!.filter(q => q.path).length, 60);
});
test('spremnost: bez podataka nema broja, a poredi se sa svojim prosekom', () => {
  const keys = Array.from({ length: 10 }, (_, i) => dayKey(addDays(new Date(2026, 11, 23), i))), today = keys.at(-1)!, days = (min: number | null): HealthDay[] => keys.map((key, i) => ({ key, steps: null, sleep: (i === 9 ? min : 480) === null ? null : { min: (i === 9 ? min : 480)!, from: 0, to: 0, phases: {} } }));
  assert.equal(readiness(keys.map(key => ({ key, steps: null, sleep: null })), { hrv: null, rest: null }, 8, today).score, null);
  const h = (ms: number, bpm: number) => ({ hrv: keys.map((day, i) => ({ day, ms: i === 9 ? ms : 50 + (i % 3) * 4 })), rest: keys.map((day, i) => ({ day, bpm: i === 9 ? bpm : 56 + (i % 3) })) });
  const good = readiness(days(490), h(64, 54), 8, today).score!, usual = readiness(days(480), h(54, 57), 8, today).score!, bad = readiness(days(300), h(32, 68), 8, today).score!; assert.ok(good > usual && usual > bad, `${good} ${usual} ${bad}`); assert.equal(sayOf(bad), 'slabo'); assert.equal(sayOf(good), 'dobro');
  const few = readiness(days(480), { hrv: h(50, 50).hrv.slice(-3), rest: null }, 8, today); assert.equal(few.pieces[1].part, null); assert.equal(few.pieces[1].have, 2); assert.equal(few.score, 100); assert.equal(past(days(480), h(54, 57), 8).length, 10);
});
