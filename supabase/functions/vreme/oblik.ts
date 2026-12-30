// Od podataka norveškog zavoda (MET Norway) i javne baze pravi prognozu u obliku koji telefon već zna da čita. Ovde nema mreže, pa može da se proveri bez servera.
/** Niz u jednakim razmacima. Vreme je u sekundama od 1970. */
export type Series = { t0: number; dt: number; v: (number | null)[] };
/** Trenutak iz norveške prognoze. `h` je koliko sati važe padavine i oznaka. */
export type Point = { t: number; temp: number; hum?: number; wind?: number; uv?: number; h?: number; mm?: number; code?: number };
type Grid = Record<string, Series | undefined>;

/** Oznaka vremena sa Yr-a u svetski kod (WMO). Susnežica se vodi kao slab sneg, da se ne pomeša sa ledenom kišom. */
export function codeOf(symbol: string): number {
  const s = symbol.replace(/_.*/, ''), power = s.startsWith('light') ? 0 : s.startsWith('heavy') ? 2 : 1;
  if (s.includes('thunder')) return 95;
  if (s.includes('sleet')) return s.includes('showers') ? 85 : power === 2 ? 73 : 71;
  if (s.includes('snow')) return s.includes('showers') ? (power === 2 ? 86 : 85) : [71, 73, 75][power];
  if (s.includes('rain')) return (s.includes('showers') ? [80, 81, 82] : [61, 63, 65])[power];
  return ({ clearsky: 0, fair: 1, partlycloudy: 2, cloudy: 3, fog: 45 } as Record<string, number>)[s] ?? 3;
}

/** Odgovor sa api.met.no, sveden na ono što treba. */
// deno-lint-ignore no-explicit-any
export function points(j: any): Point[] {
  // deno-lint-ignore no-explicit-any
  return (j?.properties?.timeseries ?? []).flatMap((q: any) => {
    const i = q.data?.instant?.details ?? {}, n = q.data?.next_1_hours ?? q.data?.next_6_hours, t = Date.parse(q.time) / 1000;
    return Number.isFinite(t) && typeof i.air_temperature === 'number' ? [{
      t, temp: i.air_temperature, hum: i.relative_humidity, wind: i.wind_speed, uv: i.ultraviolet_index_clear_sky,
      ...(n ? { h: q.data.next_1_hours ? 1 : 6, mm: n.details?.precipitation_amount ?? 0, code: codeOf(n.summary?.symbol_code ?? '') } : {}),
    }] : [];
  });
}

const round = (n: number, by = 10) => Math.round(n * by) / by;
const mix = (a: number | null | undefined, b: number | null | undefined, k: number) => (a == null ? (k > 0.99 ? b ?? null : null) : k < 0.01 ? a : b == null ? null : a + (b - a) * k);
/** Vrednost u trenutku, između dva merenja. */
export function at(s: Series | undefined, t: number): number | null {
  if (!s) return null;
  const x = (t - s.t0) / s.dt, i = Math.floor(x);
  return x < 0 ? null : mix(s.v[i], s.v[i + 1], x - i);
}
/** Vrednost za sat koji počinje u `t`. U bazi broj opisuje vreme pre svog trenutka. */
export const over = (s: Series | undefined, t: number): number | null => s?.v[Math.floor((t - s.t0) / s.dt) + 1] ?? null;

/** Koliko se toplo oseća (Stedman): vlaga greje, vetar hladi. */
export const feels = (temp: number, hum: number, wind: number): number => temp + 0.33 * (hum / 100) * 6.105 * Math.exp((17.27 * temp) / (237.7 + temp)) - 0.7 * wind - 4;

/** Evropski indeks kvaliteta vazduha: najgori od pet, a 20 poena je jedan stepen. Čestice se gledaju kao prosek za 24 sata. */
const LIMITS: Record<string, number[]> = { pm25: [10, 20, 25, 50, 75], pm10: [20, 40, 50, 100, 150], no2: [40, 90, 120, 230, 340], o3: [50, 100, 130, 240, 380], so2: [100, 200, 350, 500, 750] };
export function aqi(g: Grid, t: number): number | null {
  const parts = Object.entries(LIMITS).flatMap(([k, lim]) => {
    let n: number | null = at(g[k], t);
    if (n === null) return [];
    if (k.startsWith('pm')) { const day = Array.from({ length: 24 }, (_, i) => at(g[k], t - i * 3600)).filter((v) => v !== null); n = day.reduce((a, b) => a + b, 0) / day.length; }
    const i = lim.findIndex((l) => n <= l), low = i > 0 ? lim[i - 1] : 0;
    return [i < 0 ? (n / lim[4]) * 100 : i * 20 + ((n - low) / (lim[i] - low)) * 20];
  });
  return parts.length ? Math.round(Math.max(...parts)) : null;
}

/** Izlazak i zalazak sunca, u sekundama. Kad sunce ne izlazi ili ne zalazi, oba su u podne ili pokrivaju ceo dan. */
export function sun(noon: number, lat: number, lon: number): [number, number] {
  const rad = Math.PI / 180, n = Math.round(noon / 86400 - 10957.5 + lon / 360), mean = n - lon / 360, m = (357.5291 + 0.98560028 * mean) % 360;
  const c = 1.9148 * Math.sin(m * rad) + 0.02 * Math.sin(2 * m * rad) + 0.0003 * Math.sin(3 * m * rad), l = (m + c + 282.9372) % 360;
  const mid = 10957.5 + mean + 0.0053 * Math.sin(m * rad) - 0.0069 * Math.sin(2 * l * rad), sinD = Math.sin(l * rad) * Math.sin(23.4397 * rad);
  const cos = (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * sinD) / (Math.cos(lat * rad) * Math.cos(Math.asin(sinD))), half = cos >= 1 ? 0 : cos <= -1 ? 0.4999 : Math.acos(cos) / rad / 360;
  return [(mid - half) * 86400, (mid + half) * 86400];
}

const sky = (cloud: number) => (cloud < 15 ? 0 : cloud < 35 ? 1 : cloud < 75 ? 2 : 3);
/** Oznaka kad norveška prognoza ne pokriva taj sat. Padavine su u milimetrima na sat. */
export const codeFrom = (cloud: number, mm: number, snow: number): number => (mm < 0.1 ? sky(cloud) : snow > mm / 2 ? (mm > 2 ? 75 : mm > 0.7 ? 73 : 71) : mm > 5 ? 65 : mm > 1.5 ? 63 : 61);

/** Juče i narednih sedam dana, sat po sat. Sat uzima od norveške prognoze, a gde je nema ili je na šest sati, iz baze. Null kad nema dovoljno ni za danas. */
export function build(met: Point[], g: Grid, lat: number, lon: number, offset: number, now: number) {
  const local = (t: number) => new Date((t + offset) * 1000).toISOString().slice(0, 16), start = Math.floor((now + offset) / 86400) * 86400 - offset;
  const H: Record<string, (number | null)[] & (string | null)[]> = {}, D: typeof H = {}, put = (o: typeof H, k: string, v: number | string | null) => { ((o[k] ??= []) as unknown[]).push(v); };
  let j = 0;
  for (let d = -1; d < 7; d++) {
    const from = start + d * 86400, day: { temp: number; rain: number; code: number; uv: number | null; noon: boolean }[] = [];
    for (let k = 0; k < 24; k++) {
      const t = from + k * 3600;
      while (j + 1 < met.length && met[j + 1].t <= t) j++;
      const p = met[j]?.t <= t ? met[j] : undefined, q = met[j + 1], close = p && t - p.t < 3600, far = p && q && t < q.t ? (t - p.t) / (q.t - p.t) : close ? 0 : null;
      const own = close && p.h === 1, six = far !== null && p?.h ? p : undefined; // `six`: važi oznaka za duži period
      const line = (key: 'temp' | 'hum' | 'wind' | 'uv') => (far === null ? null : mix(p?.[key], q?.[key], far));
      const pick = (a: number | null, b: number | null) => (own ? a ?? b : b ?? a), u = at(g.u, t), v = at(g.v, t);
      const temp = pick(line('temp'), at(g.temp, t));
      put(H, 'time', local(t));
      const hum = pick(line('hum'), at(g.hum, t)) ?? 60, wind = pick(line('wind'), u !== null && v !== null ? Math.hypot(u, v) : null) ?? 0, dt = (g.mm?.dt ?? 3600) / 3600;
      const wet = over(g.mm, t), iced = over(g.snow, t), gridMm = wet === null ? null : wet / dt, gridSnow = (iced ?? 0) / dt, cloud = at(g.cloud, t);
      const mm = pick(six ? six.mm! / six.h! : null, gridMm) ?? 0;
      const code = own ? p.code! : gridMm !== null && cloud !== null ? codeFrom(cloud, gridMm, gridSnow) : six?.code ?? 3;
      const white = (code >= 71 && code <= 77) || code === 85 || code === 86, chance = over(g.rain, t);
      // Bez verovatnoće iz baze, procena po količini.
      const rain = Math.round(chance ?? (mm >= 1 ? 80 : mm >= 0.2 ? 60 : mm > 0 ? 35 : 0)), uv = at(g.uv, t) ?? line('uv'), gust = at(g.gust, t);
      put(H, 'temperature_2m', temp === null ? null : round(temp)); put(H, 'apparent_temperature', temp === null ? null : round(feels(temp, hum, wind)));
      put(H, 'precipitation_probability', rain); put(H, 'weather_code', code); put(H, 'wind_speed_10m', round(wind * 3.6)); put(H, 'relative_humidity_2m', Math.round(hum));
      put(H, 'wind_gusts_10m', gust === null ? null : round(Math.max(gust, wind) * 3.6)); put(H, 'precipitation', round(mm, 100)); put(H, 'snowfall', round(white ? (own || !gridSnow ? mm : gridSnow) * 0.7 : 0, 100));
      if (temp !== null) day.push({ temp, rain, code, uv, noon: k === 12 });
    }
    if (d === 0 && !day.length) return null;
    const [up, down] = sun(from + 43200, lat, lon), most = (l: number[]) => (l.length ? Math.max(...l) : null), uv = day.some((h) => h.noon && h.uv !== null) ? most(day.flatMap((h) => h.uv ?? [])) : null; // bez podneva bi najveći UV bio pogrešan
    put(D, 'time', local(from).slice(0, 10)); put(D, 'weather_code', most(day.map((h) => h.code))); put(D, 'temperature_2m_max', most(day.map((h) => round(h.temp)))); put(D, 'temperature_2m_min', day.length ? Math.min(...day.map((h) => round(h.temp))) : null);
    put(D, 'precipitation_probability_max', most(day.map((h) => h.rain))); put(D, 'sunrise', local(Math.max(from, up))); put(D, 'sunset', local(Math.min(from + 86340, down))); put(D, 'uv_index_max', uv === null ? null : round(uv));
  }
  return { utc_offset_seconds: offset, hourly: H, daily: D };
}
/** Vazduh i polen za pet dana, ili null kad ih nema. */
export function airOf(g: Grid, offset: number, now: number) {
  if (!g.pm25) return null;
  const start = Math.floor((now + offset) / 86400) * 86400 - offset, times = Array.from({ length: 120 }, (_, i) => start + i * 3600), row = (k: string) => times.map((t) => at(g[k], t));
  return { utc_offset_seconds: offset, hourly: { time: times.map((t) => new Date((t + offset) * 1000).toISOString().slice(0, 16)), european_aqi: times.map((t) => aqi(g, t)), birch_pollen: row('birch'), grass_pollen: row('grass'), ragweed_pollen: row('ragweed') } };
}
