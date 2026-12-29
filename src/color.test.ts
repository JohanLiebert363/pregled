import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contrast, isHex, readable, toHex, toHsv } from './color.ts';
import { accentColors, ACCENTS, DEFAULT_LOOK, DEFAULT_WIDGET, widgetLook } from './look.ts';

test('HSV i nazad', () => {
  for (const c of ['#FF0000', '#00FF00', '#0000FF', '#E4F91C', '#000000', '#FFFFFF', '#808080', '#12AB9F']) assert.equal(toHex(toHsv(c)), c);
  assert.equal(toHex({ h: 60, s: 1, v: 1 }), '#FFFF00'); assert.ok(isHex('#a1B2c3')); assert.ok(!isHex('#FFF')); assert.ok(!isHex('limeta'));
});
test('svaka izabrana boja ostaje čitljiva u obe teme', () => {
  for (let h = 0; h < 360; h += 24) for (const s of [0, 0.5, 1]) for (const v of [0, 0.35, 0.7, 1]) {
    const c = toHex({ h, s, v }), d = accentColors(c, true), l = accentColors(c, false);
    assert.ok(contrast(d.accent, '#1B1B1D') >= 4.5, c); assert.ok(contrast(l.accent, '#EEF0F3') >= 4.5, c); assert.ok(contrast(d.lime, d.ink) >= 4.2, `${c} tamna`); assert.ok(contrast(l.lime, l.ink) >= 4.2, `${c} svetla`); assert.equal(l.lime, c);
  }
  assert.equal(readable('#E4F91C', '#1B1B1D', 4.5), '#E4F91C');
});
test('gotove boje se ne menjaju, a widget dobija sopstvenu', () => {
  for (const [k, a] of Object.entries(ACCENTS)) assert.deepEqual(accentColors(k, true), { lime: a.fill, glow: a.fill, accent: a.fill, ink: '#101102' });
  const l = widgetLook({ look: { ...DEFAULT_LOOK, accent: '#3355FF' }, widget: DEFAULT_WIDGET }); assert.ok(contrast(l.acc, '#1B1B1D') >= 4.5); assert.ok(contrast(l.accL, '#EEF0F3') >= 4.5);
});
