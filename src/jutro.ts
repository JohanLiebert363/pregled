// Jutarnji pregled za slušanje: vreme, dan, računi i tri vesti, u nekoliko kratkih rečenica.
import { advice, agenda, type CalEvent, type Day, dayKey, greeting, slotFor, type Task, weatherLine } from './brief.ts';
import { tr } from './i18n.ts';

export function spoken(d: { name: string; now: Date; day?: Day; events: CalEvent[]; tasks: Task[]; news: string[] }): string {
  const t = d.now.getTime(), rows = agenda(d.events, d.tasks, dayKey(d.now), true).filter(r => !r.task?.done), timed = rows.filter(r => r.time && r.at > t), rest = rows.filter(r => !r.time), dot = (s: string) => (/[.!?…]$/.test(s) ? s : `${s}.`);
  return [
    `${tr(greeting[slotFor(d.now)])}${d.name.trim() ? `, ${d.name.trim()}` : ''}.`,
    d.day ? `${weatherLine(d.day, t)} ${advice(d.day, t)}`.trim() : '',
    timed.length ? tr`Danas te čeka: ${timed.slice(0, 4).map(r => tr`${r.title} u ${r.time}`).join(', ')}.` : tr('Nemaš zakazanih obaveza.'),
    rest.length ? tr`Bez vremena: ${rest.slice(0, 4).map(r => r.title).join(', ')}.` : '',
    d.news.length ? tr`Vesti: ${d.news.slice(0, 3).map(dot).join(' ')}` : '',
  ].filter(Boolean).join(' ');
}
