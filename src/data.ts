import * as Location from 'expo-location';
import { isRunningInExpoGo } from 'expo';
import { PermissionsAndroid, Platform } from 'react-native';
import type { CalEvent, Weather } from './brief';
import { addDays } from './brief';
import { lang, tr } from './i18n';
import { toWeather, withAir } from './prognoza';
import { BASE, KEY } from './server';
import { cache } from '../supabase/functions/vreme/kes';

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

/** Naš server ima jednu prognozu za sve u istom kraju. Kad ne radi, telefon zadržava staru. */
const ours = async (query: string) => JSON.parse(await get(`${BASE}/functions/v1/vreme?${query}`, { apikey: KEY }));
export async function fetchWeather(p: Place): Promise<Weather> {
  const got = await ours(`lat=${p.lat.toFixed(1)}&lon=${p.lon.toFixed(1)}`);
  return withAir(toWeather(got.prognoza), got.vazduh);
}

type Found = Place & { region: string };
const DAY = 864e5, found = cache<Found[]>(100), trips = cache<Weather>(10);
/** Spisak mesta se skoro nikad ne menja, pa ista pretraga ne ide ponovo na server. */
export const searchPlace = (q: string): Promise<Found[]> => { const query = `q=${encodeURIComponent(q.trim().slice(0, 60))}&jezik=${lang().slice(0, 2)}`; return found(query, async () => ({ value: await askPlaces(query), ms: DAY })); };
/** Prognoza za mesto na koje se putuje. Kao i glavna, traži se jednom dnevno, a ne svaki put kad se otvori početni ekran. */
export const tripWeather = (p: Place, today: string): Promise<Weather> => trips(`${today} ${p.lat.toFixed(1)},${p.lon.toFixed(1)}`, async () => ({ value: await fetchWeather(p), ms: DAY }));
async function askPlaces(query: string): Promise<Found[]> {
  const j = await ours(query);
  return (j.results ?? []).map((r: any) => ({ name: r.name, lat: r.latitude, lon: r.longitude, region: [r.admin1, r.country].filter(Boolean).join(', ') }));
}

/** U zatvorenom prostoru telefon ume dugo da traži lokaciju, pa ne čekamo zauvek. */
const within = <T,>(ms: number, p: Promise<T>) => new Promise<T>((ok, no) => { const id = setTimeout(() => no(new Error('Predugo traje')), ms); p.then(ok, no).finally(() => clearTimeout(id)); });

/** Za prognozu je dovoljna približna lokacija, pa se tačna ne traži. Tačnu traži samo dugme za parking. */
export async function askPlace(): Promise<boolean> {
  if (Platform.OS !== 'android' || isRunningInExpoGo()) return (await Location.requestForegroundPermissionsAsync()).granted;
  return (await PermissionsAndroid.request('android.permission.ACCESS_COARSE_LOCATION')) === 'granted';
}
/** `quiet` ništa ne pita: ni za dozvolu, ni Google-ov prozor za tačniju lokaciju. Kad lokacija ne može tako da se dobije, nema novog mesta. */
export async function myPlace(quiet = false): Promise<Place | null> {
  if (!(quiet ? (await Location.getForegroundPermissionsAsync()).granted : await askPlace())) return null;
  // Lokacija od pre sat vremena ume da bude u prethodnom gradu, pa se uzima samo kad nova ne može da se dobije.
  const last = (min: number) => within(4000, Location.getLastKnownPositionAsync({ maxAge: min * 60e3 })).catch(() => null);
  const pos = (await last(5)) ?? (await within(8000, Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low, mayShowUserSettingsDialog: !quiet })).catch(async e => { const old = await last(60); if (old) return old; throw e; }));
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
export async function fetchEvents(ask: boolean, span?: { from: Date; to: Date }): Promise<CalEvent[] | null> {
  if (!calendarSupported) return null;
  const Cal = require('expo-calendar') as typeof import('expo-calendar');
  let p = await Cal.getCalendarPermissions();
  if (!p.granted && ask) p = await Cal.requestCalendarPermissions();
  if (!p.granted) return null;
  const cals = (await Cal.getCalendars(Cal.EntityTypes.EVENT)).filter(c => c.isVisible !== false);
  if (!cals.length) return [];
  const n = new Date(), from = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  const evs = await Cal.listEvents(cals.map(c => c.id), span?.from ?? from, span?.to ?? addDays(from, 8));
  return evs.map(e => {
    let start = new Date(e.startDate).getTime(), end = new Date(e.endDate).getTime();
    if (e.allDay) { // celodnevni događaji su zapisani u UTC ponoć
      const f = (x: number) => { const d = new Date(x); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()).getTime(); };
      if (Platform.OS === 'android') { start = f(start); end = f(end); }
    }
    return { id: `${e.id}-${start}`, title: e.title, start, end: Math.max(end, start + 1), allDay: !!e.allDay, place: e.location || undefined };
  });
}
