import assert from 'node:assert/strict';
import { test } from 'node:test';
import { airOf, aqi, at, build, codeOf, over, points, type Series, sun } from '../supabase/functions/vreme/oblik.ts';
import { toWeather, withAir } from './prognoza.ts';

const now = Date.UTC(2026, 11, 30, 15, 30) / 1000, start = Date.UTC(2026, 11, 28) / 1000;
const flat = (n: number, dt = 10800, len = 100): Series => ({ t0: start, dt, v: Array(len).fill(n) });
const grid = { temp: flat(5), hum: flat(80), mm: flat(0), snow: flat(0), cloud: flat(90), u: flat(3), v: flat(4), gust: flat(10), rain: flat(20), uv: flat(1, 3600, 300) };
const entry = (h: number, temp: number, next: string, symbol: string, mm: number) => ({ time: new Date((Math.floor(now / 3600) + h) * 3600e3).toISOString(), data: { instant: { details: { air_temperature: temp, relative_humidity: 70, wind_speed: 2, ultraviolet_index_clear_sky: 0.3 } }, [next]: { summary: { symbol_code: symbol }, details: { precipitation_amount: mm } } } });
const met = points({ properties: { timeseries: [...Array.from({ length: 60 }, (_, h) => entry(h, 10, 'next_1_hours', h === 2 ? 'heavyrain' : 'clearsky_night', h === 2 ? 6 : 0)), ...Array.from({ length: 28 }, (_, i) => entry(60 + i * 6, 20 + (i % 2) * 6, 'next_6_hours', 'lightsnow', 6))] } });

test('prognoza ima juče i sedam dana, a norveška ima prednost za naredne sate', () => {
  const w = toWeather(build(met, grid, 44.8, 20.5, 3600, now)!);
  assert.deepEqual([w.days.length, w.days[0].key, w.days.at(-1)!.key], [8, '2026-12-29', '2027-01-05']); assert.ok(w.days.every(d => d.hours.length === 24));
  const hour = (h: number) => w.days.flatMap(d => d.hours).find(a => a.t === (Math.floor(now / 3600) + h) * 3600e3)!;
  assert.deepEqual([hour(-3).temp, hour(-3).code], [5, 3]); // pre ovog sata samo iz baze
  assert.deepEqual([hour(1).temp, hour(1).code, hour(1).wind, hour(1).gust, hour(1).rain], [10, 0, 7.2, 36, 20]);
  assert.deepEqual([hour(2).code, hour(2).mm], [65, 6]); assert.equal(hour(80).temp, 5); assert.equal(w.days[1].uv, 1);
  assert.equal(toWeather(build([], { ...grid, uv: flat(1, 3600, 53) }, 44.8, 20.5, 3600, now)!).days[1].uv, undefined); // UV staje u pet ujutru
});
test('kad jedan izvor ne radi, prognoza se pravi od drugog', () => {
  const only = toWeather(build(met, {}, 44.8, 20.5, 3600, now)!), hours = only.days.flatMap(d => d.hours), later = hours.find(h => h.t === (Math.floor(now / 3600) + 63) * 3600e3)!;
  assert.equal(only.days[0].key, '2026-12-30'); assert.deepEqual([later.temp, later.code, later.mm, later.rain, later.snow], [23, 71, 1, 80, 0.7]); // na pola puta između 20 i 26
  assert.equal(toWeather(build([], grid, 44.8, 20.5, 3600, now)!).days.length, 8); assert.equal(build([], {}, 44.8, 20.5, 3600, now), null);
});
test('padavine iz baze važe za sate pre svog trenutka, a sneg se meri u centimetrima', () => {
  const mm = flat(0); mm.v[17] = 6; const snow = { ...mm }, t = mm.t0 + 17 * 10800;
  assert.deepEqual([over(mm, t - 1), over(mm, t - 10800), over(mm, t)], [6, 6, 0]); assert.equal(at({ t0: 0, dt: 10, v: [0, null, 4] }, 5), null); assert.equal(at({ t0: 0, dt: 10, v: [0, 4] }, 5), 2);
  const w = toWeather(build([], { ...grid, mm, snow }, 44.8, 20.5, 3600, now)!), h = w.days.flatMap(d => d.hours).find(a => a.t === (t - 3600) * 1000)!; assert.deepEqual([h.mm, h.snow, h.code], [2, 1.4, 73]);
});
test('oznake vremena, sunce i vazduh', () => {
  assert.deepEqual(['clearsky_day', 'fair_night', 'fog', 'lightrain', 'rainshowers_day', 'heavysleet', 'snow', 'lightssnowshowersandthunder_day', 'nesto'].map(codeOf), [0, 1, 45, 61, 81, 73, 73, 95, 3]);
  const hm = (t: number, off: number) => new Date((t + off) * 1000).toISOString().slice(11, 16), noon = Date.UTC(2026, 11, 30, 11) / 1000, [a, b] = sun(noon, 44.8, 20.5); assert.deepEqual([hm(a, 3600), hm(b, 3600)], ['07:15', '16:05']);
  const [c, d] = sun(noon, 80, 20), [e, f] = sun(Date.UTC(2026, 5, 21, 11) / 1000, 80, 20); assert.equal(c, d); assert.ok(f - e > 86000);
  const air = { pm25: flat(25, 3600, 300), pm10: flat(10, 3600, 300), ragweed: flat(30, 3600, 300) }; assert.equal(aqi(air, now), 60); assert.equal(aqi({ pm25: flat(200, 3600, 300) }, now), 267); assert.equal(aqi({}, now), null); assert.equal(airOf({}, 3600, now), null);
  const w = withAir(toWeather(build([], grid, 44.8, 20.5, 3600, now)!), airOf(air, 3600, now)); assert.deepEqual(w.days[1].pollen, { name: 'ambrozija', n: 30 }); assert.equal(w.days[1].hours[15].aqi, 60);
});
