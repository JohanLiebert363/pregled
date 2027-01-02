import assert from 'node:assert/strict';
import { test } from 'node:test';
import { barEntries } from './bar.ts';
import { atTime } from './brief.ts';
import { ACCENTS, DEFAULT_LOOK, DEFAULT_WIDGET, isDark, lookPhoto, roomDark, themedPhoto, widgetLook } from './look.ts';
import { widgetEntries } from './widgetData.ts';
import { weatherWidget } from './widgetWeather.ts';

const K = '2026-12-28', at = (h: string) => atTime(K, h), sun = { sunrise: at('7:14'), sunset: at('16:04') };
test('tema', () => {
  const d = (mode: any, h: string, o = {}) => isDark(mode, { t: at(h), sun, system: 'light', room: null, ...o });
  assert.deepEqual([d('sunce', '6:00'), d('sunce', '12:00'), d('sunce', '17:00')], [true, false, true]); assert.deepEqual([d('sunce', '17:00', { sun: undefined }), d('sunce', '20:00', { sun: undefined })], [false, true]);
  assert.deepEqual([d('tamna', '12:00'), d('svetla', '23:00'), d('sistem', '23:00'), d('sistem', '12:00', { system: 'dark' }), d('sistem', '12:00', { system: null })], [true, false, false, true, true]);
  assert.deepEqual([d('svetlost', '12:00', { room: true }), d('svetlost', '23:00', { room: false }), d('svetlost', '23:00')], [true, false, true]);
  assert.deepEqual([roomDark(30, true), roomDark(30, false), roomDark(80, true), roomDark(5, false)], [true, false, false, true]);
});
test('čitljivost naglaska', () => {
  const lum = (h: string) => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  for (const [n, a] of Object.entries(ACCENTS)) { assert.ok(ratio(a.text, '#EEF0F3') >= 4.5, n); assert.ok(ratio(a.fill, '#101102') >= 4.5, n); assert.ok(ratio(a.fill, '#1B1B1D') >= 4.5, n); }
  assert.ok(ratio('#595C63', '#E3E6EA') >= 4.5);
});
test('fotografija prati temu', () => {
  assert.deepEqual([themedPhoto('kisa_noc', false), themedPhoto('oblacno_dan', true), themedPhoto('vedro_zora', true), themedPhoto('w_magla', false)], ['kisa_dan', 'oblacno_noc', 'vedro_zora', 'w_magla']);
});
test('izgled widgeta', () => {
  const s = { look: DEFAULT_LOOK, widget: DEFAULT_WIDGET }, l = widgetLook(s); assert.deepEqual([l.m, l.a, l.acc, l.links.length], ['sun', 'FF', '#E4F91C', 3]);
  const o = widgetLook({ look: { ...DEFAULT_LOOK, mode: 'sistem', accent: 'nebo' }, widget: { ...DEFAULT_WIDGET, photo: false, fill: 45, accent: 'roze', links: ['vesti', 'nema' as any] } }); assert.deepEqual([o.m, o.a, o.acc, o.links], ['sys', '73', '#FF97BE', [['Vesti', 'pregled://vesti']]]);
  assert.equal(widgetLook({ ...s, widget: { ...DEFAULT_WIDGET, photo: false, fill: 0 } }).a, '00'); assert.equal(widgetLook({ ...s, widget: { ...DEFAULT_WIDGET, mode: 'svetla' } }).m, 'light');
  assert.equal(lookPhoto({ ...l, m: 'light' }, 'kisa_noc'), 'kisa_dan'); assert.equal(lookPhoto(l, 'kisa_noc'), 'kisa_noc');
});
test('widget i traka znaju noć, sličicu i boju', () => {
  const now = new Date(at('15:10')), w = { fetched: 0, days: [{ key: K, min: 0, max: 5, code: 2, rain: 0, ...sun, hours: Array.from({ length: 24 }, (_, h) => ({ t: at(`${h}:00`), temp: 3, feels: 3, rain: 0, code: 61 })) }] };
  const look = widgetLook({ look: { ...DEFAULT_LOOK, mode: 'svetla' }, widget: DEFAULT_WIDGET }), x = weatherWidget(w, 'B', now, look); assert.deepEqual(x.hours.slice(0, 3).map(h => [h.n, h.p]), [[0, 'w_kisa_dan'], [0, 'w_kisa_dan'], [1, 'w_kisa_dan']]); assert.equal(x.look, look);
  const e = widgetEntries({ name: '', place: { name: 'B' }, look: DEFAULT_LOOK, widget: DEFAULT_WIDGET } as any, w, [], [], now); assert.deepEqual([e[0].n, e[0].p, e[0].i], [0, 'w_kisa_dan', 'i_kisa']); assert.ok(e.some(q => q.n === 1 && q.p === 'w_kisa_noc'));
  const b = barEntries(e, '#74CBFF')[0]; assert.deepEqual([b.icon, b.color, b.photo], ['i_kisa', '#74CBFF', 'w_kisa_dan']);
});
