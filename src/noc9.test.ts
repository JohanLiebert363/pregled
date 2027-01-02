// Godina u brojevima, značke, pretplate i pretvarač mera.
import assert from 'node:assert/strict';
import test from 'node:test';
import { type All, badges, BADGES, keepWon, yearOf, years } from './godina.ts';
import { convert, GROUPS, type Group, parseMeasure, pretty } from './mere.ts';
import { EMPTY } from './poeni.ts';
import { cancelOn, look, NO_SUBS, perYear, setFixed, setUse } from './pretplate.ts';
import type { Bill } from './racuni.ts';

const now = new Date('2027-01-04T11:20:00');
const none: All = { score: EMPTY, history: {}, habits: [], gym: { days: {}, own: [] }, water: { goal: 8, days: {} }, focus: {}, journal: {}, spends: [], titles: { list: [], kind: 'knjiga' }, wishes: { list: [], wait: 30 }, decks: { decks: [], days: {} }, breaths: { pace: 'kutija', min: 3, days: {} } as unknown as All['breaths'], routines: { list: [], now: null, days: {} }, letters: { list: [] } };
test('godina: svaka godina ima samo svoje dane', () => {
  const v: All = { ...none, score: { ...EMPTY, days: { '2026-12-30': [3, 30], '2026-12-31': [2, 20], '2027-01-02': [1, 50] } }, history: { '2026-12-30': { p: 3, d: [{ id: 'a', t: 'Zubar', h: 9 }, { id: 'b', t: 'Hleb', h: 10 }] }, '2026-12-31': { p: 1, d: [{ id: 'c', t: 'hleb', h: 10 }] } } as All['history'], habits: [{ id: 'h', title: 'Čitanje', days: ['2026-12-30', '2027-01-01', '2027-01-02'] }], journal: { '2026-12-31': { m: 4 }, '2026-12-30': { m: 3 } }, gym: { days: { '2026-12-29': { a: [] } }, own: [], runs: [{ id: 'r', d: '2026-12-28', km: 5.25, min: 30 }] }, spends: [{ id: 's', title: 'x', amount: 1000, cur: 'RSD', date: '2026-05-01', cat: 'hrana' }], wishes: { wait: 30, list: [{ id: 'w', title: 'W', sum: 500, cur: 'EUR', from: '2026-01-01', wait: 30, end: { how: 'ne', d: '2026-02-01' } }] } };
  const y = yearOf(v, 2026); assert.deepEqual([y.done, y.points, y.months[11], y.top, y.ticks, y.km, y.gym, y.mood, y.active], [5, 50, 5, { t: 'hleb', n: 2 }, 1, 5.3, 1, 3.5, 4]); assert.deepEqual(y.spent, [{ cur: 'RSD', n: 1000 }]); assert.deepEqual(y.kept, [{ cur: 'EUR', n: 500 }]); assert.equal(yearOf(v, 2027).done, 1); assert.deepEqual(years(v, now), [2027, 2026]); assert.equal(yearOf(none, 2027).mood, null);
});
test('značke: pragovi rastu, a osvojeno ostaje', () => {
  for (const b of Object.values(BADGES)) assert.ok(b.steps[0] < b.steps[1] && b.steps[1] < b.steps[2]); assert.ok(badges(none).every(b => b.level === 0 && b.part === 0));
  const v = { ...none, score: { ...EMPTY, days: { '2026-12-30': [130, 30] as [number, number] } } }, b = badges(v).find(q => q.k === 'obaveze')!; assert.deepEqual([b.level, b.next, +b.part.toFixed(3)], [1, 250, 0.467]);
  const w = keepWon({}, badges(v)); assert.equal(w.obaveze, 1); assert.equal(keepWon(w, badges(v)), w); assert.equal(keepWon({ obaveze: 3 }, badges(v)).obaveze, 3);
});
test('pretplate: godišnje, ušteda i dan za otkazivanje', () => {
  const B = (id: string, o: Partial<Bill>): Bill => ({ id, title: id, amount: 10, cur: 'EUR', due: '2027-01-20', day: 20, every: 'mesec', ...o }), l = [B('film', {}), B('domen', { amount: 15, every: 'godina' }), B('struja', { amount: 5000, cur: 'RSD' }), B('kazna', { every: 'jednom' })]; assert.equal(perYear(l[0]), 120);
  let v = setFixed(NO_SUBS, 'struja'); v = setUse(v, 'film', 'ne'); const q = look(l, v); assert.deepEqual([q.rows.map(b => b.id), q.fixed.map(b => b.id)], [['film', 'domen'], ['struja']]); assert.deepEqual(q.all, [{ cur: 'RSD', n: 60000 }, { cur: 'EUR', n: 135 }]); assert.deepEqual(q.save, [{ cur: 'EUR', n: 120 }]); assert.deepEqual(setUse(v, 'film', 'ne').use, {}); assert.equal(setFixed(v, 'struja').fixed.length, 0);
  assert.equal(cancelOn(l[0], now), '2027-01-17'); assert.equal(cancelOn(B('x', { due: '2027-01-05' }), now), '2027-01-04');
});
test('mere: poznate vrednosti, tamo i nazad, i rečenica', () => {
  assert.equal(pretty(convert('duzina', 5, 'mi', 'km')), '8,05'); assert.equal(convert('temperatura', 212, '°F', '°C'), 100); assert.equal(convert('temperatura', -40, '°C', '°F'), -40); assert.equal(pretty(convert('temperatura', 0, '°C', 'K')), '273,15'); assert.equal(pretty(convert('tezina', 1, 'lb', 'g')), '453,59'); assert.equal(pretty(convert('kuhinja', 2, 'šolja', 'ml')), '500'); assert.equal(pretty(1234567), '1.234.567'); assert.equal(pretty(0.00012345), '0,000123'); assert.equal(pretty(0), '0');
  for (const g of Object.keys(GROUPS) as Group[]) for (const a of GROUPS[g].units) for (const b of GROUPS[g].units) assert.ok(Math.abs(convert(g, convert(g, 7, a.id, b.id), b.id, a.id) - 7) < 1e-9);
  assert.deepEqual(parseMeasure('5 milja u km'), { g: 'duzina', n: 5, from: 'mi', to: 'km' }); assert.deepEqual(parseMeasure('100 f u c'), { g: 'temperatura', n: 100, from: '°F', to: '°C' }); assert.deepEqual(parseMeasure('2,5 kg'), { g: 'tezina', n: 2.5, from: 'kg' }); assert.equal(parseMeasure('5 kg u km'), null); assert.equal(parseMeasure('5 jabuka'), null);
});
