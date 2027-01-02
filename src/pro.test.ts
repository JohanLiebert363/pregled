import assert from 'node:assert/strict';
import test from 'node:test';
import { atTime, type CalEvent, dayKey, hhmm, type Task } from './brief.ts';
import { type Offer, pricesOf } from './cene.ts';
import { type History, record, reportDue, weekOf } from './istorija.ts';
import { gather, MOST, NAG, nearest, plan } from './notify.ts';
import { apply, arrange, frame, gaps, lengthOf, movable, worth } from './slozi.ts';
import type { Settings } from './store.ts';

const D = '2026-12-30', now = new Date(2026, 11, 30, 9, 2); // sreda
const task = (id: string, p: Partial<Task> = {}): Task => ({ id, title: id, date: D, done: false, ...p });
const event = (from: string, to: string, p: Partial<CalEvent> = {}): CalEvent => ({ id: from, title: 'x', start: atTime(D, from), end: atTime(D, to), allDay: false, ...p });
const place = (tasks: Task[], events: CalEvent[], from = '08:00', to = '21:00', at = now) => { const list = movable(tasks, D, at), w = frame(D, at, from, to); const r = arrange(list.map(t => ({ id: t.id, len: lengthOf(t) })), gaps(events, tasks, new Set(list.map(t => t.id)), w.from, w.to)); return { ...r, said: r.placed.map(p => `${p.id} ${hhmm(p.at)}`) }; };

test('složi dan: obaveze stanu između zakazanog, bez preklapanja', () => {
  const tasks = [task('a', { len: 60 }), task('b', { len: 30 }), task('c', { len: 120 }), task('fiksno', { time: '13:00', len: 60 })], events = [event('10:30', '12:00'), event('00:00', '23:59', { allDay: true })];
  const r = place(tasks, events);
  // Od 9:07 do 10:20 staje samo prva, druga tek posle sastanka.
  assert.deepEqual(r.said, ['a 09:15', 'b 12:15', 'c 14:15']); assert.deepEqual(r.left, []);
  const busy = [...events.filter(e => !e.allDay).map(e => [e.start, e.end]), [atTime(D, '13:00'), atTime(D, '14:00')], ...r.placed.map(p => [p.at, p.at + p.len * 60e3])].sort((x, y) => x[0] - y[0]);
  for (let i = 1; i < busy.length; i++) assert.ok(busy[i][0] >= busy[i - 1][1]);
});
test('složi dan: kasnija kraća obaveza popuni rupu, a ono što ne staje ostaje bez vremena', () => {
  const r = place([task('duga', { len: 120 }), task('kratka', { len: 15 })], [event('10:00', '12:00')], '08:00', '14:30');
  assert.deepEqual(r.said, ['kratka 09:15', 'duga 12:15']);
  assert.deepEqual(place([task('duga', { len: 180 })], [event('10:00', '19:00')]).left, ['duga']);
  assert.deepEqual(place([task('x')], [], '08:00', '21:00', new Date(2026, 11, 30, 22, 0)).left, ['x']); // dan je gotov
});
test('složi dan: šta sme da se pomera', () => {
  const ids = (l: Task[]) => movable(l, D, now).map(t => t.id);
  assert.deepEqual(ids([task('bez'), task('juče', { date: '2026-12-29' }), task('gotovo', { done: true }), task('zakazano', { time: '15:00' }), task('prošlo', { time: '08:00' }), task('složeno', { time: '16:00', slozeno: true }), task('ponavlja', { every: [3] }), task('r@2026-12-30'), task('sutra', { date: '2026-12-31' })]), ['juče', 'bez', 'prošlo', 'složeno']);
  assert.equal(worth([task('a')], now), 0); assert.equal(worth([task('a'), task('b')], now), 2);
  assert.equal(lengthOf({ title: 'Pozovi zubara' }), 15); assert.equal(lengthOf({ title: 'Trening' }), 60); assert.equal(lengthOf({ title: 'Trening', len: 45 }), 45); assert.equal(lengthOf({ title: 'Nešto' }), 30);
});
test('složi dan: upis menja samo složene i prebaci juče na danas', () => {
  const list = [task('juče', { date: '2026-12-29', note: 'n' }), task('druga', { time: '10:00' })], out = apply(list, [{ id: 'juče', at: atTime(D, '09:15'), len: 30 }]);
  assert.deepEqual(out[0], { ...list[0], date: D, time: '09:15', len: 30, slozeno: true }); assert.equal(out[1], list[1]);
});

const S = { on: { jutro: false, dan: false, vece: false }, cards: {}, tell: { racuni: false, datumi: false } } as unknown as Settings;
test('podsetnik koji ne odustaje: ponavlja se dok se ne štiklira', () => {
  const at = (l: Task[], t = now) => plan(S, null, [], l, t).map(p => hhmm(p.at)).sort();
  assert.deepEqual(at([task('lek', { time: '10:00', uporno: true })]), ['10:00', '10:10', '10:30', '11:00', '12:00', '14:00']); assert.equal(NAG.length, 5);
  assert.deepEqual(at([task('lek', { time: '10:00', uporno: true })], new Date(2026, 11, 30, 10, 45)), ['11:00', '12:00', '14:00']); // vreme je prošlo, a i dalje podseća
  assert.deepEqual(at([task('lek', { time: '10:00', uporno: true, done: true })]), []); assert.deepEqual(at([task('lek', { time: '10:00' })]), ['10:00']);
  assert.deepEqual(at([task('lek', { time: '10:00', uporno: true, date: '2027-01-03' })]), ['10:00']); // daleki dan dobija ponavljanja kad priđe
  assert.deepEqual(plan(S, null, [], [task('lek', { time: '10:00', uporno: true })], now)[0].task, { id: 'lek', date: D });
  assert.equal(gather([{ at: 1, title: 'a', body: '', task: { id: 'a', date: D } }, { at: 2, title: 'b', body: '' }])[0].task, undefined); // jedno dugme ne može da završi dve
});

test('istorija: beleži završeno, pamti obrisano, zaboravlja vraćeno', () => {
  let h: History = record({}, [task('a'), task('b', { done: true })], now); assert.deepEqual(h[D], { d: [{ id: 'b', t: 'b', h: 9 }], p: 2 });
  assert.equal(record(h, [task('a'), task('b', { done: true })], new Date(2026, 11, 30, 18)), h); // ništa novo
  h = record(h, [task('a', { done: true })], new Date(2026, 11, 30, 18)); assert.deepEqual(h[D].d.map(x => [x.id, x.h]), [['b', 9], ['a', 18]]);
  h = record(h, [task('a')], now); assert.deepEqual([h[D].d.length, h[D].p], [1, 2]);
  assert.deepEqual(record({}, [], now), {}); assert.deepEqual(Object.keys(record({ '2025-01-01': { d: [], p: 1 } }, [task('a')], now)), [D]); // staro se briše
});
test('nedelja: zbir, poređenje sa istim brojem dana i najbolji dan', () => {
  const day = (n: number, p = n, hour = 9) => ({ d: Array.from({ length: n }, (_, i) => ({ id: `${i}`, t: 't', h: hour })), p });
  const h: History = { '2026-12-21': day(1), '2026-12-22': day(2), '2026-12-23': day(1), '2026-12-26': day(9), '2026-12-28': day(2, 4), '2026-12-29': day(4, 4), [D]: day(1, 5, 20) };
  const w = weekOf(h, [{ id: 'n', title: 'Voda', days: ['2026-12-27', '2026-12-28', D], goal: 3 }], now);
  assert.deepEqual([w.from, w.to, w.done, w.before, w.best, w.slot, w.open], ['2026-12-28', '2027-01-03', 7, 4, '2026-12-29', 'jutro', true]);
  assert.equal(w.rate, Math.round(7 / 9 * 100)); assert.deepEqual(w.habits, [{ title: 'Voda', n: 2, goal: 3 }]); // današnje nezavršeno još ne kvari procenat
  const last = weekOf(h, [], now, 1); assert.deepEqual([last.from, last.done, last.before, last.open], ['2026-12-21', 13, 0, false]);
  assert.equal(weekOf({ [D]: 'x' } as unknown as History, [], now).done, 0); // pokvaren zapis iz kopije
  assert.deepEqual([new Date(2027, 0, 3, 12), new Date(2027, 0, 3, 18), new Date(2027, 0, 4, 8), now].map(reportDue), [null, 0, 1, null]); assert.equal(dayKey(now), D);
});

test('cene: besplatni dani samo kad posle njih ide ista redovna cena', () => {
  const free = (period: string) => ({ price: '0', micros: 0, period }), paid = (micros = 7e6, period = 'P1M') => ({ price: '7 $', micros, period });
  const base: Offer = { product: 'pregled_pro', promo: false, offer: 'osnova', phases: [paid()] }, promo = (...phases: Offer['phases']): Offer => ({ product: 'pregled_pro', promo: true, offer: 'proba', phases });
  assert.deepEqual(pricesOf([promo(free('P1W'), paid()), base])[0].trial, { offer: 'proba', days: 7 }); assert.equal(pricesOf([promo(free('P14D'), paid()), base])[0].trial?.days, 14);
  for (const bad of [promo(free('P1W'), paid(9e6)), promo(paid(1e6), paid()), promo(free('P1W'), paid(7e6, 'P1Y')), promo(free('P1Y'), paid()), { ...promo(free('P1W'), paid()), product: 'pregled_business' }]) assert.equal(pricesOf([bad, base])[0].trial, undefined);
  assert.equal(pricesOf([base])[0].offer, 'osnova');
});
test('previše podsetnika: ostaju najbliži', () => {
  const many = Array.from({ length: 700 }, (_, i) => ({ at: (700 - i) * 60e3, title: `${i}`, body: '' })), kept = nearest(many, MOST.android);
  assert.equal(kept.length, 400); assert.equal(kept[0].at, 60e3); assert.ok(kept.every((p, i) => !i || p.at > kept[i - 1].at));
});
