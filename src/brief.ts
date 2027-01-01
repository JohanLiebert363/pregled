// Čista logika pregleda: bez mreže i bez React-a, pa se lako testira.
import type { Step } from './koraci';
import { dayMonth, findDate, inDays, nextKey, type Special, upcoming } from './dates.ts';
import { toSerbian } from './govor.ts';
import { plural, tr } from './i18n.ts';
import { firstDay, isNth, MAX_N, posleLabel, readPosle, type Rep, repeating, repeatLabel } from './repeat.ts';
import { cutRok } from './rok.ts';
import type { Mode } from './put.ts';
import type { Slot } from './theme';

export type Hour = { t: number; temp: number; feels: number; rain: number; code: number; wind?: number; /** Udari vetra, km/h. */ gust?: number; /** Padavine u milimetrima i sneg u centimetrima. */ mm?: number; snow?: number; hum?: number; aqi?: number };
export type Day = { key: string; min: number; max: number; code: number; rain: number; sunrise: number; sunset: number; hours: Hour[]; uv?: number; pollen?: { name: string; n: number } };
export type Weather = { fetched: number; days: Day[]; /** Razlika od UTC u sekundama. */ offset?: number };
export type Task = { id: string; title: string; date: string; time?: string; done: boolean; /** Koraci unutar obaveze. */ steps?: Step[]; /** Dani u nedelji (0 je nedelja) kad se ponavlja. */ every?: number[]; /** Na više nedelja, meseci ili dana. */ rep?: Rep; /** Poslednji dan na koji ponavljanje sme da padne. */ kraj?: string; /** Kad se završi, javi se ponovo posle ovoliko dana. Nije u `rep`, jer sledeći dan zavisi od završetka. */ posle?: number; /** Dani koji su sklonjeni iz ponavljanja. */ skip?: string[]; /** Dani kad je ponavljana završena. */ doneOn?: string[]; /** Mesto, za podsetnik kad da se krene. */ place?: string; /** Slobodan tekst: adresa, broj, šta poneti. */ info?: string; /** Krajnji rok, kad je različit od dana kad se radi. */ rok?: string; /** Odakle je stigla, na primer „Ana, WhatsApp”. */ note?: string; /** Podsetnici, u minutima ranije. Uz njih uvek ide i onaj u zakazano vreme. */ remind?: number[]; /** Minuti puta do mesta i kako se ide. */ go?: number; mode?: Mode; /** Koliko traje, u minutima. */ len?: number; /** Vreme je upisalo „Složi mi dan”, pa sme i da ga pomeri. */ slozeno?: boolean; /** Podseća dok se ne štiklira. */ uporno?: boolean; /** Koliko poena donosi. Bez ovoga, uobičajeno. */ poeni?: number };
export type CalEvent = { id: string; title: string; start: number; end: number; allDay: boolean; place?: string };
export type Row = { id: string; title: string; time?: string; allDay?: boolean; sub?: string; at: number; task?: Task };

export const pad = (n: number) => String(n).padStart(2, '0');
/** Da li je učitano danas, po danu na telefonu. Prognoza se sama traži samo novog dana ili za novo mesto. */
export const sameDay = (at: number, now = Date.now()) => dayKey(new Date(at)) === dayKey(new Date(now));
export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes());
export const hhmm = (ms: number) => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
export const atTime = (key: string, time: string) => {
  const [y, m, d] = key.split('-').map(Number); const [h, min] = time.split(':').map(Number);
  return new Date(y, m - 1, d, h, min).getTime();
};

const DAYS = ['nedelja', 'ponedeljak', 'utorak', 'sreda', 'četvrtak', 'petak', 'subota'];
/** Ime dana u nedelji, 0 je nedelja. */
export const weekdayName = (d: number) => { const s = tr(DAYS[d]); return s[0].toUpperCase() + s.slice(1); };
export const dayName = (key: string) => weekdayName(new Date(atTime(key, '12:00')).getDay());
/** Oznaka sata u nizu: 14h, 14:00 ili 14 Uhr. */
export const hourLabel = (t: number) => tr`${new Date(t).getHours()}h`;
export const shortDay = (key: string) => dayName(key).slice(0, 3);
export const longDate = (d: Date) => { const s = tr`${tr(DAYS[d.getDay()])}, ${dayMonth(dayKey(d))}`; return s[0].toUpperCase() + s.slice(1); };

export const slotFor = (d: Date): Slot => { const h = d.getHours(); return h >= 4 && h < 11 ? 'jutro' : h >= 11 && h < 17 ? 'dan' : 'vece'; };
export const greeting: Record<Slot, string> = { jutro: 'Dobro jutro', dan: 'Dobar dan', vece: 'Dobro veče' };
/** Uveče gledamo naredni dan. Posle ponoći je to već današnji datum. */
export const targetDate = (slot: Slot, now: Date) => (slot === 'vece' && now.getHours() >= 4 ? addDays(now, 1) : now);

type Kind = 'vedro' | 'oblačno' | 'magla' | 'kiša' | 'sneg' | 'grmljavina';
export const kind = (code: number): Kind =>
  code <= 1 ? 'vedro' : code <= 3 ? 'oblačno' : code <= 48 ? 'magla'
  : (code >= 71 && code <= 77) || code === 85 || code === 86 ? 'sneg' : code >= 95 ? 'grmljavina' : 'kiša';
const wet = (h: Hour) => h.rain >= 50 && ['kiša', 'sneg', 'grmljavina'].includes(kind(h.code));

/** Prvi neprekidni period padavina od zadatog trenutka. */
export function wetSpell(day: Day, from: number) {
  const hs = day.hours.filter(h => h.t + 3600e3 > from);
  const i = hs.findIndex(wet);
  if (i < 0) return null;
  let j = i; while (j + 1 < hs.length && wet(hs[j + 1])) j++;
  const ks = hs.slice(i, j + 1).map(h => kind(h.code));
  const k: Kind = ks.includes('grmljavina') ? 'grmljavina' : ks.includes('sneg') ? 'sneg' : 'kiša';
  return { kind: k, start: hs[i].t, end: hs[j].t + 3600e3, now: hs[i].t <= from, untilNight: j === hs.length - 1 };
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export function weatherLine(day: Day, from: number, tomorrow = false): string {
  const s = wetSpell(day, from), h = (ms: number) => new Date(ms).getHours(), k = kind(day.code);
  let what: string;
  if (!s) what = tr(['kiša', 'sneg', 'grmljavina'].includes(k) ? 'suvo' : k);
  else {
    const w = tr(s.kind);
    what = s.untilNight ? (s.now ? tr`${w} do kraja dana` : tr`${w} od ${h(s.start)}h`) : s.now ? tr`${w} do ${h(s.end)}h` : tr`${w} od ${h(s.start)}h do ${h(s.end)}h`;
  }
  return cap(tr`${tomorrow ? tr`Sutra ${what}` : what}, najviše ${Math.round(day.max)}°.`);
}

export function advice(day: Day, from: number): string {
  const s = wetSpell(day, from);
  const feel = Math.min(...day.hours.filter(h => h.t + 3600e3 > from && new Date(h.t).getHours() >= 7).map(h => h.feels));
  const out: string[] = [];
  if (s) out.push(s.kind === 'sneg' ? tr('Obuj nepromočivu obuću.') : tr('Ponesi kišobran.'));
  if (Number.isFinite(feel)) {
    if (feel < 0) out.push(tr`Subjektivni osećaj pada na ${Math.round(feel)}°, obuci se slojevito.`);
    else if (feel < 10) out.push(tr('Treba ti topla jakna.'));
  }
  if (day.max >= 32) out.push(tr('Biće vrelo, ponesi vodu.'));
  if ((day.uv ?? 0) >= 6 && from < day.sunset) out.push(tr('Sunce je jako, nanesi kremu.'));
  return out.join(' ');
}

export function agenda(events: CalEvent[], tasks: Task[], key: string, isToday: boolean): Row[] {
  const start = atTime(key, '00:00'), [y, m, d] = key.split('-').map(Number), end = new Date(y, m - 1, d + 1).getTime();
  const rows: Row[] = events.filter(e => e.start < end && e.end > start).map(e => ({
    id: 'e' + e.id, title: e.title || tr('Bez naslova'), allDay: e.allDay, at: e.allDay ? start : e.start,
    time: e.allDay || e.start < start ? undefined : hhmm(e.start), sub: e.place,
  }));
  for (const t of tasks) {
    const late = isToday && !t.done && t.date < key;
    if (t.date !== key && !late) continue;
    rows.push({ id: 't' + t.id, title: t.title, time: late ? undefined : t.time, task: t, at: t.time && !late ? atTime(key, t.time) : end, sub: late ? tr('Ostalo od ranije') : repeating(t) ? repeatLabel(t) : [t.posle && posleLabel(t.posle), t.place, t.note].filter(Boolean).join(', ') || undefined });
  }
  return rows.sort((a, b) => a.at - b.at);
}

export function agendaLine(rows: Row[], slot: Slot, now: number): string {
  const open = rows.filter(r => !r.task?.done);
  const timed = open.filter(r => r.time && (slot === 'vece' || r.at > now));
  if (timed.length) {
    const first = timed[0];
    return slot === 'dan' ? tr`Sledeće: ${first.title} u ${first.time}.` : tr`Prva obaveza je u ${first.time}.`;
  }
  const whole = open.find(r => r.allDay), left = open.filter(r => !r.time && !r.allDay), lead = whole ? `${whole.title}.` : '';
  if (whole && !left.length) return lead;
  if (left.length) return `${lead && `${lead} `}${tr`Na spisku ${plural(left.length, 'je', 'su', 'je').split(' ')[1]} ${plural(left.length, 'stavka', 'stavke', 'stavki')}.`}`;
  return slot === 'vece' ? tr('Dan ti je slobodan.') : slot === 'dan' ? tr('Do kraja dana si slobodan.') : tr('Nemaš zakazanih obaveza.');
}

const atDay = (key: string) => new Date(atTime(key, '12:00'));
const DAY_RE = '(?:ponedelj(?:ak|ka|kom)|utor(?:ak|ka|kom)|sred(?:a|e|u|om)|[čc]etvrt(?:ak|ka|kom)|pet(?:ak|ka|kom)|subot(?:a|e|u|om)|nedelj(?:a|e|u|om))';
const weekday = (s: string) => ['ne', 'po', 'ut', 'sr', 'ce', 'pe', 'su'].indexOf(s.toLowerCase().replace('č', 'c').slice(0, 2));
const END = '(?=[\\s,.])';
/** "svaki dan", "radnim danima", "svakog ponedeljka i srede", "petkom" → dani u nedelji i tekst bez toga. */
function repeats(s: string): { every: number[]; rep?: Rep; /** Dan u mesecu. */ day?: number; /** Dan u nedelji uz `rep.nth`. */ wd?: number; rest: string } | null {
  const NUM: Record<string, number> = { drugi: 2, druge: 2, dva: 2, dve: 2, tri: 3, četiri: 4, cetiri: 4 }, count = (x: string) => NUM[x.toLowerCase()] ?? +x, fits = (u: Rep['u'], n: number): Rep => ({ u, n: Math.min(MAX_N[u], Math.max(1, n)) });
  const take = (re: string) => { const m = s.match(new RegExp(`\\s${re}${END}`, 'i')); return m && { m, rest: s.replace(m[0], ' ') }; };
  let t = take('(?:svak(?:og|i)\\s+)?(?:poslednj(?:eg|i|a)\\s+dana?|krajem)\\s+(?:u\\s+)?(?:svakog\\s+)?mesec[ua]'); if (t) return { every: [], rep: { u: 'm', n: 1, last: true }, rest: t.rest };
  const which = (w: string): Rep['nth'] => (/^prv/i.test(w) ? 1 : /^drug/i.test(w) ? 2 : /^tre/i.test(w) ? 3 : /^poslednj/i.test(w) ? -1 : 4);
  t = take(`(?:svak(?:i|og|e|a|u)\\s+)?(prv|drug|tre[ćc]|[čc]etvrt|poslednj)(?:i|og|eg|e|a|u)\\s+(${DAY_RE})\\s+(?:u\\s+)?(?:svak\\S+\\s+)?mesec[ua]`) ?? take(`svak(?:i|og|e|a|u)\\s+(prv|poslednj)(?:i|og|eg|e|a|u)\\s+(${DAY_RE})`); if (t) return { every: [], rep: { u: 'm', n: 1, nth: which(t.m[1]) }, wd: weekday(t.m[2]), rest: t.rest };
  t = take('svak(?:og|i)\\s+(3[01]|[12]?\\d)\\.?\\s+u\\s+mesecu') ?? take('(3[01]|[12]?\\d)\\.?\\s+(?:u\\s+)?svak(?:og|om)\\s+mesec[au]') ?? take('svakog\\s+meseca\\s+(3[01]|[12]?\\d)\\.'); if (t && +t.m[1] > 0) return { every: [], rep: { u: 'm', n: 1 }, day: +t.m[1], rest: t.rest };
  t = take('(?:svakog\\s+meseca|jednom\\s+mese[čc]no|mese[čc]no)'); if (t) return { every: [], rep: { u: 'm', n: 1 }, rest: t.rest };
  t = take('(?:na\\s+)?svak(?:ih|a|e|i)\\s+(drugi|dva|tri|[čc]etiri|\\d{1,2})\\s+dana?'); if (t) return { every: [], rep: fits('d', count(t.m[1])), rest: t.rest };
  t = take(`svak(?:i|og|e|u)\\s+drug(?:i|og|e|u)\\s+(${DAY_RE})`); if (t) return { every: [weekday(t.m[1])], rep: { u: 'n', n: 2 }, rest: t.rest };
  t = take(`(?:na\\s+)?svak(?:e|ih)\\s+(druge|dve|tri|[čc]etiri|\\d{1,2})\\s+nedelj[ea]`); if (t) { const on = t.rest.match(new RegExp(`\\s(?:u\\s+)?(${DAY_RE})${END}`, 'i')); return { every: on ? [weekday(on[1])] : [], rep: fits('n', count(t.m[1])), rest: on ? t.rest.replace(on[0], ' ') : t.rest }; }
  for (const [re, every] of [[`\\ssvak(?:i|og)\\s+dana?${END}`, [0, 1, 2, 3, 4, 5, 6]], [`\\s(?:svak(?:im|og|i)\\s+)?radn(?:im|og|i)\\s+dan(?:ima|om|a)?${END}`, [1, 2, 3, 4, 5]], [`\\s(?:svak(?:og|i)\\s+vikenda?|vikendom)${END}`, [6, 0]]] as const) {
    const r = new RegExp(re, 'i'); if (r.test(s)) return { every: [...every], rest: s.replace(r, ' ') };
  }
  const more = `(?:(?:\\s*,\\s*|\\s+i\\s+)(?:svak(?:i|og|e|u)\\s+)?${DAY_RE})*`;
  const m = s.match(new RegExp(`\\s(?:svak(?:i|og|e|u)\\s+${DAY_RE}|(?:ponedeljkom|utorkom|sredom|[čc]etvrtkom|petkom|subotom|nedeljom))${more}${END}`, 'i'));
  if (!m) return null;
  return { every: [...new Set((m[0].match(new RegExp(DAY_RE, 'gi')) ?? []).map(weekday))], rest: s.replace(m[0], ' ') };
}

const HOUR: Record<string, number> = { jedan: 1, dva: 2, tri: 3, četiri: 4, cetiri: 4, pet: 5, šest: 6, sest: 6, sedam: 7, osam: 8, devet: 9, deset: 10, jedanaest: 11, dvanaest: 12 };
const LATE = '(?:uve[čc]er?|ve[čc]eras|popodne|po\\s*podne|posle\\s+podne)', EARLY = '(?:ujutr[uo]|jutros|pre\\s*podne)';
/** Šta sme da stoji iza golog sata usred rečenice: „sastanak u 9 sa Anom”, ali ne „karte u 2 reda”. */
const AFTER = '(?=\\s*[,.]?\\s*$|\\s*,|\\s+(?:kod|sa?|na|u|da|do|ispred|ispod|preko|zbog|zajedno|svak\\S+|radnim|vikendom)\\s)';
const COUNTED = '(?!\\s+(?:smen|grad|prodavni|mest|del|dan|nedelj|mesec|godin|minut|krug|rat[aeiu]|red|navrat|koraka|sob|puta|primer))';
/** Vreme iz rečenice: „u 18:30”, „18h”, „u 10”, „u pola 8”, „u 9 uveče”, „u podne”, „za 20 minuta”. `soft`: rečen je samo sat, pa „večera u 8” može da bude i uveče. */
function findTime(s: string, dated: boolean, now: Date): { h: number; m: number; soft?: boolean; at?: Date; rest: string } | null {
  const take = (re: string) => s.match(new RegExp(re, 'i')), cut = (m: RegExpMatchArray, by = ' ') => s.replace(m[0], by);
  let m = take(`\\sza\\s+(?:(pola\\s+sata)|(sat)(?:\\s+vremena)?|(\\d{1,3})\\s*(min(?:ut[ae]?)?|h|sat[ai]?))${END}`);
  if (m) { const n = m[1] ? 30 : m[2] ? 60 : +m[3] * (/^min/i.test(m[4]) ? 1 : 60), at = new Date(now.getTime() + n * 60e3); if (n > 0) return { h: at.getHours(), m: at.getMinutes(), at, rest: cut(m) }; }
  m = take(`\\su\\s+podne${END}`); if (m) return { h: 12, m: 0, rest: cut(m) };
  const names = Object.keys(HOUR).join('|'), hour = (x: string) => HOUR[x.toLowerCase()] ?? +x, half = (h: number) => (h + 23) % 24;
  m = take(`\\s(?:u\\s+)?pola\\s+(1[0-2]|[1-9]|${names})${END}`); if (m) return { h: half(hour(m[1])), m: 30, soft: true, rest: cut(m) };
  m = take(`\\sod\\s+([01]?\\d|2[0-3])(?::([0-5]\\d))?\\s?h?\\s+do\\s+(([01]?\\d|2[0-4])(?::[0-5]\\d)?)(?:\\s?h)?${END}`); // kraj ostaje u nazivu
  if (m) return { h: +m[1], m: +(m[2] ?? 0), rest: cut(m, ` do ${m[3]}${m[3].includes(':') ? '' : 'h'} `) };
  m = take(`\\s(?:u\\s+)?([01]?\\d|2[0-3])(?::([0-5]\\d)|\\s?h)${END}`); if (m) return { h: +m[1], m: +(m[2] ?? 0), rest: cut(m) };
  m = take(`\\su\\s+([01]?\\d|2[0-3])(?:\\.([0-5]\\d)|\\s+i\\s+([0-5]?\\d))(?:\\s+minuta)?${END}`); if (m) return { h: +m[1], m: +(m[2] ?? m[3]), rest: cut(m) };
  m = take(`\\su\\s+([01]?\\d|2[0-3])\\s+(?:sat[ai]?|[čc]aso?v?a)${END}`); if (m) return { h: +m[1], m: 0, soft: true, rest: cut(m) };
  m = take(`\\su\\s+([01]?\\d|2[0-3]|${names})(?=\\s+(?:${LATE}|${EARLY})[\\s,.])`) ?? take(`${dated ? '' : '^'}\\su\\s+([01]?\\d|2[0-3])${COUNTED}(?=[\\s,])`) ?? take(`\\su\\s+([01]?\\d|2[0-3])${AFTER}`);
  return m && { h: hour(m[1]), m: 0, soft: true, rest: cut(m) };
}

/** Korak koji AI stavi na današnji sat koji je već prošao ide na sutra, jer podsetnik inače nikad ne bi stigao. */
export const notPast = (date: string, time: string | undefined, now: Date) => { const today = dayKey(now); return date < today || (date === today && !!time && atTime(date, time) <= now.getTime()) ? dayKey(addDays(now, time && atTime(today, time) <= now.getTime() ? 1 : 0)) : date; };

/** "sutra u 18:30 trening", "u petak zubar", "12. marta zubar", "svaki dan u 8 h vitamini" → naslov, datum, vreme i ponavljanje. */
export function parseTask(input: string, now: Date, fallbackKey: string): Omit<Task, 'id'> | null {
  const cut = cutRok(input), last = cut && ['', 'u ', 'on ', 'am '].map(p => parseTask(`rok ${p}${cut.rok}`, now, '')).find(q => q?.date && q.title === 'Rok' && !q.every && !q.rep && !q.time);
  if (cut && last) { const t = parseTask(cut.rest, now, last.date); if (t && !t.every && !t.rep) return { ...t, rok: last.date }; }
  const after = readPosle(input); if (after) { const t = parseTask(after.rest, now, fallbackKey); if (t && !t.every && !t.rep) return { ...t, posle: after.n }; }
  let s = ` ${toSerbian(input.trim())} `, date = fallbackKey, time: string | undefined;
  const word = (re: RegExp, n: number) => { if (re.test(s)) { date = dayKey(addDays(now, n)); s = s.replace(re, ' '); } };
  const rep = repeats(s); if (rep) s = rep.rest;
  const before = s; word(/\sprekosutra(?=[\s,.])/i, 2); word(/\ssutra(?=[\s,.])/i, 1); word(/\sdanas(?=[\s,.])/i, 0);
  let dated = !!rep || s !== before; // dan je rečen
  if (/\s(?:ve[čc]eras|jutros)(?=[\s,.])/i.test(s)) { date = dayKey(now); dated = true; }
  const far = s.match(/\sza\s+(?:(\d{1,3})\s+dana?|(nedelju)\s+dana)(?=[\s,.])/i); if (far && !dated) { date = dayKey(addDays(now, far[2] ? 7 : +far[1])); dated = true; s = s.replace(far[0], ' '); }
  const once = rep?.rep && rep.rep.u !== 'n' && !rep.day && !rep.rep.last && !rep.rep.nth, on = rep && !once ? null : s.match(new RegExp(`\\s(?:u\\s+)?(?:slede[ćc]|naredn|idu[ćc]|ov)(?:i|u|e|a|og|eg)\\s+(${DAY_RE})${END}`, 'i')) ?? s.match(new RegExp(`\\su\\s+(ponedeljak|utorak|sredu|[čc]etvrtak|petak|subotu|nedelju)${END}`, 'i'))
    ?? (dated ? null : s.match(/^\s+(ponedeljak|utorak|sred[au]|[čc]etvrtak|petak|subot[au])(?=[\s,.])/i) ?? s.match(/\s(ponedeljak|utorak|sred[au]|[čc]etvrtak|petak|subot[au])\s*$/i)); // „petak zubar”
  if (on) { dated = true; date = dayKey(addDays(now, (weekday(on[1]) - now.getDay() + 7) % 7 || 7)); s = s.replace(on[0], ' '); }
  const f = (rep && !once) || on ? null : findDate(s);
  if (f) { date = f.year ? dayKey(new Date(f.year, f.m - 1, f.d)) : nextKey(`${pad(f.m)}-${pad(f.d)}`, now); s = f.rest; dated = true; }
  const m = findTime(s, dated, now);
  if (m) {
    s = m.rest; let h = m.h; const part = s.match(new RegExp(`\\s(?:(${LATE})|${EARLY})${END}`, 'i')); if (part) { s = s.replace(part[0], ' '); if (part[1] && h < 12) h += 12; }
    const past = (x: number) => atTime(date, `${pad(x)}:${pad(m.m)}`) <= now.getTime();
    if (m.at) date = dayKey(m.at);
    else if (date === dayKey(now) && !rep && past(h)) { // „večera u 8” u pet popodne je večeras, a „trening u 7” uveče je sutra
      if (m.soft && !part && h > 0 && h < 12 && !past(h + 12)) h += 12; else if (!dated) date = dayKey(addDays(now, 1));
    }
    time = `${pad(h)}:${pad(m.m)}`;
  }
  const title = s.replace(/\s+/g, ' ').replace(/^[\s,.]+|[\s,]+$/g, '');
  if (rep?.rep?.u === 'n' && !rep.every.length) rep.every = [atDay(date).getDay()];
  if (rep?.every.length) date = firstDay(rep.every, time, now);
  if (rep?.rep?.nth) for (let i = time && atTime(dayKey(now), time) <= now.getTime() ? 1 : 0; i < 70; i++) { const d = addDays(now, i); if (d.getDay() === rep.wd && isNth(d, rep.rep.nth)) { date = dayKey(d); break; } }
  if (rep?.day) for (let i = time && atTime(dayKey(now), time) <= now.getTime() ? 1 : 0; i < 70; i++) { const d = addDays(now, i); if (d.getDate() === rep.day) { date = dayKey(d); break; } }
  return title ? { title: cap(title), date, time, done: false, ...(rep?.every.length ? { every: rep.every } : {}), ...(rep?.rep && !(rep.rep.u === 'n' && rep.rep.n === 1) ? { rep: rep.rep } : {}) } : null;
}

/** Koja sličica i koja fotografija idu uz vreme u datom trenutku. */
export type IconKey = 'sunce' | 'mesec' | 'oblak' | 'magla' | 'kisa' | 'sneg' | 'grom';
export type PhotoKey = 'vedro_dan' | 'vedro_zora' | 'vedro_noc' | 'oblacno_dan' | 'oblacno_noc' | 'magla' | 'kisa_dan' | 'kisa_noc' | 'sneg_dan' | 'sneg_noc' | 'grom';
export const isNight = (day: Day, t: number) => t < day.sunrise || t >= day.sunset;
export function iconKey(code: number, night = false): IconKey {
  const k = kind(code);
  return k === 'vedro' ? (night ? 'mesec' : 'sunce') : ({ oblačno: 'oblak', magla: 'magla', kiša: 'kisa', sneg: 'sneg', grmljavina: 'grom' } as const)[k];
}
export function photoKey(code: number, day: Day, t: number): PhotoKey {
  const k = kind(code), part = isNight(day, t) ? 'noc' : 'dan';
  if (k === 'magla') return 'magla';
  if (k === 'grmljavina') return 'grom';
  if (k === 'vedro') return Math.min(Math.abs(t - day.sunrise), Math.abs(t - day.sunset)) <= 3600e3 ? 'vedro_zora' : `vedro_${part}`;
  return `${({ oblačno: 'oblacno', kiša: 'kisa', sneg: 'sneg' } as const)[k]}_${part}`;
}
export const word = (code: number) => cap(tr(kind(code)));
export const hourAt = (day: Day, t: number) => day.hours.find(h => h.t <= t && t < h.t + 3600e3) ?? day.hours[0];

export function inTime(ms: number): string {
  const m = Math.max(1, Math.round(ms / 60e3));
  if (m < 60) return tr`za ${m} min`;
  const h = Math.floor(m / 60), r = m % 60;
  return r ? tr`za ${h} h ${r} min` : tr`za ${h} h`;
}

/** Evropski indeks kvaliteta vazduha: opis po zvaničnim granicama. */
export const airWord = (aqi: number) => tr(['dobar', 'prihvatljiv', 'umeren', 'loš', 'veoma loš', 'izuzetno loš'][Math.min(5, Math.max(0, Math.ceil(aqi / 20) - 1))]);
export const uvWord = (uv: number) => tr(uv < 3 ? 'slabo' : uv < 6 ? 'umereno' : uv < 8 ? 'jako' : uv < 11 ? 'veoma jako' : 'ekstremno');

/** Kartice pregleda. Kartica postoji samo kada ima šta da kaže, a redosled zavisi od doba dana. */
export type CardId = 'ai' | 'alarm' | 'sledece' | 'vreme' | 'rezime' | 'obaveze' | 'nedelja' | 'datum' | 'vesti' | 'zdravlje' | 'navike' | 'racuni' | 'troskovi' | 'dnevnik' | 'voda' | 'niz' | 'slozi' | 'izvestaj' | 'danas' | 'lekovi' | 'brojaci' | 'ceka' | 'moji' | ExtraId;
/** Delovi po uzoru na Now Brief, u src/Dodaci.tsx. */
export type ExtraId = 'upozorenje' | 'put' | 'saobracaj' | 'parking' | 'ljudi' | 'ekran' | 'baterije' | 'muzika' | 'video' | 'ideja' | 'kuca';
export type Card =
  | { id: 'sledece'; row: Row; title: string; text: string }
  | { id: 'ai' }
  | { id: 'padavine' | 'promena' | 'vazduh'; icon: IconKey; title: string; text: string }
  | { id: 'alarm'; at: number; title: string; text: string }
  | { id: 'rezime'; title: string; text: string; left: Task[] }
  | { id: 'obaveze'; title: string; rows: Row[] }
  | { id: 'nedelja'; rows: (Row & { day: string })[] }
  | { id: 'datum'; rows: { id: string; title: string; when: string; text: string }[] }
  | { id: 'vesti' };
export type Shown = Record<CardId, boolean>;

export function feed(slot: Slot, now: Date, w: Weather | null, events: CalEvent[], tasks: Task[], on: Shown, alarm: { lead: number; last: number | null } = { lead: 90, last: null }, dates: Special[] = []): Card[] {
  const t = now.getTime(), today = dayKey(now), target = targetDate(slot, now), key = dayKey(target), isToday = key === today;
  const out: Partial<Record<Card['id'], Card>> = {};
  const todayRows = agenda(events, tasks, today, true);

  const next = todayRows.find(r => r.time && !r.task?.done && r.at > t && r.at - t <= 4 * 3600e3);
  if (on.sledece && next) out.sledece = { id: 'sledece', row: next, title: next.title, text: tr`${cap(inTime(next.at - t))}, u ${next.time}` };

  if (on.ai) out.ai = { id: 'ai' };
  const day = w?.days.find(d => d.key === key), nowDay = w?.days.find(d => d.key === today);
  if (on.vreme) {
    // Naslov već govori o prikazanom danu, pa kiša za večeras dobija svoju karticu samo uveče.
    const s = !isToday && nowDay ? wetSpell(nowDay, t) : null;
    if (s) out.padavine = { id: 'padavine', icon: s.kind === 'sneg' ? 'sneg' : s.kind === 'grmljavina' ? 'grom' : 'kisa',
      title: s.now ? tr`Večeras još traje ${tr(s.kind)}` : tr`Večeras stiže ${tr(s.kind)}`,
      text: s.now ? (s.untilNight ? tr('Do kraja dana neće stati.') : tr`Trebalo bi da stane oko ${hhmm(s.end)}.`) : tr`Počinje oko ${hhmm(s.start)}.` };
    const before = w?.days.find(d => d.key === dayKey(addDays(target, -1)));
    const diff = day && before ? Math.round(day.max) - Math.round(before.max) : 0;
    if (day && before && Math.abs(diff) >= 4) out.promena = { id: 'promena', icon: diff > 0 ? 'sunce' : 'sneg',
      title: isToday ? (diff > 0 ? tr`Danas je toplije za ${diff}°` : tr`Danas je hladnije za ${-diff}°`) : diff > 0 ? tr`Sutra je toplije za ${diff}°` : tr`Sutra je hladnije za ${-diff}°`,
      text: isToday ? tr`Najviše ${Math.round(day.max)}°, a juče je bilo ${Math.round(before.max)}°.` : tr`Najviše ${Math.round(day.max)}°, a danas je ${Math.round(before.max)}°.` };
  }

  const aqi = on.vreme && nowDay?.hours.length ? hourAt(nowDay, t).aqi : undefined;
  if (aqi !== undefined && aqi > 60) out.vazduh = { id: 'vazduh', icon: 'magla', title: tr`Vazduh je ${airWord(aqi)}`, text: aqi > 80 ? tr`Indeks je ${Math.round(aqi)}. Zatvori prozore i ne treniraj napolju.` : tr`Indeks je ${Math.round(aqi)}. Zatvori prozore.` };

  if (on.rezime && slot === 'vece' && !isToday) {
    const done = tasks.filter(x => x.done && x.date === today).length;
    const held = events.filter(e => !e.allDay && e.end <= t && e.start >= atTime(today, '00:00')).length;
    const left = tasks.filter(x => !x.done && !repeating(x) && (x.date < today || (x.date === today && (!x.time || atTime(x.date, x.time) <= t))));
    const names = left.map(x => x.title).slice(0, 3).join(', ');
    if (done || held || left.length) out.rezime = { id: 'rezime', title: left.length ? tr('Tvoj dan do sada') : tr('Sve je završeno'), left, text: [
      done ? tr`Završeno: ${plural(done, 'obaveza', 'obaveze', 'obaveza')}.` : '',
      held ? tr`Iza tebe: ${plural(held, 'događaj', 'događaja', 'događaja')}.` : '',
      left.length ? tr`Ostalo: ${left.length > 3 ? tr`${names} i još ${left.length - 3}` : names}.` : ''].filter(Boolean).join(' ') };
  }

  if (on.alarm && slot === 'vece') { // predlog alarma pred prvu jutarnju obavezu
    const first = agenda(events, tasks, key, isToday).find(r => r.time && !r.task?.done && r.at > t), at = first ? first.at - alarm.lead * 60e3 : 0;
    const set = alarm.last !== null && alarm.last > t && first && alarm.last <= first.at;
    if (first && !set && new Date(first.at).getHours() < 12 && at > t && at - t < 24 * 3600e3)
      out.alarm = { id: 'alarm', at, title: tr`Alarm za ${hhmm(at)}?`, text: tr`Prva obaveza je ${first.title} u ${first.time}.` };
  }

  if (on.obaveze) out.obaveze = { id: 'obaveze', title: tr(isToday ? 'Danas' : 'Sutra'), rows: agenda(events, tasks, key, isToday) };

  if (on.nedelja && slot !== 'dan') {
    const rows = Array.from({ length: 6 }, (_, i) => dayKey(addDays(target, i + 1)))
      .flatMap(k => agenda(events, tasks, k, false).filter(r => !r.task?.done).map(r => ({ ...r, id: `${k}${r.id}`, day: shortDay(k) })));
    if (rows.length) out.nedelja = { id: 'nedelja', rows: rows.slice(0, 4) };
  }
  if (on.datum) { // Ono što već stoji među obavezama se ne ponavlja. Odbrojavanje se vidi stalno, a rođendan mesec dana ranije.
    const shown = slot === 'dan' || !on.nedelja ? 0 : 6, base = isToday ? 0 : 1;
    const rows = upcoming(dates, now).filter(d => d.days > base + shown && (!d.s.yearly || d.days <= 30)).slice(0, 3);
    if (rows.length) out.datum = { id: 'datum', rows: rows.map(d => ({ id: d.s.id, title: d.s.title, when: inDays(d.days), text: [dayMonth(d.key), d.detail].filter(Boolean).join(', ') })) };
  }
  if (on.vesti) out.vesti = { id: 'vesti' };

  const order: Record<Slot, Card['id'][]> = {
    jutro: ['sledece', 'ai', 'vazduh', 'promena', 'obaveze', 'nedelja', 'datum', 'vesti'],
    dan: ['sledece', 'ai', 'vazduh', 'obaveze', 'promena', 'datum', 'vesti'],
    vece: ['sledece', 'alarm', 'ai', 'padavine', 'vazduh', 'rezime', 'obaveze', 'promena', 'nedelja', 'datum', 'vesti'],
  };
  return order[slot].flatMap(id => out[id] ?? []);
}

/** Podsetnik za kišobran ide sat pre padavina, ako za to još ima vremena. */
export function umbrella(day: Day, now: number): { title: string; time: string } | null {
  const s = wetSpell(day, Math.max(now, day.hours[0]?.t ?? 0));
  if (!s || s.now || s.start - 3600e3 <= now || new Date(s.start - 3600e3).getHours() < 6) return null;
  return { title: s.kind === 'sneg' ? tr('Spremi se za sneg') : tr('Ponesi kišobran'), time: hhmm(s.start - 3600e3) };
}
