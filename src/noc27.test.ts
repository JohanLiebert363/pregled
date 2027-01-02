import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { payWidget, shopWidget } from './alatiWidget.ts';
import { dayNumber } from './navike.ts';
import type { Spend } from './troskovi.ts';

const now = new Date(2027, 0, 4, 11, 20), sp = (amount: number): Spend => ({ id: '1', title: 'x', amount, cur: 'RSD', date: '2027-01-04', cat: 'hrana' }), item = (title: string, done = false) => ({ id: title, title, done });
test('widget Kupovina: isti red kao u aplikaciji, bez kupljenog', () => {
  const l = ['Keks', 'Mleko', 'Hleb', 'Jabuke', 'Sapun'].map(t => item(t)); assert.deepEqual(shopWidget([...l, item('Sir', true)], false).list, ['Jabuke', 'Hleb', 'Mleko', 'Keks', 'Sapun']); assert.deepEqual(shopWidget(l, true).list, ['Keks', 'Mleko', 'Hleb', 'Jabuke', 'Sapun']); assert.deepEqual(shopWidget(l.slice(0, 2), false).list, ['Keks', 'Mleko']);
  const many = shopWidget(Array.from({ length: 30 }, (_, i) => item(`x${i}`)), false); assert.equal(many.n, 30); assert.equal(many.list.length, 20); assert.equal(shopWidget([], false).n, 0);
});
test('widget Do plate: svaki dan ima svoj broj, i kad je aplikacija zatvorena', () => {
  const w = payWidget({ day: 10, sum: 60000, cur: 'RSD' }, [sp(4000)], [], now); assert.equal(w.days.length, 10); assert.equal(w.days[0].d, dayNumber('2027-01-04')); assert.deepEqual([w.days[0].n, w.days[0].top, w.days[0].s], ['6.000 RSD', 'Danas još', 'ok']); assert.equal(w.days[1].n, '11.200 RSD'); assert.equal(w.days[6].n, '1.935 RSD'); assert.equal(w.days[6].sub, 'Plata: 10. februar');
  assert.equal(payWidget({ day: 10, sum: 6000, cur: 'RSD' }, [sp(4000)], [], now).days[0].s, 'over'); assert.deepEqual(payWidget({ day: 10, sum: 1000, cur: 'RSD' }, [sp(4000)], [], now).days.slice(0, 1).map(q => [q.n, q.s]), [['3.000 RSD', 'bad']]); assert.deepEqual(payWidget({ cur: 'RSD' }, [], [], now).days, []);
});
test('svaki widget ima fajl, dozvoljenu veličinu i sličicu', () => {
  const cfg = JSON.parse(readFileSync('app.json', 'utf8')).expo.plugins.find((p: unknown) => Array.isArray(p) && p[0] === 'expo-widgets')[1].widgets as { name: string; android: { initialLayout: string } }[], small = readFileSync('plugins/withWidgetRefresh.js', 'utf8');
  for (const w of cfg) { assert.match(readFileSync(w.android.initialLayout, 'utf8'), /'widget';/); const f = w.name.replace(/(?!^)([A-Z])/g, '_$1').toLowerCase(); assert.ok(small.includes(`${f}:`), f); assert.ok(readFileSync(`assets/widget/preview_${f}.png`).length > 500); }
});
