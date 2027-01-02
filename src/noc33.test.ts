// Biljke i „Bez toga”.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GROUPS, TOOLS, tryToday, waiting } from './alati.ts';
import { addQuit, DAY, NO_QUITS, type Quit, reached, slip, stateOf } from './bez.ts';
import { addPlant, dueDay, leftDays, NO_PLANTS, type Plant, real, saidWater, thirsty, toFeed, wait, water } from './biljke.ts';
import { dayKey } from './brief.ts';
import { soon } from './rokovi.ts';
import { NO_LOG } from './trening.ts';
import { entries } from './upis.ts';

const now = new Date(2027, 0, 4, 11, 20), pl = (o: Partial<Plant> = {}): Plant => ({ id: 'f', name: 'Fikus', warm: 7, cold: 14, log: ['2026-12-21'], ...o });
test('zimi ređe, leti češće, a nova je na redu odmah', () => {
  assert.equal(dueDay(pl(), now), '2027-01-04'); assert.equal(dueDay(pl({ log: ['2027-06-01'] }), now), '2027-06-08'); assert.equal(dueDay(pl({ log: [] }), now), '2027-01-04'); assert.equal(leftDays(pl({ log: ['2026-12-19'] }), now), -2);
  const v = { list: [pl(), pl({ id: 'k', name: 'Kaktus', cold: 45 })] }; assert.deepEqual(thirsty(v, now).map(p => p.id), ['f']); const w = water(water(v, ['f'], '2027-01-04'), ['f'], '2027-01-04'); assert.equal(w.list[0].log.length, 2); assert.equal(thirsty(w, now).length, 0);
  const d = wait(v, 'f', now); assert.equal(dueDay(d.list[0], now), '2027-01-06'); assert.equal(water(d, ['f'], '2027-01-05').list[0].later, undefined);
  assert.deepEqual([addPlant(NO_PLANTS, 'kaktus u kuhinji', 'x')!.list[0].cold, addPlant(NO_PLANTS, 'nešto', 'x')!.list[0].warm, addPlant(NO_PLANTS, ' ', 'x')], [45, 7, null]);
  assert.equal(real(pl({ log: ['2026-11-01', '2026-11-11', '2026-11-21', '2026-12-01'] }), now), 10); assert.equal(real(pl(), now), null);
  assert.deepEqual([toFeed(pl({ feed: true }), now), toFeed(pl({ feed: true }), new Date(2027, 4, 1)), toFeed(pl({ feed: true, fed: '2027-04-20' }), new Date(2027, 4, 1)), toFeed(pl(), new Date(2027, 4, 1))], [false, true, false, false]);
});
test('jedan podsetnik po danu za sve biljke', () => {
  const plants = { list: [pl(), pl({ id: 'o', name: 'Orhideja', cold: 10 }), pl({ id: 'k', name: 'Kaktus', log: ['2027-01-01'] })] }, l = soon({ plants }, now); assert.deepEqual(l.map(q => [dayKey(new Date(q.at)), new Date(q.at).getHours(), q.body]), [['2027-01-05', 9, 'Fikus, Orhideja.'], ['2027-01-15', 9, 'Kaktus.']]); assert.equal(soon({ plants }, now, { biljke: false }).length, 0);
});
test('rečenica o zalivanju', () => {
  const l = [{ id: 'f', name: 'Fikus u dnevnoj' }, { id: 'o', name: 'Orhideja' }]; assert.deepEqual(['zalila sam fikus', 'Zalio sam orhideju.', 'zalivene biljke', 'biljke su zalivene', 'zalila sam cveće', 'watered the plants'].map(t => saidWater(t, l)), [['f'], ['o'], 'sve', 'sve', 'sve', 'sve']);
  for (const t of ['zalij fikus sutra', 'zalila sam baštu kod bake', 'da li sam zalila fikus?']) assert.equal(saidWater(t, l), null, t); assert.equal(saidWater('zalila sam fikus', []), null);
  assert.deepEqual(entries('zalila sam fikus', now, '2027-01-04', { goals: [], log: NO_LOG, counters: [], plants: l }), [{ kind: 'biljke', ids: ['f'] }]);
});
test('bez toga: ciljevi, ušteda i prekid koji ne briše ranije', () => {
  const at = now.getTime(), q: Quit = { id: '1', title: 'Cigarete', from: at - 8 * DAY, runs: [], per: 20, cost: 450, cur: 'RSD' }, n = stateOf(q, at); assert.deepEqual([n.days, n.next, Math.round(n.part * 100), n.saved, n.skipped, n.best], [8, 14, 14, 3600, 160, 8]);
  const s = slip({ list: [q] }, '1', at).list[0], m = stateOf(s, at + DAY); assert.deepEqual([m.days, m.best, m.all, m.next, m.saved], [1, 8, 9, 3, 4050]); assert.deepEqual([stateOf(q, q.from).part, stateOf({ ...q, from: at - 1200 * DAY }, at).next], [0, 1460]); assert.equal(stateOf(q, q.from - DAY).days, 0);
  assert.deepEqual(reached({ list: [{ ...q, from: at - 7 * DAY - 36e5 }, q] }, now).map(r => r.m), [7]); assert.equal(addQuit({ list: [q] }, 'cigarete', '2', at, 'RSD'), null); assert.equal(addQuit(NO_QUITS, 'slatkiši', '2', at, 'RSD')!.list[0].title, 'Slatkiši');
  const w = waiting({ decks: { decks: [], days: {} }, things: { list: [] }, fasts: { now: null, list: [], goal: 14 }, menu: { recipes: [], plan: {} }, plants: { list: [pl()] }, quits: { list: [{ ...q, from: at - 7 * DAY - 36e5 }] } } as never, now); assert.deepEqual(w.map(x => x.win), ['biljke', 'bez']);
});
test('svaki alat je u tačno jednoj grupi, a osetljivi se ne nude sami', () => { assert.equal(new Set(TOOLS.map(t => t[0])).size, TOOLS.length); assert.ok(GROUPS.some(g => g[0] === 'Novac' && g[1].length === 10)); for (let d = 0; d < 120; d++) assert.notEqual(tryToday([], new Date(2027, 0, 1 + d), true)![0], 'bez'); });
