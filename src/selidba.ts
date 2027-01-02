// Prelazak iz druge aplikacije: čita fajl koji je ona izvezla i pravi obaveze i beleške. Čista logika, sve ostaje na telefonu.
import { addDays, dayKey, pad, type Task } from './brief.ts';
import { MOST_STEPS, STEP_LEN } from './koraci.ts';
import { MOST_INFO } from './detalji.ts';
import { isNth, lives, MAX_N, MAX_POSLE, occurs, type Rep } from './repeat.ts';
import { cleanText } from './unos.ts';
import { LONGEST } from './zapisi.ts';

export type Rule = { every?: number[]; rep?: Rep; /** Poslednji dan, kad ponavljanje ima kraj. */ until?: string; count?: number; /** Dana posle završetka, „every!” u Todoistu. */ posle?: number; /** Dani koji su izbačeni iz ponavljanja. */ skip?: string[] };
export type Item = { title: string; list?: string; date?: string; time?: string; steps?: { t: string; done: boolean }[]; text?: string; rule?: Rule; /** Događaj iz kalendara: prošli se ne prenosi. */ event?: boolean; /** Datum ili ponavljanje koje nije pročitano. */ lost?: string };
export type Moved = { from: string; items: Item[]; notes: { title: string; text: string }[]; /** Završeno u staroj aplikaciji, ne prenosi se. */ done: number };
export const MOST = 500, MAX_TITLE = 200;

const key = (y: number, m: number, d: number) => { const t = new Date(y, m - 1, d); return t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d ? `${y}-${pad(m)}-${pad(d)}` : undefined; };
const line = (s: unknown) => cleanText(typeof s === 'string' ? s : '').replace(/\s+/g, ' ').trim().slice(0, MAX_TITLE);
const long = (s: unknown) => cleanText(typeof s === 'string' ? s : '', true).replace(/\r/g, '').trim();
/** „2027-01-05T09:00:00.000+0000” u dan i sat na ovom telefonu. Bez zone važi kako piše. */
function moment(s: unknown, allDay = false): { date?: string; time?: string } {
  const m = String(s ?? '').trim().match(/^(\d{4})-(\d\d)-(\d\d)(?:[T ](\d\d):(\d\d)(?::\d\d(?:\.\d+)?)?\s*(Z|[+-]\d\d:?\d\d)?)?$/); if (!m) return {};
  if (!m[4]) return { date: key(+m[1], +m[2], +m[3]) };
  if (!m[6]) return { date: key(+m[1], +m[2], +m[3]), ...(!allDay && { time: `${m[4]}:${m[5]}` }) };
  const off = m[6] === 'Z' ? 0 : (m[6][0] === '-' ? -1 : 1) * (+m[6].slice(1, 3) * 60 + +m[6].slice(-2)), d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) - off * 6e4);
  return { date: dayKey(d), ...(!allDay && { time: `${pad(d.getHours())}:${pad(d.getMinutes())}` }) };
}

/** Redovi tabele: navodnici, zarez u polju i novi red u polju. */
export function csv(text: string, by?: string): string[][] {
  const out: string[][] = []; let row: string[] = [], cell = '', inside = false;
  const first = text.slice(0, text.indexOf('\n') < 0 ? undefined : text.indexOf('\n')), sep = by ?? ((first.match(/;/g)?.length ?? 0) > (first.match(/,/g)?.length ?? 0) ? ';' : ',');
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (inside) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += '"'; i++; } else inside = false; }
    else if (c === '"' && !cell) inside = true; else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell.replace(/\r$/, '')); out.push(row); row = []; cell = ''; } else cell += c; }
  if (cell || row.length) { row.push(cell.replace(/\r$/, '')); out.push(row); }
  return out.filter(r => r.some(c => c.trim()));
}

const DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
/** RRULE iz kalendara. null: ponavljanje koje Pregled nema, na primer „prvog radnog dana u mesecu”. */
export function rrule(s: string, date: string): Rule | null {
  const p = Object.fromEntries(s.replace(/^RRULE:/i, '').split(';').map(q => q.split('=').map(x => x.trim().toUpperCase()))) as Record<string, string | undefined>, n = Math.max(1, +(p.INTERVAL ?? 1) || 1), by = p.BYDAY?.split(','), d = +date.slice(8);
  const nth = p.FREQ === 'MONTHLY' || p.FREQ === 'YEARLY' ? `${p.BYSETPOS ?? ''}${p.BYDAY ?? ''}`.match(/^(-1|\+?[1-4])(SU|MO|TU|WE|TH|FR|SA)$/) : null;
  if (nth) { const w = +nth[1] as NonNullable<Rep['nth']>, on = new Date(+date.slice(0, 4), +date.slice(5, 7) - 1, d), m = p.FREQ === 'YEARLY' ? n * 12 : n, e = p.UNTIL?.match(/^(\d{4})(\d\d)(\d\d)/); return m > MAX_N.m || p.BYMONTHDAY || (p.BYMONTH && (p.FREQ !== 'YEARLY' || +p.BYMONTH !== +date.slice(5, 7))) || on.getDay() !== DAYS.indexOf(nth[2]) || !isNth(on, w) ? null : { rep: { u: 'm', n: m, nth: w }, ...(e && { until: `${e[1]}-${e[2]}-${e[3]}` }), ...(+(p.COUNT ?? 0) > 0 && { count: +p.COUNT! }) }; }
  if (p.BYSETPOS || p.BYWEEKNO || p.BYYEARDAY || p.BYHOUR || (p.BYMONTH && p.FREQ !== 'YEARLY')) return null;
  const end = p.UNTIL?.match(/^(\d{4})(\d\d)(\d\d)/), tail = { ...(end && { until: `${end[1]}-${end[2]}-${end[3]}` }), ...(+(p.COUNT ?? 0) > 0 && { count: +p.COUNT! }) };
  if (by?.some(x => !DAYS.includes(x))) return null;
  const week = by?.map(x => DAYS.indexOf(x)) ?? [new Date(+date.slice(0, 4), +date.slice(5, 7) - 1, d).getDay()];
  if (p.FREQ === 'DAILY') return by ? (n === 1 ? { every: week, ...tail } : null) : n === 1 ? { every: [1, 2, 3, 4, 5, 6, 0], ...tail } : n <= MAX_N.d ? { rep: { u: 'd', n }, ...tail } : null;
  if (p.FREQ === 'WEEKLY') return n > MAX_N.n ? null : { every: week, ...(n > 1 && { rep: { u: 'n' as const, n } }), ...tail };
  const months = p.FREQ === 'MONTHLY' ? n : p.FREQ === 'YEARLY' ? n * 12 : 0;
  if (!months || months > MAX_N.m || by || (p.BYMONTHDAY && p.BYMONTHDAY !== '-1' && +p.BYMONTHDAY !== d)) return null;
  return { rep: { u: 'm', n: months, ...(p.BYMONTHDAY === '-1' && { last: true }) }, ...tail };
}

const MON: Record<string, number> = { jan: 1, feb: 2, mar: 3, mär: 3, apr: 4, may: 5, mai: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, okt: 10, nov: 11, dec: 12, dez: 12 };
const WD: [RegExp, number][] = [[/^(mon|monday|mo|montag)$/, 1], [/^(tue|tues|tuesday|di|dienstag)$/, 2], [/^(wed|weds|wednesday|mi|mittwoch)$/, 3], [/^(thu|thur|thurs|thursday|do|donnerstag)$/, 4], [/^(fri|friday|fr|freitag)$/, 5], [/^(sat|saturday|sa|samstag)$/, 6], [/^(sun|sunday|so|sonntag)$/, 0]];
const weekday = (w: string) => WD.find(([r]) => r.test(w))?.[1];
/** Todoist čuva datum rečima, „Jan 5 15:00” ili „every monday at 9am”. Čita engleski i nemački. */
export function todoistDate(s: string, now: Date): Pick<Item, 'date' | 'time' | 'rule' | 'lost'> {
  let t = s.trim().toLowerCase().replace(/\s+/g, ' '); if (!t) return {};
  const today = dayKey(now), iso = moment(s.trim()); if (iso.date) return iso;
  let time: string | undefined;
  t = t.replace(/(?:\b(?:at|um)\s+)?\b(\d{1,2})(?::(\d\d))?\s?(am|pm)\b|(?:\b(?:at|um)\s+)?\b(\d{1,2}):(\d\d)(?:\s?uhr)?/, (_, h, m, ap, h2, m2) => { const q = h ? (+h % 12) + (ap === 'pm' ? 12 : 0) : +h2; time = q < 24 ? `${pad(q)}:${m2 ?? m ?? '00'}` : undefined; return ' '; }).replace(/[,.]/g, ' ').replace(/\s+/g, ' ').trim();
  const withTime = (r: Pick<Item, 'date' | 'rule'>) => ({ ...r, ...(time && { time }) }), from = (test: (d: Date) => boolean) => { for (let i = 0; i < 400; i++) { const d = addDays(now, i); if (test(d)) return dayKey(d); } return today; };
  if (!t || /^(today|heute)$/.test(t)) return withTime({ date: today });
  if (/^(tomorrow|morgen|tom)$/.test(t)) return withTime({ date: dayKey(addDays(now, 1)) });
  const every = t.match(/^(?:every!?|ev!?|jede[nrsm]?!?|alle!?)\s+(.+)$/)?.[1] ?? (/^(daily|täglich)$/.test(t) ? 'day' : /^(weekly|wöchentlich)$/.test(t) ? '1 week' : /^(monthly|monatlich)$/.test(t) ? 'month' : /^(yearly|jährlich)$/.test(t) ? 'year' : undefined);
  if (every) {
    const span = every.match(/^(?:(\d+|other|zweiten?)\s+)?(days?|tage?|weeks?|wochen?|months?|monate?|years?|jahre?)$/);
    if (span && /^(?:every|ev|jede[nrsm]?|alle)!/.test(t)) { const k = (/^\D/.test(span[1] ?? '') ? 2 : +(span[1] ?? 1)) * ({ d: 1, t: 1, w: 7, m: 30, y: 365, j: 365 } as Record<string, number>)[span[2][0]]; if (k <= MAX_POSLE) return withTime({ date: today, rule: { posle: k } }); }
    if (span) { const n = /^\D/.test(span[1] ?? '') ? 2 : +(span[1] ?? 1), u = span[2][0];
      const rule = u === 'd' || u === 't' ? rrule(`FREQ=DAILY;INTERVAL=${n}`, today) : u === 'w' ? rrule(`FREQ=WEEKLY;INTERVAL=${n}`, today) : u === 'm' ? rrule(`FREQ=MONTHLY;INTERVAL=${n}`, today) : rrule(`FREQ=YEARLY;INTERVAL=${n}`, today);
      return rule ? withTime({ date: today, rule }) : { lost: s.trim() }; }
    if (/^(weekday|workday|werktag)s?$/.test(every)) return withTime({ date: from(d => d.getDay() % 6 !== 0), rule: { every: [1, 2, 3, 4, 5] } });
    const days = every.split(/\s*(?:&|\band\b|\bund\b|\s)\s*/).filter(Boolean).map(weekday);
    if (days.length && days.every(d => d !== undefined)) return withTime({ date: from(d => days.includes(d.getDay())), rule: { every: days as number[] } });
    const nth = every.match(/^(\d{1,2})(?:st|nd|rd|th)?$/); if (nth && +nth[1] >= 1 && +nth[1] <= 31) return withTime({ date: from(d => d.getDate() === +nth[1]), rule: { rep: { u: 'm', n: 1 } } });
    const year = named(every, now); if (year) return withTime({ date: year, rule: { rep: { u: 'm', n: 12 } } });
    return { lost: s.trim() };
  }
  const wd = weekday(t); if (wd !== undefined) return withTime({ date: from(d => d.getDay() === wd) });
  const date = named(t, now); return date ? withTime({ date }) : { lost: s.trim() };
}
/** „jan 5 2027”, „5 jan” ili „21 okt”. Bez godine je najbliži takav dan od danas. */
function named(t: string, now: Date): string | undefined {
  const m = t.match(/^(?:(\d{1,2})(?:st|nd|rd|th)?\s+(\p{L}{3,})|(\p{L}{3,})\s+(\d{1,2})(?:st|nd|rd|th)?)(?:\s+(\d{4}))?$/u); if (!m) return undefined;
  const mon = MON[(m[2] ?? m[3]).slice(0, 3)], d = +(m[1] ?? m[4]); if (!mon) return undefined; if (m[5]) return key(+m[5], mon, d);
  const same = key(now.getFullYear(), mon, d); return same && same >= dayKey(now) ? same : key(now.getFullYear() + 1, mon, d) ?? same;
}

type Any = Record<string, unknown>;
const arr = (v: unknown): Any[] => (Array.isArray(v) ? v.filter(q => q && typeof q === 'object') : []);
const inbox = (s: unknown) => { const t = line(s); return !t || /^(inbox|eingang|my tasks|meine aufgaben|moji zadaci|moje obaveze|feladataim|📥 ?inbox)$/i.test(t) ? undefined : t; };
/** Podzadatak ide u korake roditelja, ma koliko duboko bio. */
function nest(rows: { id: string; up?: string; item: Item; done: boolean }[]): { items: Item[]; done: number } {
  const by = new Map(rows.map(r => [r.id, r])), out: Item[] = []; let done = 0;
  for (const r of rows) {
    let top = r; const seen = new Set([r.id]); while (top.up && by.has(top.up) && !seen.has(top.up)) { seen.add(top.up); top = by.get(top.up)!; }
    if (top === r) { if (r.done) done++; else out.push(r.item); continue; }
    if (top.done) continue;
    // Korak sa svojim datumom mora da ostane vidljiv, pa je posebna obaveza.
    if (r.item.date && !r.done && r.item.date !== top.item.date) { out.push({ ...r.item, list: r.item.list ?? top.item.list, title: line(`${r.item.title} (${top.item.title})`) }); continue; }
    (top.item.steps ??= []).push({ t: r.item.title, done: r.done });
  }
  return { items: out, done };
}

function fromTodoist(rows: string[][], now: Date): Moved {
  const head = rows[0].map(c => c.trim().toUpperCase()), at = (r: string[], k: string) => r[head.indexOf(k)] ?? '', flat: Parameters<typeof nest>[0] = [], up: string[] = []; let list: string | undefined;
  rows.slice(1).forEach((r, i) => { const type = at(r, 'TYPE').trim().toLowerCase();
    if (type === 'section') list = inbox(at(r, 'CONTENT')); 
    if (type !== 'task') return;
    const level = Math.max(1, +at(r, 'INDENT') || 1), id = `${i}`, title = line(at(r, 'CONTENT').replace(/(^|\s)@([\p{L}\d_-]+)/gu, '$1#$2').replace(/^\* /, '').replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '$1')); up.length = level - 1;
    if (title) flat.push({ id, up: up[level - 2], done: false, item: { title, list, text: long(at(r, 'DESCRIPTION')) || undefined, ...todoistDate(at(r, 'DATE'), now) } }); up[level - 1] = id; });
  return { from: 'Todoist', notes: [], ...nest(flat) };
}
function fromTickTick(rows: string[][]): Moved {
  const top = rows.findIndex(r => r.includes('Title') && r.includes('List Name')), head = rows[top], flat: Parameters<typeof nest>[0] = [], notes: Moved['notes'] = [];
  rows.slice(top + 1).forEach((r, i) => { const at = (k: string) => r[head.indexOf(k)] ?? '', title = line(at('Title')), kind = at('Kind').toUpperCase(), text = long(at('Content')); if (!title && !text) return;
    if (kind === 'NOTE') { notes.push({ title, text }); return; }
    const allDay = /^(true|1|)$/i.test(at('Is All Day')), when = moment(at('Due Date') || at('Start Date'), allDay), parts = text.split(/(?=[▫▪])/), steps = parts.filter(q => /^[▫▪]/.test(q)).map(q => ({ t: line(q.slice(1)), done: q[0] === '▪' })).filter(q => q.t), rest = parts.filter(q => !/^[▫▪]/.test(q)).join('').trim();
    const rule = at('Repeat') && when.date ? rrule(at('Repeat'), when.date) : undefined, tags = at('Tags').split(',').map(q => q.trim()).filter(Boolean).map(q => `#${slug(q)}`).join(' ');
    flat.push({ id: at('taskId') || `r${i}`, up: at('parentId') || undefined, done: ['1', '2', '-1'].includes(at('Status').trim()), item: { title: line(`${title || steps[0]?.t || text} ${tags}`), list: inbox(at('List Name')), ...when, ...(steps.length && { steps }), text: rest || undefined, ...(rule && { rule }), ...(rule === null && { lost: at('Repeat') }) } }); });
  return { from: 'TickTick', notes, ...nest(flat) };
}
function fromTable(rows: string[][], now: Date): Moved | null {
  const head = rows[0].map(c => c.trim().toLowerCase().replace(/[^\p{L} ]/gu, '')), col = (...n: string[]) => head.findIndex(h => n.includes(h)), t = col('title', 'task', 'task name', 'name', 'content', 'subject', 'naziv', 'obaveza', 'titel', 'aufgabe', 'cím', 'feladat'); if (t < 0) return null;
  const d = col('due date', 'due', 'date', 'deadline', 'start date', 'datum', 'rok', 'fällig', 'dátum', 'határidő'), h = col('time', 'due time', 'start time', 'vreme', 'zeit', 'uhrzeit', 'idő'), l = col('list', 'project', 'list name', 'category', 'sectioncolumn', 'lista', 'projekat', 'liste', 'projekt'), n = col('notes', 'note', 'description', 'opis', 'beleška', 'notiz'), s = col('status', 'completed', 'done', 'completed at', 'completion date', 'završeno', 'erledigt'); let done = 0;
  const items = rows.slice(1).flatMap((r): Item[] => { const title = line(r[t]); if (!title) return [];
    if (s >= 0 && /^(completed|complete|done|true|yes|1|x|završeno|erledigt|\d{4}-\d\d-\d\d.*)$/i.test((r[s] ?? '').trim())) { done++; return []; }
    const raw = (r[d] ?? '').trim(), dot = raw.match(/^(\d{1,2})[./]\s?(\d{1,2})[./]\s?(\d{4})\.?$/), when = dot && raw.includes('.') ? { date: key(+dot[3], +dot[2], +dot[1]) } : dot && +dot[1] > 12 ? { date: key(+dot[3], +dot[2], +dot[1]) } : dot && +dot[2] > 12 ? { date: key(+dot[3], +dot[1], +dot[2]) } : dot ? { lost: raw } : todoistDate(raw, now), clock = (r[h] ?? '').match(/^\s*(\d{1,2}):(\d\d)/);
    return [{ title, list: l >= 0 ? inbox(r[l]) : undefined, text: n >= 0 ? long(r[n]) || undefined : undefined, ...when, ...(clock && +clock[1] < 24 && { time: `${pad(+clock[1])}:${clock[2]}` }) }]; });
  return { from: 'CSV', items, notes: [], done };
}
function fromIcs(text: string): Moved {
  const rows = text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/), clean = (s: string) => s.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1'), flat: Parameters<typeof nest>[0] = []; let now: Record<string, [string, string]> | null = null, kind = '', deep = 0, name: string | undefined;
  for (const r of rows) {
    const cut = r.search(/:(?=(?:[^"]*"[^"]*")*[^"]*$)/); if (cut < 0) continue; const [k, ...p] = r.slice(0, cut).split(';'), K = k.toUpperCase(), v = r.slice(cut + 1);
    if (K === 'X-WR-CALNAME') name = inbox(clean(v));
    if (K === 'BEGIN' && /^(VEVENT|VTODO)$/.test(v)) { now = {}; kind = v; deep = 0; continue; }
    if (!now) continue;
    if (K === 'BEGIN') { deep++; continue; }
    if (K === 'END' && v !== kind) { deep = Math.max(0, deep - 1); continue; }
    if (K !== 'END') { if (!deep && !(K === 'RELATED-TO' && /RELTYPE=(?!PARENT)/i.test(p.join(';')))) now[K] = [K === 'EXDATE' && now[K] ? `${now[K][0]},${v}` : v, p.join(';').toUpperCase()]; continue; }
    const q = now, title = line(clean(q.SUMMARY?.[0] ?? '')), stamp = kind === 'VTODO' ? q.DUE ?? q.DTSTART : q.DTSTART, raw = stamp?.[0].match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)\d*(Z)?)?$/); now = null; if (!title || q['RECURRENCE-ID'] || q.STATUS?.[0] === 'CANCELLED' && kind === 'VEVENT') continue;
    const when = raw ? moment(`${raw[1]}-${raw[2]}-${raw[3]}${raw[4] ? `T${raw[4]}:${raw[5]}:00${raw[6] ?? ''}` : ''}`) : {}, rule = q.RRULE && when.date ? rrule(q.RRULE[0], when.date) : undefined;
    flat.push({ id: q.UID?.[0] ?? `i${flat.length}`, up: kind === 'VTODO' ? q['RELATED-TO']?.[0] : undefined, done: kind === 'VTODO' && /^(COMPLETED|CANCELLED)$/.test(q.STATUS?.[0] ?? ''), item: { title, list: name, ...when, text: long(clean(q.DESCRIPTION?.[0] ?? '')) || undefined, ...(kind === 'VEVENT' && { event: true }), ...(rule && { rule: { ...rule, ...(q.EXDATE && { skip: q.EXDATE[0].split(',').flatMap(x => { const e = x.match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)\d*(Z)?)?$/); return e ? moment(`${e[1]}-${e[2]}-${e[3]}${e[4] ? `T${e[4]}:${e[5]}:00${e[6] ?? ''}` : ''}`).date ?? [] : []; }) }) } }), ...(rule === null && { lost: q.RRULE![0] }) } });
  }
  return { from: 'Kalendar', notes: [], ...nest(flat) };
}
function fromJson(j: Any | Any[]): Moved | null {
  const o = (Array.isArray(j) ? {} : j) as Any;
  if (o.kind === 'tasks#taskLists' || arr(o.items).some(l => l.kind === 'tasks#taskList' || l.kind === 'tasks#tasks')) {
    const out = nest(arr(o.items).flatMap(l => arr(l.items).filter(t => !t.deleted && line(t.title)).map(t => ({ id: `${t.id}`, up: typeof t.parent === 'string' ? t.parent : undefined, done: t.status === 'completed', item: { title: line(t.title), list: inbox(l.title), date: moment(String(t.due ?? '').slice(0, 10)).date, text: long(t.notes) || undefined } }))));
    return { from: 'Google Tasks', notes: [], ...out };
  }
  if (Array.isArray(o.cards) && Array.isArray(o.lists)) {
    const lists = new Map(arr(o.lists).map(l => [l.id, l])), checks = arr(o.checklists); let done = 0;
    const items = arr(o.cards).flatMap((c): Item[] => { const l = lists.get(c.idList), title = line(c.name); if (!title) return []; if (c.closed || c.dueComplete || l?.closed || /^(done|gotovo|završeno|erledigt|kész)$/i.test(line(l?.name))) { done++; return []; }
      const steps = checks.filter(k => k.idCard === c.id).flatMap(k => arr(k.checkItems)).map(k => ({ t: line(k.name), done: k.state === 'complete' })).filter(k => k.t); return [{ title, list: inbox(l?.name), ...moment(c.due), text: long(c.desc) || undefined, ...(steps.length && { steps }) }]; });
    return { from: 'Trello', items, notes: [], done };
  }
  if ('textContent' in o || Array.isArray(o.listContent)) { const text = long(o.textContent) || arr(o.listContent).map(l => `[${l.isChecked ? 'x' : ' '}] ${line(l.text)}`).join('\n'); return { from: 'Google Keep', items: [], notes: text || line(o.title) ? [{ title: line(o.title), text }] : [], done: 0 }; }
  return null;
}

/** null: fajl nije nijedan od poznatih. 'zip': prvo treba da se raspakuje. */
export function readMoved(raw: string, now = new Date()): Moved | 'zip' | null {
  if (raw.startsWith('PK')) return 'zip';
  const text = raw.replace(/^\uFEFF/, '').trim(); if (!text) return null;
  if (/^BEGIN:VCALENDAR/i.test(text)) return fromIcs(text);
  if (/^[[{]/.test(text)) { try { return fromJson(JSON.parse(text)); } catch { return null; } }
  const rows = csv(text); if (rows.length < 2) return null;
  const head = rows[0].map(c => c.trim().toUpperCase());
  if (head.includes('TYPE') && head.includes('CONTENT')) return fromTodoist(rows, now);
  if (rows.slice(0, 12).some(r => r.includes('Title') && r.includes('List Name'))) return fromTickTick(rows);
  return fromTable(rows, now);
}

/** Naziv liste kao „#kuća-i-bašta”. */
export const slug = (s: string) => s.replace(/[^\p{L}\d]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 24).replace(/-+$/, '').toLowerCase();
export type Ready = { tasks: Omit<Task, 'id'>[]; notes: string[]; /** Rok je prošao, idu na danas. */ late: number; /** Prošli događaji. */ past: number; /** Već postoje. */ twice: number; /** Datum nije pročitan, piše uz njih u belešci. */ lost: number; /** Preko granice. */ over: number };
/** Obaveze sa datumom idu u obaveze, a one bez datuma u spisak u beleškama, da ne zatrpaju današnji dan. */
export function ready(m: Moved, have: Pick<Task, 'title' | 'date'>[], notes: string[], now: Date, withLists: boolean): Ready {
  const today = dayKey(now), seen = new Set(have.map(t => `${t.date}|${t.title.toLowerCase()}`)), had = new Set(notes.map(n => n.trim())), r: Ready = { tasks: [], notes: [], late: 0, past: 0, twice: 0, lost: 0, over: 0 }, loose = new Map<string, string[]>();
  const put = (t: Omit<Task, 'id'>) => { const k = `${t.date}|${t.title.toLowerCase()}`; if (seen.has(k)) return void r.twice++; if (r.tasks.length >= MOST) return void r.over++; seen.add(k); r.tasks.push(t); };
  for (const i of m.items) {
    const tag = withLists && i.list ? slug(i.list) : '', title = line(tag && /\p{L}/u.test(tag) ? `${i.title.slice(0, MAX_TITLE - tag.length - 2)} #${tag}` : i.title), steps = i.steps?.slice(0, MOST_STEPS).map(s => ({ t: s.t.slice(0, STEP_LEN), ...(s.done && { on: today }) })), rest = { title, time: i.time, done: false, ...(steps?.length && { steps }), ...(i.text && i.text.length <= MOST_INFO && { info: i.text }) };
    if (!i.date) { if (i.lost) r.lost++; const k = i.list ?? ''; loose.set(k, [...(loose.get(k) ?? []), `[ ] ${i.title}${i.lost ? ` (${i.lost})` : ''}`, ...(i.steps ?? []).map(s => `[${s.done ? 'x' : ' '}] ${s.t}`)]); continue; }
    const { rule } = i;
    if (rule?.posle) { put({ ...rest, date: i.date, posle: rule.posle }); continue; }
    if (rule) { const base = { ...rest, date: i.date, every: rule.every, rep: rule.rep, ...(rule.skip?.length && { skip: rule.skip.filter(x => x >= today).slice(0, 60) }) };
      if (!rule.until && !rule.count) { put(base); continue; }
      // Kraj po broju ponavljanja postaje dan na koji padne poslednje.
      let kraj = rule.until; if (rule.count) { const [y, mo, d] = i.date.split('-').map(Number); let hit = 0; for (let n = 0; n < 3660 && hit < rule.count; n++) { const date = dayKey(new Date(y, mo - 1, d + n)); if (kraj && date > kraj) break; if (occurs({ ...base, skip: undefined, id: '' }, date) && ++hit === rule.count) kraj = date; } }
      if (lives({ ...base, kraj, id: '' }, today)) put({ ...base, kraj }); else r.past++; continue; }
    if (i.lost) r.lost++;
    if (i.date < today && i.event) { r.past++; continue; }
    if (i.date < today) r.late++;
    put({ ...rest, date: i.date < today ? today : i.date });
  }
  const note = (title: string, text: string) => { let part = title, first = true; const flush = () => { const t = part.trim(); if (t && t !== title.trim() || (first && !text)) { if (t) had.has(t) ? r.twice++ : (had.add(t), r.notes.push(t)); } first = false; }; for (const l of text.split('\n')) { if (part.length + l.length + 1 > LONGEST) { flush(); part = title; } part += `\n${l.slice(0, LONGEST - title.length - 2)}`; } flush(); };
  for (const [l, rows] of loose) note(l || m.from, rows.join('\n'));
  for (const n of m.notes) note(n.title, n.text);
  for (const i of m.items) if (i.text && i.date && i.text.length > MOST_INFO) note(i.title, i.text);
  return r;
}
