import * as Location from 'expo-location';
import { isRunningInExpoGo } from 'expo';
import { PermissionsAndroid, Platform } from 'react-native';
import type { CalEvent, Day, Weather } from './brief';
import { addDays } from './brief';
import { lang, tr } from './i18n';
import { BASE, KEY } from './server';
import { air as airUrl, forecast, search } from '../supabase/functions/vreme/upit.ts';

export type Place = { name: string; lat: number; lon: number };
export type News = { title: string; link: string; at: number; image?: string };
export const SOURCES = {
  n1: { name: 'N1', lang: 'sr', url: 'https://n1info.rs/feed/' },
  danas: { name: 'Danas', lang: 'sr', url: 'https://www.danas.rs/feed/' },
  bbc: { name: 'BBC News', lang: 'en', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
  tagesschau: { name: 'Tagesschau', lang: 'de', url: 'https://www.tagesschau.de/index~rss2.xml' },
  telex: { name: 'Telex', lang: 'hu', url: 'https://telex.hu/rss' },
  hn: { name: 'Hacker News', lang: '*', url: 'https://news.ycombinator.com/rss' },
} as const;
export type SourceId = keyof typeof SOURCES;

export async function get(url: string, headers?: Record<string, string>) {
  const ctl = new AbortController(); const id = setTimeout(() => ctl.abort(), 12000);
  try {
    const r = await fetch(url, { signal: ctl.signal, headers });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.text();
  } finally { clearTimeout(id); }
}

let direct = 0; // do kada se server ne pita
/** Naš server ima jednu prognozu za sve u istom kraju. Kad ne može, vraća null i telefon pita Open-Meteo sam. */
async function ours(query: string): Promise<any> {
  if (Date.now() < direct) return null;
  try { return JSON.parse(await get(`${BASE}/functions/v1/vreme?${query}`, { apikey: KEY })); }
  catch { direct = Date.now() + 6 * 3600e3; return null; }
}
/** `early` dobije prognozu čim stigne, pre kvaliteta vazduha. */
export async function fetchWeather(p: Place, early?: (w: Weather) => void): Promise<Weather> {
  const at = { lat: p.lat.toFixed(3), lon: p.lon.toFixed(3) }, got = await ours(`lat=${at.lat}&lon=${at.lon}`);
  if (got?.prognoza?.hourly) return withAir(toWeather(got.prognoza), got.vazduh);
  // Vazduh je dodatak: ako ga servis ne vrati, prognoza i dalje radi.
  const air = get(airUrl('air-quality-api.open-meteo.com', at)).then(JSON.parse).catch(() => null);
  const w = toWeather(JSON.parse(await get(forecast('api.open-meteo.com', at)))); early?.(w);
  return withAir(w, await air);
}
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

export async function searchPlace(q: string): Promise<(Place & { region: string })[]> {
  const l = lang().slice(0, 2), j = (await ours(`q=${encodeURIComponent(q.slice(0, 60))}&jezik=${l}`)) ?? JSON.parse(await get(search('geocoding-api.open-meteo.com', q, l)));
  return (j.results ?? []).map((r: any) => ({ name: r.name, lat: r.latitude, lon: r.longitude, region: [r.admin1, r.country].filter(Boolean).join(', ') }));
}

/** U zatvorenom prostoru telefon ume dugo da traži lokaciju, pa ne čekamo zauvek. */
const within = <T,>(ms: number, p: Promise<T>) => new Promise<T>((ok, no) => { const id = setTimeout(() => no(new Error('Predugo traje')), ms); p.then(ok, no).finally(() => clearTimeout(id)); });

/** Za prognozu je dovoljna približna lokacija, pa se tačna ne traži. Tačnu traži samo dugme za parking. */
export async function askPlace(): Promise<boolean> {
  if (Platform.OS !== 'android' || isRunningInExpoGo()) return (await Location.requestForegroundPermissionsAsync()).granted;
  return (await PermissionsAndroid.request('android.permission.ACCESS_COARSE_LOCATION')) === 'granted';
}
export async function myPlace(): Promise<Place | null> {
  if (!(await askPlace())) return null;
  const pos = (await within(4000, Location.getLastKnownPositionAsync({ maxAge: 3600e3 })).catch(() => null)) ?? (await within(8000, Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low })));
  const { latitude: lat, longitude: lon } = pos.coords;
  let name = tr('Moja lokacija');
  try { const [a] = await within(5000, Location.reverseGeocodeAsync({ latitude: lat, longitude: lon })); name = a?.city || a?.subregion || a?.region || name; } catch {}
  return { name, lat, lon };
}

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', bdquo: '„', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’' };
const decode = (s: string) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, '')
  .replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e: string) => {
    if (e[0] !== '#') return NAMED[e] ?? m;
    const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1);
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
  }).trim();
export function parseRss(xml: string): News[] {
  return [...xml.matchAll(/<item[\s>]([\s\S]*?)<\/item>/g)].slice(0, 8).flatMap(([, x]) => {
    const tag = (n: string) => { const m = x.match(new RegExp(`<${n}[^>]*>([\\s\\S]*?)</${n}>`)); return m ? decode(m[1]) : ''; };
    const title = tag('title'), link = tag('link');
    const image = x.match(/<(?:media:content|media:thumbnail|enclosure)[^>]*\surl="(https:[^"]+)"/)?.[1];
    return title && /^https?:/.test(link) ? [{ title, link, at: Date.parse(tag('pubDate')) || 0, image: image && decode(image) }] : [];
  });
}
export const fetchNews = async (id: SourceId) => {
  const n = parseRss(await get(SOURCES[id].url));
  if (!n.length) throw new Error('Prazan RSS');
  return n;
};

// Expo Go nema modul za kalendar, zato radi samo u instaliranoj aplikaciji (APK).
export const calendarSupported = Platform.OS !== 'web' && !isRunningInExpoGo();
export async function fetchEvents(ask: boolean): Promise<CalEvent[] | null> {
  if (!calendarSupported) return null;
  const Cal = require('expo-calendar') as typeof import('expo-calendar');
  let p = await Cal.getCalendarPermissions();
  if (!p.granted && ask) p = await Cal.requestCalendarPermissions();
  if (!p.granted) return null;
  const cals = (await Cal.getCalendars(Cal.EntityTypes.EVENT)).filter(c => c.isVisible !== false);
  if (!cals.length) return [];
  const n = new Date(), from = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  const evs = await Cal.listEvents(cals.map(c => c.id), from, addDays(from, 8));
  return evs.map(e => {
    let start = new Date(e.startDate).getTime(), end = new Date(e.endDate).getTime();
    if (e.allDay) { // celodnevni događaji su zapisani u UTC ponoć
      const f = (x: number) => { const d = new Date(x); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()).getTime(); };
      if (Platform.OS === 'android') { start = f(start); end = f(end); }
    }
    return { id: `${e.id}-${start}`, title: e.title, start, end: Math.max(end, start + 1), allDay: !!e.allDay, place: e.location || undefined };
  });
}
