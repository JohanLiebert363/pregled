import assert from 'node:assert/strict';
import { test } from 'node:test';
import { datesWidget, waterWidget } from './alatiWidget.ts';
import { tickWater, waterTaps } from './dodiri.ts';
import { setLang } from './i18n.ts';
import { dayNumber } from './navike.ts';
import type { Water } from './voda.ts';

const now = new Date(2027, 0, 4, 11, 20), D = dayNumber('2027-01-04'), w: Water = { goal: 8, days: { '2027-01-04': 3 } };
test('čaša sa widgeta se računa jednom', () => {
  const t = waterTaps(JSON.stringify({ add: { 1000: D, 2000: D, x: 1, 3000: 'ne' } })); assert.deepEqual(t, { 1000: D, 2000: D });
  const a = tickWater(w, t); assert.deepEqual([a.days['2027-01-04'], a.tap], [5, 2000]); assert.equal(tickWater(a, t), a); assert.equal(tickWater(a, { ...t, 2500: D }).days['2027-01-04'], 6); assert.equal(tickWater(a, { 2600: D - 1 }).days['2027-01-03'], 1); assert.deepEqual(waterTaps('{'), {});
  assert.deepEqual([waterWidget(a, now).n, waterWidget(a, now).d], [5, D]);
});
test('odbrojavanje ide od najbližeg, a prošla godišnjica se vraća za godinu', () => {
  const q = datesWidget([{ id: 'a', title: 'More', md: '07-15', yearly: false, year: 2027 }, { id: 'b', title: 'Ana', md: '01-04', yearly: true }, { id: 'c', title: 'Juče', md: '01-03', yearly: true }, { id: 'd', title: 'Staro', md: '01-01', yearly: false, year: 2026 }], now);
  assert.deepEqual(q.list.map(x => [x.t, x.d - D]), [['Ana', 0], ['More', 192], ['Juče', 364]]); assert.deepEqual([q.words.one, q.words.many, q.words.sl], ['dan', 'dana', 1]); setLang('de'); assert.deepEqual([datesWidget([], now).words.one, datesWidget([], now).words.many, datesWidget([], now).words.sl], ['Tag', 'Tage', 0]); setLang('sr');
});
