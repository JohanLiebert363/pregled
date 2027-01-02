// Čita brojeve za jedno mesto iz javne baze koju Open-Meteo drži na AWS-u (CC BY 4.0, sme i u aplikaciji koja se plaća, bez naloga i ključa).
// Preuzimaju se samo delovi fajlova oko tog mesta. Ako nešto nedostaje, taj podatak je prazan, a prognoza i dalje radi.
import { cache } from './kes.ts';
import type { Series } from './oblik.ts';

const BASE = 'https://openmeteo.s3.amazonaws.com/data';
type Grid = { lat0: number; lon0: number; step: number; ny: number; nx: number; /** Širina raste na jug. */ down?: boolean };
type Meta = { chunk_time_length: number; temporal_resolution_seconds: number; last_run_modification_time: number };
const WORLD: Grid = { lat0: -90, lon0: -180, step: 0.25, ny: 721, nx: 1440 };
const EUROPE: Grid = { lat0: 71.95, lon0: -24.95, step: 0.1, ny: 420, nx: 700, down: true }, GLOBE: Grid = { lat0: -90, lon0: -180, step: 0.4, ny: 451, nx: 900 };
const AIR = { pm25: 'pm2_5', pm10: 'pm10', no2: 'nitrogen_dioxide', o3: 'ozone', so2: 'sulphur_dioxide' };
const FROM: [string, Grid, Record<string, string>][] = [
  ['ecmwf_ifs025', WORLD, { temp: 'temperature_2m', hum: 'relative_humidity_2m', mm: 'precipitation', snow: 'snowfall_water_equivalent', cloud: 'cloud_cover', u: 'wind_u_component_10m', v: 'wind_v_component_10m', gust: 'wind_gusts_10m' }],
  ['ecmwf_ifs025_ensemble', WORLD, { rain: 'precipitation_probability' }],
  ['cams_global', GLOBE, { uv: 'uv_index' }],
];
const POLLEN = { birch: 'birch_pollen', grass: 'grass_pollen', ragweed: 'ragweed_pollen' };

/** Opis modela je isti za sva mesta, pa se ne preuzima za svako posebno. Menja se samo kad model dobije nove brojeve. */
const metas = cache<Meta>(10);
const metaOf = (model: string) => metas(model, async () => {
  const r = await fetch(`${BASE}/${model}/static/meta.json`);
  if (!r.ok) { await r.body?.cancel(); throw new Error(`${model} ${r.status}`); }
  return { value: await r.json(), ms: 10 * 60_000 };
});

/** Red i kolona najbližeg polja, ili null kad mreža ne pokriva to mesto. */
export function cell(g: Grid, lat: number, lon: number): [number, number] | null {
  const y = Math.round((g.down ? g.lat0 - lat : lat - g.lat0) / g.step), x = Math.round((lon - g.lon0) / g.step), round = g.nx * g.step >= 359.9;
  return y < 0 || y >= g.ny || (!round && (x < 0 || x >= g.nx)) ? null : [y, x % g.nx];
}

/** Sve što ima za mesto, od `from` do `to` u sekundama. */
export async function grid(lat: number, lon: number, from: number, to: number): Promise<Record<string, Series>> {
  const { OmDataType, OmFileReader, OmHttpBackend } = await import('npm:@openmeteo/file-reader@0.0.21');
  const read = async (model: string, g: Grid, vars: Record<string, string>): Promise<[string, Series][]> => {
    const at = cell(g, lat, lon);
    if (!at) return [];
    const m = await metaOf(model), dt = m.temporal_resolution_seconds, size = m.chunk_time_length;
    if (Date.now() / 1000 - m.last_run_modification_time > 3 * 86400) throw new Error(`${model} stoji`); // model koji se više ne osvežava ne sme da se pokaže kao prognoza
    const a = Math.floor(from / dt), b = Math.ceil(to / dt), parts = [];
    for (let c = Math.floor(a / size); c <= Math.floor(b / size); c++) parts.push(c);
    return Promise.all(Object.entries(vars).map(async ([key, name]): Promise<[string, Series]> => {
      const v: (number | null)[] = Array(b - a + 1).fill(null);
      await Promise.all(parts.map(async (c) => {
        const first = Math.max(a, c * size), last = Math.min(b, c * size + size - 1);
        try {
          const file = await OmFileReader.create(new OmHttpBackend({ url: `${BASE}/${model}/${name}/chunk_${c}.om` }));
          try {
            const got = await file.read({ type: OmDataType.FloatArray, ranges: [{ start: at[0], end: at[0] + 1 }, { start: at[1], end: at[1] + 1 }, { start: first - c * size, end: last - c * size + 1 }] });
            got.forEach((n: number, i: number) => { if (Number.isFinite(n)) v[first - a + i] = Math.round(n * 100) / 100; });
          } finally { file.dispose(); }
        } catch (e) { console.warn('mreza', model, name, c, e instanceof Error ? e.message.slice(0, 80) : 'greška'); }
      }));
      return [key, { t0: a * dt, dt, v }];
    }));
  };
  const soft = (p: Promise<[string, Series][]>) => p.catch((e) => { console.warn('mreza', e instanceof Error ? e.message.slice(0, 80) : 'greška'); return [] as [string, Series][]; });
  // Evropa ima finiju mrežu za vazduh i jedina ima polen. Drugde važi svetska.
  const air = cell(EUROPE, lat, lon) ? soft(read('cams_europe', EUROPE, { ...AIR, ...POLLEN })).then((l) => (l.some(([k, s]) => k === 'pm25' && s.v.some((n) => n !== null)) ? l : soft(read('cams_global', GLOBE, AIR)))) : soft(read('cams_global', GLOBE, AIR));
  const all = (await Promise.all([...FROM.map(([m, g, v]) => soft(read(m, g, v))), air])).flat().filter(([, s]) => s.v.some((n) => n !== null));
  return Object.fromEntries(all);
}
