// Pitanja za Open-Meteo. Ista polja telefon traži sam kad server nema ključ, pa `src/data.ts` uzima spisak odavde.
export const HOURLY = 'temperature_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m,relative_humidity_2m,wind_gusts_10m,precipitation,snowfall';
export const DAILY = 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max';
type At = { lat: string; lon: string };
export const forecast = (host: string, a: At): string => `https://${host}/v1/forecast?latitude=${a.lat}&longitude=${a.lon}&hourly=${HOURLY}&daily=${DAILY}&timezone=auto&forecast_days=7&past_days=1`;
export const air = (host: string, a: At): string => `https://${host}/v1/air-quality?latitude=${a.lat}&longitude=${a.lon}&hourly=european_aqi,birch_pollen,grass_pollen,ragweed_pollen&timezone=auto&forecast_days=5`;
export const search = (host: string, name: string, lang: string): string => `https://${host}/v1/search?count=5&language=${/^[a-z]{2}$/.test(lang) ? lang : 'en'}&name=${encodeURIComponent(name)}`;

/** Zaokruži na desetinu stepena. Null ako to nije mesto na Zemlji. */
export function spot(lat: string | null, lon: string | null): (At & { key: string }) | null {
  const one = (v: string | null, max: number) => (v && /^-?\d{1,3}(\.\d{1,8})?$/.test(v) && Math.abs(+v) <= max ? (Math.round(+v * 10) / 10 || 0).toFixed(1) : null), a = one(lat, 90), b = one(lon, 180);
  return a && b ? { lat: a, lon: b, key: `${a},${b}` } : null;
}
