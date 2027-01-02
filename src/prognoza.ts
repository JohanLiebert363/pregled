// Odgovor servera pretvara u prognozu za ekrane. Bez mreže, da može da se proveri.
import type { Day, Weather } from './brief';

const POLLEN = [['birch_pollen', 'breza'], ['grass_pollen', 'trava'], ['ragweed_pollen', 'ambrozija']] as const;
/** Dodaje kvalitet vazduha po satu i polen kojeg tog dana ima najviše (od 10 zrna po kubnom metru). */
export function withAir(w: Weather, air: any): Weather {
  const h = air?.hourly;
  if (!Array.isArray(h?.time)) return w;
  const index = new Map<number, number>(h.time.map((s: string, i: number) => [Date.parse(s + ':00Z') - air.utc_offset_seconds * 1000, i]));
  return { ...w, days: w.days.map(d => {
    const ids = d.hours.flatMap(a => index.get(a.t) ?? []);
    const top = POLLEN.map(([k, name]) => ({ name, n: Math.max(0, ...ids.map(i => h[k]?.[i] ?? 0)) })).sort((a, b) => b.n - a.n)[0];
    return { ...d, ...(top.n >= 10 ? { pollen: { name: top.name, n: Math.round(top.n) } } : {}), hours: d.hours.map(a => ({ ...a, aqi: h.european_aqi?.[index.get(a.t) ?? -1] ?? undefined })) };
  }) };
}
export function toWeather(j: any): Weather {
  const ms = (s: string) => Date.parse(s + ':00Z') - j.utc_offset_seconds * 1000;
  const h = j.hourly, d = j.daily;
  const days: Day[] = d.time.map((key: string, i: number) => ({
    key, min: d.temperature_2m_min[i], max: d.temperature_2m_max[i], code: d.weather_code[i],
    rain: d.precipitation_probability_max[i] ?? 0, sunrise: ms(d.sunrise[i]), sunset: ms(d.sunset[i]), uv: d.uv_index_max?.[i] ?? undefined,
    hours: h.time.flatMap((t: string, k: number) => t.startsWith(key) && h.temperature_2m[k] != null
      ? [{ t: ms(t), temp: h.temperature_2m[k], feels: h.apparent_temperature[k], rain: h.precipitation_probability[k] ?? 0, code: h.weather_code[k], wind: h.wind_speed_10m?.[k] ?? undefined, hum: h.relative_humidity_2m?.[k] ?? undefined, gust: h.wind_gusts_10m?.[k] ?? undefined, mm: h.precipitation?.[k] ?? undefined, snow: h.snowfall?.[k] ?? undefined }] : []),
  })).filter((x: Day) => x.hours.length > 1);
  return { fetched: Date.now(), days, offset: j.utc_offset_seconds };
}
