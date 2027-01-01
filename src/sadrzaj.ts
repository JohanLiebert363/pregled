// Delovi pregleda po uzoru na Now Brief: upozorenja na vreme, putovanje, ljudi, muzika, video i ideje. Samo računanje, bez ekrana i interneta.
import { addDays, agenda, atTime, type CalEvent, type Day, dayKey, hhmm, type Task, type Weather } from './brief.ts';
import { plain as simple } from './assistant.ts';
import { tr } from './i18n.ts';
import { repeating } from './repeat.ts';
import type { Slot } from './theme.ts';

export type Warning = { id: string; title: string; text: string; from: number };
const HOUR = 3600e3, THUNDER = (c: number) => c >= 95;
/** Opasno vreme u narednih 36 sati, iz iste prognoze. To nije zvanično upozorenje meteorološke službe. */
export function warnings(w: Weather | null, now: Date, hours = 36): Warning[] {
  const t = now.getTime(), next = (w?.days ?? []).flatMap(d => d.hours).filter(h => h.t > t - HOUR && h.t < t + hours * HOUR), out: Warning[] = [];
  const when = (at: number) => { const k = dayKey(new Date(at)); return at <= t ? tr('sada') : k === dayKey(now) ? tr`danas od ${hhmm(at)}` : tr`sutra od ${hhmm(at)}`; };
  const put = (id: string, title: string, hit: typeof next, text: string) => { if (hit.length) out.push({ id, title, from: hit[0].t, text: `${when(hit[0].t)[0].toUpperCase()}${when(hit[0].t).slice(1)}. ${text}` }); };
  put('grom', tr('Grmljavina'), next.filter(h => THUNDER(h.code) && h.rain >= 40), tr('Skloni se sa otvorenog i isključi osetljive uređaje.'));
  const gust = next.filter(h => (h.gust ?? 0) >= 75); put('vetar', tr('Olujni vetar'), gust, tr`Udari do ${Math.round(Math.max(0, ...gust.map(h => h.gust ?? 0)))} km/h. Skloni stvari sa terase.`);
  const snow = next.reduce((n, h) => n + (h.snow ?? 0), 0); if (snow >= 8) put('sneg', tr('Obilan sneg'), next.filter(h => (h.snow ?? 0) > 0.2), tr`Oko ${Math.round(snow)} cm. Kreni ranije i pazi na putu.`);
  const wet = next.reduce((n, h) => n + (h.mm ?? 0), 0); if (wet >= 40) put('kisa', tr('Obilna kiša'), next.filter(h => (h.mm ?? 0) > 1), tr`Oko ${Math.round(wet)} litara po kvadratu. Moguće su bujice.`);
  put('led', tr('Ledena kiša'), next.filter(h => [56, 57, 66, 67].includes(h.code) && h.rain >= 40), tr('Putevi i trotoari mogu da budu klizavi.'));
  const hot = next.filter(h => h.feels >= 38); put('vrucina', tr('Velika vrućina'), hot, tr`Subjektivno do ${Math.round(Math.max(...hot.map(h => h.feels)))}°. Pij vodu i izbegavaj sunce.`);
  const cold = next.filter(h => h.feels <= -15); put('mraz', tr('Jak mraz'), cold, tr`Subjektivno do ${Math.round(Math.min(...cold.map(h => h.feels)))}°. Obuci se u slojevima.`);
  return out.sort((a, b) => a.from - b.from).slice(0, 3);
}

export type Travel = { id: string; to: string; date: string; title: string };
// Reč za put, pa odredište: „Let za Beč”, „Flight to Vienna”, „Hotel in Wien”, „Bécsbe repülő” nema predlog pa ostaje bez mesta.
const GO = /(?:^|[^\p{L}])(?:let|avion|putovanje|put|izlet|voz|autobus|odmor|hotel|smeštaj|smestaj|airbnb|летовање|letovanje|zimovanje|flight|trip|travel|train|vacation|holiday|flug|reise|urlaub|zug|repülő|repülés|utazás|szálloda|nyaralás|vonat)(?=[^\p{L}]|$)/iu;
const TO = /(?:^|\s)(?:za|do|u|na|to|in|nach|at)\s+(\p{Lu}[\p{L}'-]*\p{Ll}(?![\p{L}\d])(?:\s+\p{Lu}[\p{L}'-]*\p{Ll}(?![\p{L}\d])){0,2})/u;
/** Prvo putovanje u narednih `days` dana, iz kalendara i obaveza. */
export function findTrip(events: CalEvent[], tasks: Task[], now: Date, days = 10): Travel | null {
  const from = dayKey(now), to = dayKey(addDays(now, days));
  const all = [...events.map(e => ({ id: e.id, title: e.title, date: dayKey(new Date(e.start)), place: e.place })), ...tasks.filter(t => !t.done && !repeating(t)).map(t => ({ id: t.id, title: t.title, date: t.date, place: t.place }))]
    .filter(x => x.date >= from && x.date <= to && GO.test(x.title)).sort((a, b) => a.date.localeCompare(b.date));
  for (const x of all) { const city = x.title.match(TO)?.[1] ?? x.place?.split(',')[0].trim(); if (city) return { id: x.id, to: city, date: x.date, title: x.title }; }
  return null;
}
/** Šta poneti, prema prognozi za taj dan. */
export function pack(d: Day): string[] {
  return [d.rain >= 50 && ![71, 73, 75, 77, 85, 86].includes(d.code) ? tr('kišobran') : '', d.min <= 0 ? tr('zimsku jaknu, kapu i rukavice') : d.min <= 9 ? tr('toplu jaknu') : d.min <= 15 ? tr('nešto s dugim rukavima') : '', [71, 73, 75, 77, 85, 86].includes(d.code) ? tr('obuću za sneg') : '', d.max >= 25 || (d.uv ?? 0) >= 6 ? tr('naočare i kremu za sunce') : '', tr('dokumenta'), tr('punjač')].filter(Boolean);
}

export type Person = { id: string; name: string; /** Na koliko dana želi da se čuju. */ every: number; /** Poslednji put, u milisekundama. */ last: number };
const days = (from: number, now: Date) => Math.round((atTime(dayKey(now), '12:00') - atTime(dayKey(new Date(from)), '12:00')) / 86400e3);
export const quiet = (l: Person[], now: Date) => l.filter(p => days(p.last, now) >= p.every).sort((a, b) => a.last - b.last);
export const silence = (p: Person, now: Date) => { const n = days(p.last, now); return n < 1 ? tr('Čuli ste se danas') : n === 1 ? tr('Čuli ste se juče') : tr`Niste se čuli ${n} dana`; };
/** Vreme poslednje poruke stiže sa telefona po imenu iz obaveštenja. */
export const heardFrom = (l: Person[], seen: Record<string, number>): Person[] => l.map(p => { const at = seen[p.name.toLowerCase()] ?? 0; return at > p.last ? { ...p, last: at } : p; });

/** Šta potražiti na Spotify-ju ili YouTube-u, prema dobu dana i vremenu. */
export function music(slot: Slot, code: number, max: number): { label: string; q: string }[] {
  const rain = code >= 51 && code < 95, base = slot === 'jutro' ? [{ label: tr('Za buđenje'), q: 'morning energy' }, { label: tr('Uz kafu'), q: 'coffee acoustic' }] : slot === 'dan' ? [{ label: tr('Za fokus'), q: 'deep focus' }, { label: tr('Za trening'), q: 'workout' }] : [{ label: tr('Za opuštanje'), q: 'evening chill' }, { label: tr('Pred spavanje'), q: 'sleep' }];
  return [...base, rain ? { label: tr('Za kišni dan'), q: 'rainy day' } : code >= 71 && code <= 86 ? { label: tr('Za sneg'), q: 'cozy winter' } : max >= 25 ? { label: tr('Za leto'), q: 'summer hits' } : { label: tr('Novo'), q: 'new music friday' }];
}
export const spotify = (q: string) => `https://open.spotify.com/search/${encodeURIComponent(q)}`;
export const youtube = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

export type Channel = { id: string; name: string; /** Prazno dok se kanal ne pronađe: tada dodir otvara pretragu. */ feed?: string };
export type Video = { id: string; title: string; channel: string; at: number };
/** Naziv, @ime ili link kanala. Ništa drugo se ne otvara. */
export function readChannel(input: string): { name: string; id?: string; page?: string } | null {
  const s = input.trim().slice(0, 200); if (!s) return null;
  const id = s.match(/(?:^|\/channel\/)(UC[\w-]{22})(?=$|[/?#])/)?.[1]; if (id) return { name: tr('Kanal'), id };
  const at = s.match(/(?:^|youtube\.com\/)@([\p{L}\d._-]{3,60})/u)?.[1]; if (at) return { name: `@${at}`, page: `https://www.youtube.com/@${encodeURIComponent(at)}` };
  return /^https?:/i.test(s) ? null : { name: s.slice(0, 60) };
}
const plain = (s: string) => s.replace(/&(amp|lt|gt|quot|apos|#39);/g, (_, e: string) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'" })[e]!);
export function parseVideos(xml: string): { name: string; list: Video[] } {
  const name = plain(xml.match(/<title>([^<]*)<\/title>/)?.[1] ?? '').trim();
  return { name, list: [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].slice(0, 5).flatMap(([, e]) => {
    const id = e.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1], title = plain(e.match(/<title>([^<]*)<\/title>/)?.[1] ?? '').trim();
    return id && title ? [{ id, title, channel: name, at: Date.parse(e.match(/<published>([^<]*)</)?.[1] ?? '') || 0 }] : [];
  }) };
}

/** Opis slike za Gemini (Nano Banana), svaki dan drugi. */
export function imageIdea(now: Date, place: string, sky: string): { title: string; prompt: string } {
  const all: [string, string][] = [
    [tr('Tvoj grad kao minijatura'), tr`Napravi izometrijsku 3D minijaturu grada ${place}, sa poznatim zgradama. Vreme na slici: ${sky}. Meko svetlo, čista pozadina.`],
    [tr('Poster za danas'), tr`Napravi ilustrovani poster za današnji dan u gradu ${place}. Vreme na slici: ${sky}. Jake boje i jednostavni oblici.`],
    [tr('Ti kao figurica'), tr('Od fotografije koju ću dodati napravi realističnu figuricu u kutiji, na radnom stolu, kao u prodavnici igračaka.')],
    [tr('Stara fotografija kao nova'), tr('Popravi staru fotografiju koju ću dodati: ukloni ogrebotine, izoštri lica i vrati prirodne boje.')],
    [tr('Pozadina za telefon'), tr`Napravi mirnu pozadinu za telefon, uspravnu, inspirisanu gradom ${place}. Vreme na slici: ${sky}. Bez teksta.`],
    [tr('Soba iz mašte'), tr('Preuredi sobu sa fotografije koju ću dodati u toplom skandinavskom stilu, a raspored prozora i vrata ostavi isti.')],
    [tr('Čestitka'), tr('Napravi čestitku sa cvećem i praznim mestom na sredini za tekst koji ću upisati.')]];
  const [title, prompt] = all[Math.floor(atTime(dayKey(now), '12:00') / 86400e3) % all.length];
  return { title, prompt };
}

export type Usage = { total: number; /** Juče do ovog doba. */ before: number; top: { name: string; ms: number }[] };
export const span = (ms: number) => { const m = Math.round(ms / 60e3), h = Math.floor(m / 60); return h ? `${h} h ${m % 60} min` : `${m} min`; };
export function usageText(u: Usage): string {
  const d = u.total - u.before; if (!u.before || Math.abs(d) < 10 * 60e3) return tr('Otprilike kao juče u ovo doba.');
  return d > 0 ? tr`${span(d)} više nego juče u ovo doba.` : tr`${span(-d)} manje nego juče u ovo doba.`;
}
export type Battery = { name: string; level: number; phone?: boolean };
export const lowOnes = (l: Battery[]) => l.filter(b => b.level <= 20);
export type Spot = { lat: number; lon: number; at: number; /** Tačnost u metrima. */ near: number };
const spot = (n: number) => n.toFixed(6);
export const walkTo = (s: Spot) => `https://www.google.com/maps/dir/?api=1&destination=${spot(s.lat)},${spot(s.lon)}&travelmode=walking`;

export type Why = { slot: Slot; calendar: boolean; today: number; week: number; dates: number; bills: number; due: number; habits: number; weather: boolean; warned: boolean; trip: boolean; places: boolean; waits?: number; /** Omiljenih alata. */ pins?: number; people: number; silent: number; channels: number; health: boolean; /** Obaveze bez vremena, i da li izveštaj ima šta da pokaže. */ bare: number; report: boolean; /** Ima mesečni limit, i da li je današnji dan već upisan u dnevnik. */ limit: boolean; noted: boolean; /** Broji vodu. */ water: boolean; pills: number; counters: number; /** Ima niz ili današnje poene. */ streak: boolean };
/** Zašto uključena kartica sada nije na ekranu. Prazno kad jeste, ili kad se to ne zna. */
export function why(k: string, c: Why): string {
  const plan = !c.calendar ? tr('Kalendar nije povezan, pa vidi samo obaveze.') : '';
  switch (k) {
    case 'sledece': case 'obaveze': return c.today ? '' : plan || tr('Danas nema ničega u rasporedu.');
    case 'nedelja': return c.slot === 'dan' ? tr('Pojavi se ujutru i uveče.') : c.week ? '' : plan || tr('Narednih dana nema ničega u rasporedu.');
    case 'datum': return c.dates ? '' : tr('Još nema upisanih datuma. Dodaj ih u Obavezama.');
    case 'racuni': return !c.bills ? tr('Još nema upisanih računa. Dodaj ih u Obavezama.') : c.due ? '' : tr('Ništa ne treba da platiš narednih 7 dana.');
    case 'navike': return c.habits ? '' : tr('Još nema navika. Dodaj ih u Obavezama.');
    case 'alarm': case 'rezime': return c.slot === 'vece' ? '' : tr('Pojavi se uveče.');
    case 'zdravlje': return c.health ? '' : tr('Još nije povezano.');
    case 'vreme': case 'upozorenje': return !c.weather ? tr('Prognoza još nije učitana.') : k === 'upozorenje' && !c.warned ? tr('Trenutno nema opasnog vremena.') : '';
    case 'put': return c.trip ? '' : tr('Nema putovanja u kalendaru ni u obavezama.');
    case 'saobracaj': return c.places ? '' : tr('Upiši adrese ispod.');
    case 'ljudi': return !c.people ? tr('Dodaj prvu osobu ispod.') : c.silent ? '' : tr('Ni sa kim još nije prošlo previše vremena.');
    case 'video': return c.channels ? '' : tr('Dodaj prvi kanal ispod.');
    case 'slozi': return c.bare ? '' : tr('Pojavi se kad imaš bar dve obaveze bez vremena, do 20h.');
    case 'izvestaj': return c.report ? '' : tr('Stiže nedeljom uveče i ponedeljkom, kad nešto završiš.');
    case 'troskovi': return c.limit ? '' : tr('Pojavi se kad postaviš mesečni limit u Troškovima, uz Pro.');
    case 'dnevnik': return c.noted ? tr('Današnji dan je već upisan.') : c.slot === 'vece' ? '' : tr('Pojavi se uveče.');
    case 'voda': return c.water ? '' : tr('Pojavi se kad upišeš prvu čašu, u Obavezama pod Voda.');
    case 'lekovi': return c.pills ? '' : tr('Pojavi se kad upišeš prvi vitamin ili lek, u Alatima.');
    case 'brojaci': return c.counters ? '' : tr('Pojavi se kad dodaš prvi brojač, u Alatima.');
    case 'moji': return c.pins ? '' : tr('Pojavi se kad u Alatima izabereš omiljene.');
    case 'ceka': return c.waits ? '' : tr('Pojavi se kad u Alatima nešto bude na redu.');
    case 'niz': return c.streak ? '' : tr('Pojavi se kad završiš prvu obavezu.');
    default: return '';
  }
}
/** Vest se sklanja ako joj je u naslovu neka od reči. Kvačice, ćirilica i velika slova nisu važni. */
export const wanted = <T extends { title: string }>(list: T[], words: string[]): T[] => { const w = words.map(x => simple(x).trim()).filter(Boolean); return w.length ? list.filter(n => { const t = simple(n.title); return !w.some(q => t.includes(q)); }) : list; };
/** Koliko toga još čeka danas i narednih šest dana. */
export const plans = (events: CalEvent[], tasks: Task[], now: Date) => ({ today: agenda(events, tasks, dayKey(now), true).length, week: Array.from({ length: 6 }, (_, i) => agenda(events, tasks, dayKey(addDays(now, i + 1)), false).length).reduce((a, b) => a + b, 0) });
