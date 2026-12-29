import assert from 'node:assert/strict';
import { test } from 'node:test';
import { labelWidth, NAV, navSizes } from './nav.ts';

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
