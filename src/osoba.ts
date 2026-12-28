// Šta Etcode zna o danu: vreme, kalendar i obaveze za danas i sutra. AI to dobija samo ako je uključeno u Etcode-u, pod "About you".
import { addDays, agenda, type CalEvent, dayKey, type Task, type Weather, weatherLine } from './brief.ts';

export type Person = { name: string; day: string; next: string };

export function person(name: string, place: string, w: Weather | null, events: CalEvent[] | null, tasks: Task[], now: Date, extra: CalEvent[] = []): Person {
  const lines = [`Place: ${place}.`]; let next = '';
  for (const [label, d] of [['Today', now], ['Tomorrow', addDays(now, 1)]] as const) {
    const key = dayKey(d), today = label === 'Today', day = w?.days.find(x => x.key === key);
    if (day) lines.push(`${label}, weather: ${Math.round(day.min)} to ${Math.round(day.max)} °C. ${weatherLine(day, 0, !today)}`);
    const rows = agenda([...(events ?? []), ...extra], tasks, key, today).filter(r => !r.task?.done);
    if (today) next = rows.find(r => r.time && r.at > now.getTime())?.title ?? '';
    lines.push(`${label}, plans: ${rows.length ? rows.slice(0, 12).map(r => `${r.time ? `${r.time} ` : ''}${r.title}`).join('; ') : 'none'}.`);
  }
  if (!events) lines.push('The calendar is not connected, so these plans are only the to-dos.');
  return { name: name.trim(), day: lines.join('\n'), next };
}
