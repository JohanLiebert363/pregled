// Izvoz: podaci iz aplikacije kao tabela, kalendar ili običan tekst, da mogu i u drugu aplikaciju. Čista logika.
import type { Incomes } from './bilans.ts';
import { dayKey, type Task } from './brief.ts';
import { actName, MOODS, type Journal } from './dnevnik.ts';
import { lang, tr } from './i18n.ts';
import { tagsOf } from './liste.ts';
import type { Times } from './projekti.ts';
import type { Bill } from './racuni.ts';
import { minutes, type Work } from './radno.ts';
import { repeating, repeatLabel } from './repeat.ts';
import { type Body, partOf } from './telo.ts';
import { CATS, type Spend } from './troskovi.ts';
import type { Zapis } from './zapisi.ts';

export type Cell = string | number | boolean | undefined;
/** Excel na srpskom, nemačkom i mađarskom očekuje tačku sa zarezom i decimalni zarez. Tekst koji liči na formulu ne sme da se izvrši. */
export function toCsv(head: string[], rows: Cell[][]): string {
  const en = lang() === 'en', sep = en ? ',' : ';';
  const cell = (c: Cell) => { if (c === undefined) return ''; if (typeof c === 'number') return en ? `${c}` : `${c}`.replace('.', ','); if (typeof c === 'boolean') return c ? tr('Da') : tr('Ne'); const q = /^[=+\-@\t\r]/.test(c) ? `'${c}` : c; return /[",;\n\r]/.test(q) ? `"${q.replace(/"/g, '""')}"` : q; };
  return `\uFEFF${[head, ...rows].map(r => r.map(cell).join(sep)).join('\r\n')}\r\n`;
}
const two = (n: number) => String(n).padStart(2, '0'), stamp = (t: number) => { const d = new Date(t); return `${dayKey(d)} ${two(d.getHours())}:${two(d.getMinutes())}`; };
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
/** Red duži od 75 bajtova se po pravilu prelama, a nastavak počinje razmakom. */
export function fold(s: string): string { let out = '', n = 0; for (const c of s) { const p = c.codePointAt(0)!, w = p < 0x80 ? 1 : p < 0x800 ? 2 : p < 0x10000 ? 3 : 4; if (n + w > 73) { out += '\r\n '; n = 1; } out += c; n += w; } return out; }
const DAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const ruleOf = (t: Task): string | null => { const r = ruleBody(t); return r && t.kraj ? `${r};UNTIL=${t.kraj.replace(/-/g, '')}${t.time ? 'T235959' : ''}` : r; };
function ruleBody(t: Task): string | null {
  const { rep, every } = t, n = Math.max(1, rep?.n ?? 1), by = n > 1 ? `;INTERVAL=${n}` : '', d = +t.date.slice(8);
  if (rep?.u === 'd') return `FREQ=DAILY${by}`;
  if (rep?.u === 'm' && rep.nth) return `FREQ=MONTHLY${by};BYDAY=${rep.nth}${DAY[new Date(`${t.date}T12:00:00`).getDay()]}`;
  if (rep?.u === 'm') return `FREQ=MONTHLY${by};BYMONTHDAY=${rep.last || d === 31 ? -1 : d}`;
  return every?.length ? `FREQ=WEEKLY${by};WKST=MO;BYDAY=${[1, 2, 3, 4, 5, 6, 0].filter(x => every.includes(x)).map(x => DAY[x]).join(',')}` : null;
}
/** Otvorene obaveze kao kalendar. Vreme je lokalno, bez zone, pa svuda piše isti sat. */
export function toIcs(tasks: Task[], now: Date): string {
  const at = now.toISOString().replace(/[-:]|\.\d+/g, ''), day = (k: string) => k.replace(/-/g, ''), rows = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pregled//Izvoz//SR', `X-WR-CALNAME:${esc(tr('Obaveze'))}`];
  for (const t of tasks.filter(q => !q.done)) {
    const clock = t.time?.replace(':', ''), rule = ruleOf(t), from = new Date(`${t.date}T${t.time ?? '12:00'}:00`), to = clock ? new Date(from.getTime() + (t.len ?? 30) * 6e4) : new Date(from.getFullYear(), from.getMonth(), from.getDate() + 1, 12), skip = [...(t.skip ?? []), ...(rule ? t.doneOn ?? [] : [])].sort();
    const when = (k: string) => (clock ? `${day(k)}T${clock}00` : day(k)), kind = clock ? '' : ';VALUE=DATE';
    rows.push('BEGIN:VEVENT', `UID:${t.id.replace(/[^\w-]/g, '')}@pregled`, `DTSTAMP:${at}`, `DTSTART${kind}:${when(t.date)}`, `DTEND${kind}:${clock ? `${day(dayKey(to))}T${two(to.getHours())}${two(to.getMinutes())}00` : day(dayKey(to))}`, `SUMMARY:${esc(t.title)}`, ...(t.place ? [`LOCATION:${esc(t.place)}`] : []), ...(t.info || t.steps?.length ? [`DESCRIPTION:${esc([t.info, ...(t.steps ?? []).map(q => `- ${q.t}`)].filter(Boolean).join('\n'))}`] : []), ...(rule ? [`RRULE:${rule}`, ...(skip.length ? [`EXDATE${kind}:${skip.map(when).join(',')}`] : [])] : []), ...(t.remind ?? []).slice(0, 4).flatMap(m => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(t.title)}`, `TRIGGER:-PT${m}M`, 'END:VALARM']), 'END:VEVENT');
  }
  return `${[...rows, 'END:VCALENDAR'].map(fold).join('\r\n')}\r\n`;
}
export type Out = { key: string; title: string; n: number; file: string; make: () => string };
export type All = { tasks: Task[]; spends: Spend[]; bills: Bill[]; habits: { title: string; days: string[] }[]; notes: Zapis[]; journal: Journal; work: Work; times: Times; body: Body; incomes?: Incomes };
/** Sve što može da se izveze, samo ono u čemu nečega ima. */
export function outs(v: All, now: Date): Out[] {
  const day = dayKey(now), name = (q: string, ext: string) => `pregled-${q}-${day}.${ext}`, open = v.tasks.filter(t => !t.done).length, ended = v.times.spans.filter(s => s.to !== undefined), shifts = v.work.list.filter(t => t.to !== undefined), diary = Object.entries(v.journal).sort(([a], [b]) => a.localeCompare(b));
  const date = tr('Datum'), title = tr('Naziv');
  return ([
    { key: 'obaveze', title: tr('Obaveze#izvoz'), n: v.tasks.length, file: name('obaveze', 'csv'), make: () => toCsv([title, date, tr('Vreme#sat'), tr('Gotovo'), tr('Liste'), tr('Ponavljanje'), tr('Mesto'), tr('Koraci#obaveza'), tr('Detalji'), tr('Krajnji rok')], [...v.tasks].sort((a, b) => a.date.localeCompare(b.date)).map(t => [t.title, t.date, t.time, t.done, tagsOf(t.title).join(' '), repeating(t) ? repeatLabel(t) : undefined, t.place, t.steps?.map(q => q.t).join('\n'), t.info, t.rok])) },
    { key: 'kalendar', title: tr('Obaveze za kalendar'), n: open, file: name('kalendar', 'ics'), make: () => toIcs(v.tasks, now) },
    { key: 'prihodi', title: tr('Prihodi'), n: v.incomes?.list.length ?? 0, file: name('prihodi', 'csv'), make: () => toCsv([date, title, tr('Iznos'), tr('Valuta'), tr('Svakog meseca')], [...(v.incomes?.list ?? [])].sort((a, b) => a.date.localeCompare(b.date)).map(q => [q.date, q.title, q.amount, q.cur, q.every ? (q.until ? tr`do ${q.until}` : tr('Da')) : ''])) },
    { key: 'troskovi', title: tr('Troškovi'), n: v.spends.length, file: name('troskovi', 'csv'), make: () => toCsv([date, title, tr('Iznos'), tr('Valuta'), tr('Grupa')], [...v.spends].sort((a, b) => a.date.localeCompare(b.date)).map(q => [q.date, q.title, q.amount, q.cur, tr(CATS.find(c => c[0] === q.cat)?.[1] ?? 'Ostalo')])) },
    { key: 'racuni', title: tr('Računi'), n: v.bills.length, file: name('racuni', 'csv'), make: () => toCsv([title, tr('Iznos'), tr('Valuta'), tr('Sledeći rok')], v.bills.map(b => [b.title, b.amount, b.cur, b.due])) },
    { key: 'navike', title: tr('Navike'), n: v.habits.length, file: name('navike', 'csv'), make: () => toCsv([date, title], v.habits.flatMap(h => h.days.map(d => [d, h.title])).sort((a, b) => a[0].localeCompare(b[0]))) },
    { key: 'beleske', title: tr('Beleške'), n: v.notes.length, file: name('beleske', 'txt'), make: () => v.notes.map(z => z.text.trim()).join('\n\n----------\n\n') },
    { key: 'dnevnik', title: tr('Dnevnik'), n: diary.length, file: name('dnevnik', 'csv'), make: () => toCsv([date, tr('Raspoloženje'), tr('Tekst'), tr('Šta je bilo tog dana')], diary.map(([d, e]) => [d, tr(MOODS[e.m - 1][2]), e.t, (e.a ?? []).map(actName).join(', ')])) },
    { key: 'radno', title: tr('Radno vreme'), n: shifts.length, file: name('radno-vreme', 'csv'), make: () => toCsv([tr('Od'), tr('Do'), tr('Pauza, minuti'), tr('Sati')], shifts.map(t => [stamp(t.from), stamp(t.to!), t.pause, Math.round((minutes(t, 0) / 60) * 100) / 100])) },
    { key: 'projekti', title: tr('Gde ide vreme'), n: ended.length, file: name('vreme', 'csv'), make: () => toCsv([title, tr('Od'), tr('Do'), tr('Sati')], ended.map(s => [v.times.list.find(p => p.id === s.p)?.name, stamp(s.from), stamp(s.to!), Math.round(((s.to! - s.from) / 36e5) * 100) / 100])) },
    { key: 'telo', title: tr('Težina i obimi'), n: v.body.list.length, file: name('telo', 'csv'), make: () => toCsv([date, title, tr('Vrednost'), tr('Jedinica')], v.body.list.map(r => [r.d, tr(partOf(r.k)[1]), r.v, partOf(r.k)[2]])) },
  ] as Out[]).filter(o => o.n > 0);
}
