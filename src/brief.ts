// Čista logika pregleda: bez mreže i bez React-a, pa se lako testira.
import type { Slot } from './theme';

export type Hour = { t: number; temp: number; feels: number; rain: number; code: number };
export type Day = { key: string; min: number; max: number; code: number; rain: number; sunrise: number; sunset: number; hours: Hour[] };
export type Weather = { fetched: number; days: Day[] };
export type Task = { id: string; title: string; date: string; time?: string; done: boolean };
export type CalEvent = { id: string; title: string; start: number; end: number; allDay: boolean; place?: string };
export type Row = { id: string; title: string; time?: string; allDay?: boolean; sub?: string; at: number; task?: Task };

export const pad = (n: number) => String(n).padStart(2, '0');
export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes());
export const hhmm = (ms: number) => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
export const atTime = (key: string, time: string) => {
  const [y, m, d] = key.split('-').map(Number); const [h, min] = time.split(':').map(Number);
  return new Date(y, m - 1, d, h, min).getTime();
};

const DAYS = ['nedelja', 'ponedeljak', 'utorak', 'sreda', 'četvrtak', 'petak', 'subota'];
const MONTHS = ['januar', 'februar', 'mart', 'april', 'maj', 'jun', 'jul', 'avgust', 'septembar', 'oktobar', 'novembar', 'decembar'];
export const longDate = (d: Date) => { const s = `${DAYS[d.getDay()]}, ${d.getDate()}. ${MONTHS[d.getMonth()]}`; return s[0].toUpperCase() + s.slice(1); };

export const slotFor = (d: Date): Slot => { const h = d.getHours(); return h >= 4 && h < 11 ? 'jutro' : h >= 11 && h < 17 ? 'dan' : 'vece'; };
export const greeting: Record<Slot, string> = { jutro: 'Dobro jutro', dan: 'Dobar dan', vece: 'Dobro veče' };
/** Uveče gledamo naredni dan. Posle ponoći je to već današnji datum. */
export const targetDate = (slot: Slot, now: Date) => (slot === 'vece' && now.getHours() >= 4 ? addDays(now, 1) : now);

export const plural = (n: number, one: string, few: string, many: string) => {
  const a = n % 10, b = n % 100;
  return `${n} ${a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many}`;
};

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
  const s = wetSpell(day, from), when = tomorrow ? 'Sutra ' : '';
  const h = (ms: number) => `${new Date(ms).getHours()}h`;
  if (!s) {
    const word = kind(day.code) === 'magla' ? 'magla' : ['kiša', 'sneg', 'grmljavina'].includes(kind(day.code)) ? 'suvo' : kind(day.code);
    return cap(`${when}${word}, najviše ${Math.round(day.max)}°.`);
  }
  const span = s.untilNight
    ? s.now ? 'do kraja dana' : `od ${h(s.start)}`
    : s.now ? `do ${h(s.end)}` : `od ${h(s.start)} do ${h(s.end)}`;
  return cap(`${when}${s.kind} ${span}, najviše ${Math.round(day.max)}°.`);
}

export function advice(day: Day, from: number): string {
  const s = wetSpell(day, from);
  const feel = Math.min(...day.hours.filter(h => h.t + 3600e3 > from && new Date(h.t).getHours() >= 7).map(h => h.feels));
  const out: string[] = [];
  if (s) out.push(s.kind === 'sneg' ? 'Obuj nepromočivu obuću.' : 'Ponesi kišobran.');
  if (Number.isFinite(feel)) {
    if (feel < 0) out.push(`Subjektivni osećaj pada na ${Math.round(feel)}°, obuci se slojevito.`);
    else if (feel < 10) out.push('Treba ti topla jakna.');
  }
  if (day.max >= 32) out.push('Biće vrelo, ponesi vodu.');
  return out.join(' ');
}

export function agenda(events: CalEvent[], tasks: Task[], key: string, isToday: boolean): Row[] {
  const start = atTime(key, '00:00'), [y, m, d] = key.split('-').map(Number), end = new Date(y, m - 1, d + 1).getTime();
  const rows: Row[] = events.filter(e => e.start < end && e.end > start).map(e => ({
    id: 'e' + e.id, title: e.title || 'Bez naslova', allDay: e.allDay, at: e.allDay ? start : e.start,
    time: e.allDay || e.start < start ? undefined : hhmm(e.start), sub: e.place,
  }));
  for (const t of tasks) {
    const late = isToday && !t.done && t.date < key;
    if (t.date !== key && !late) continue;
    rows.push({ id: 't' + t.id, title: t.title, time: late ? undefined : t.time, task: t, at: t.time && !late ? atTime(key, t.time) : end, sub: late ? 'Ostalo od ranije' : undefined });
  }
  return rows.sort((a, b) => a.at - b.at);
}

export function agendaLine(rows: Row[], slot: Slot, now: number): string {
  const open = rows.filter(r => !r.task?.done);
  const timed = open.filter(r => r.time && (slot === 'vece' || r.at > now));
  if (timed.length) {
    const first = timed[0], lead = slot === 'dan' ? 'Sledeće' : 'Prva obaveza';
    return slot === 'dan' ? `${lead}: ${first.title} u ${first.time}.` : `${lead} je u ${first.time}.`;
  }
  const left = open.filter(r => !r.time);
  if (left.length) return `Na spisku ${left.length === 1 ? 'je' : left.length % 10 >= 2 && left.length % 10 <= 4 && (left.length % 100 < 12 || left.length % 100 > 14) ? 'su' : 'je'} ${plural(left.length, 'stavka', 'stavke', 'stavki')}.`;
  return slot === 'vece' ? 'Dan ti je slobodan.' : slot === 'dan' ? 'Do kraja dana si slobodan.' : 'Nemaš zakazanih obaveza.';
}

/** "sutra u 18:30 trening" → naslov, datum i vreme. */
export function parseTask(input: string, now: Date, fallbackKey: string): Omit<Task, 'id'> | null {
  let s = ` ${input.trim()} `, date = fallbackKey, time: string | undefined;
  const word = (re: RegExp, n: number) => { if (re.test(s)) { date = dayKey(addDays(now, n)); s = s.replace(re, ' '); } };
  word(/\sprekosutra(?=\s)/i, 2); word(/\ssutra(?=\s)/i, 1); word(/\sdanas(?=\s)/i, 0);
  const m = s.match(/\s(?:u\s+)?([01]?\d|2[0-3])(?::([0-5]\d)|\s?h)(?=[\s,.])/i);
  if (m) { time = `${pad(+m[1])}:${m[2] ?? '00'}`; s = s.replace(m[0], ' '); }
  const title = s.replace(/\s+/g, ' ').replace(/^[\s,.]+|[\s,]+$/g, '');
  return title ? { title: cap(title), date, time, done: false } : null;
}
