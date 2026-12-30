// Šta piše na widgetu u narednih 48 sati. Widget sam bira stavku po satu, pa se menja i bez otvaranja aplikacije.
import { addDays, advice, agenda, agendaLine, atTime, type CalEvent, type Day, dayKey, greeting, hourAt, iconKey, isNight, longDate, photoKey, type Row, slotFor, targetDate, type Task, type Weather, weatherLine, word } from './brief.ts';
import { lookPhoto, sunDown, widgetLook, type WidgetLook } from './look.ts';
import { low, tr } from './i18n.ts';
import type { Settings } from './store';
import type { Slot } from './theme';

export type WidgetEntry = { min: number; slot: Slot; /** 1 kad je noć. */ n?: number; /** Sličica vremena. */ i?: string; hello: string; /** Dan o kom je reč, i koliko je danas završeno. */ date?: string; sum?: string; lead: string; p?: string; t?: number; w?: string; rows: { id: string; time: string; title: string }[]; /** Kratak savet, dok AI nije napisao rezime. */ tip?: string };
export type WidgetProps = { entries: WidgetEntry[]; look?: WidgetLook };

export function widgetEntries(s: Settings, w: Weather | null, events: CalEvent[], tasks: Task[], now: Date): WidgetEntry[] {
  const start = now.getTime(), end = start + 48 * 3600e3, hour = new Date(start); hour.setMinutes(0, 0, 0);
  const look = s.look && s.widget ? widgetLook(s) : undefined;
  const times = new Set([start]);
  for (let t = hour.getTime() + 3600e3; t < end; t += 3600e3) times.add(t);
  for (const t of [...events.filter(e => !e.allDay).map(e => e.start), ...tasks.flatMap(t => (t.time ? [atTime(t.date, t.time)] : []))]) if (t > start && t < end) times.add(t);
  /** Šta još vredi znati, bez AI-ja: šta poneti, šta nema vreme i šta je prvo sutradan. */
  const tip = (day: Day | undefined, all: Row[], from: number, today: boolean, d: Date): string => {
    const loose = all.filter(r => !r.task?.done && !r.time && !r.allDay).map(r => r.title), next = addDays(d, 1), first = today ? agenda(events, tasks, dayKey(next), false).find(r => r.time && !r.task?.done) : undefined;
    const said = [day ? advice(day, from) : '', loose.length ? tr`Bez vremena: ${loose.slice(0, 2).join(', ')}${loose.length > 2 ? ` +${loose.length - 2}` : ''}.` : '', first ? tr`Sutra prvo: ${first.title} u ${first.time}.` : ''].filter(Boolean);
    return said.join(' ') || (today ? tr('Ništa hitno ne čeka. Uživaj u danu.') : tr('Ništa hitno ne čeka. Odmori se.'));
  };
  const out: WidgetEntry[] = []; let prev = '';
  for (const t of [...times].sort((a, b) => a - b)) {
    const d = new Date(t), slot = slotFor(d), target = targetDate(slot, d), key = dayKey(target), today = key === dayKey(d);
    const day = w?.days.find(x => x.key === key), all = agenda(events, tasks, key, today);
    const name = s.name.trim(), nowDay = w?.days.find(x => x.key === dayKey(d)), h = nowDay?.hours.length ? hourAt(nowDay, t) : undefined;
    const hi = `${tr(greeting[slot])}${name ? `, ${name}` : ''}`;
    const mine = tasks.filter(x => x.date === dayKey(d)), done = mine.filter(x => x.done).length;
    const e = {
      date: today ? longDate(d) : `${tr('Sutra')}, ${low(longDate(target))}`, ...(mine.length ? { sum: tr`Danas završeno ${done} od ${mine.length}` } : {}),
      slot, n: sunDown(t, nowDay) ? 1 : 0, hello: today ? hi : tr`${hi}, evo šta te čeka sutra`,
      lead: [day ? weatherLine(day, today ? t : 0, !today) : '', agendaLine(all, slot, t)].filter(Boolean).join(' '),
      ...(h && nowDay ? { p: `w_${lookPhoto(look, photoKey(h.code, nowDay, t))}`, i: `i_${iconKey(h.code, isNight(nowDay, t))}`, t: Math.round(h.temp), w: word(h.code) } : {}),
      rows: all.filter(r => !r.task?.done && (!r.time || r.at > t)).slice(0, 8).map(r => ({ id: r.id, time: r.time ?? '', title: r.title })),
      tip: tip(day, all, today ? t : 0, today, d),
    };
    const sig = JSON.stringify(e);
    if (sig !== prev) out.push({ min: Math.floor(t / 60e3), ...e });
    prev = sig;
  }
  out.push({ min: Math.floor(end / 60e3), slot: slotFor(new Date(end)), hello: tr('Pregled'), lead: tr('Podaci su stari. Dodirni da osvežiš.'), rows: [] });
  return out;
}
