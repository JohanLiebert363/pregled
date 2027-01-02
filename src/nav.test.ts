import assert from 'node:assert/strict';
import { test } from 'node:test';
import { labelWidth, landAt, NAV, navSizes, pillAt } from './nav.ts';

test('donja traka staje na svaki ekran, sa pet i sa šest dugmadi', () => {
  for (const n of [5, 6]) for (let w = 280; w <= 900; w++) {
    const s = navSizes(w, n), all = s.cell * (n - 1) + (s.label ? s.on : s.cell) + NAV.gap * (n - 1) + 2 * (NAV.pad + NAV.border);
    assert.ok(all <= w - 2 * NAV.side, `${w} ${n}: ${all}`);
    assert.ok(s.cell >= 36 || w < 320, `${w} ${n}: dugme ${s.cell}`);
  }
});
test('na telefonu od 360 i 384 ime izabrane kartice ostaje', () => {
  for (const w of [360, 384, 412]) assert.equal(navSizes(w, 6).label, true);
});

test('širina imena kartice je blizu prave, i na ćirilici', () => {
  for (const [s, w] of [['Asistent', 60], ['Pregled', 57], ['Обавезе', 60]] as const) assert.ok(Math.abs(labelWidth(s) - w) < 10, `${s} ${labelWidth(s)}`);
});

test('prevlačenje po traci', () => {
  for (const n of [5, 6]) for (const w of [320, 360, 384, 412, 800]) {
    const { cell, on } = navSizes(w, n), left = (w - (cell * (n - 1) + on + NAV.gap * (n - 1))) / 2;
    for (let i = 0; i < n; i++) {
      let edge = left; // ikone jedna do druge, a izabrana je šira
      for (let j = 0; j < n; j++) { const w1 = i === j ? on : cell; assert.ok(Math.abs(pillAt(edge + w1 / 2, w, n, cell, on, i) - j) < 1e-9, `${w} ${n} ${i} ${j}`); edge += w1 + NAV.gap; }
      assert.deepEqual([pillAt(-50, w, n, cell, on, i), pillAt(w + 50, w, n, cell, on, i)], [0, n - 1], 'ne izlazi iz trake');
    }
  }
  assert.deepEqual([landAt(1.4, 0, 5), landAt(1.6, 0, 5), landAt(1.2, 1, 5), landAt(1.2, -9, 5), landAt(4, 9, 5), landAt(0, -9, 5)], [1, 2, 2, 1, 4, 0]);
});
