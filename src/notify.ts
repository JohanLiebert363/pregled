import { addDays, agenda, agendaLine, atTime, type CalEvent, dayKey, greeting, targetDate, type Task, type Weather, weatherLine } from './brief.ts';
import { dateOf, type Special } from './dates.ts';
import type { Settings } from './store.ts';
import { mapsUrl } from './put.ts';
import { type Bill, money } from './racuni.ts';
import { warnings } from './sadrzaj.ts';
import type { Slot } from './theme';
import { tr } from './i18n.ts';


const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const web = () => (require('react-native') as typeof import('react-native')).Platform.OS === 'web';
const lib = () => require('expo-notifications') as typeof import('expo-notifications');

export async function askNotify(): Promise<boolean> {
  if (web()) return false;
  const N = lib();
  await N.setNotificationChannelAsync('pregled', { name: tr('Pregledi i podsetnici'), importance: N.AndroidImportance.HIGH });
  return (await N.requestPermissionsAsync()).granted;
}

export type Planned = { at: number; title: string; body: string; /** Šta otvara dodir. */ url?: string };
/** Pet minuta da se obuješ i zaključaš. */
const READY = 5;
const before = (min: number) => (min >= 1440 ? tr('sutra') : min >= 60 ? tr`za ${min / 60} h` : tr`za ${min} min`);
/** Pregledi za narednih 7 dana i podsetnici za obaveze sa vremenom. */
export function plan(s: Settings, w: Weather | null, events: CalEvent[], tasks: Task[], now: Date, dates: Special[] = [], bills: Bill[] = []): Planned[] {
  const out: Planned[] = [];
  for (let i = 0; i < 7; i++) for (const slot of ['jutro', 'dan', 'vece'] as Slot[]) {
    if (!s.on[slot]) continue;
    const at = atTime(dayKey(addDays(now, i)), s.times[slot]);
    if (at <= now.getTime()) continue;
    const target = targetDate(slot, new Date(at)), key = dayKey(target), day = w?.days.find(d => d.key === key);
    const parts = [];
    if (day) parts.push(weatherLine(day, slot === 'vece' ? 0 : at, slot === 'vece'));
    parts.push(agendaLine(agenda(events, tasks, key, slot !== 'vece'), slot, at));
    out.push({ at, title: tr(greeting[slot]), body: parts.join(' ') || tr('Tvoj pregled je spreman.'), ...(slot === 'jutro' && s.jutroGlas ? { url: 'pregled://jutro' } : {}) });
  }
  for (const t of tasks) if (!t.done && t.time) {
    const at = atTime(t.date, t.time);
    if (at <= now.getTime()) continue;
    out.push({ at, title: t.title, body: tr`Zakazano za ${t.time}.` });
    for (const min of new Set(t.remind)) if (min > 0 && at - min * 60e3 > now.getTime()) out.push({ at: at - min * 60e3, title: t.title, body: [tr`${cap(before(min))}, u ${t.time}.`, t.place].filter(Boolean).join(' ') });
    const go = t.go ? at - (t.go + READY) * 60e3 : 0;
    if (t.place && go > now.getTime()) out.push({ at: go, title: tr('Vreme je da kreneš'), body: tr`${t.title} u ${t.time}. Put traje oko ${t.go} min.`, url: mapsUrl(t.place, t.mode ?? 'kola') });
  }
  for (const b of bills) for (const [key, title] of [[dayKey(addDays(new Date(atTime(b.due, '10:00')), -1)), tr`Sutra je rok: ${b.title}`], [b.due, tr`Danas je rok: ${b.title}`]]) {
    const at = atTime(key, '10:00'); if (at > now.getTime() && at - now.getTime() < 40 * 864e5) out.push({ at, title, body: b.amount ? money(b.amount, b.cur) : tr('Proveri iznos.'), url: 'pregled://racuni' });
  }
  if (s.cards.upozorenje) for (const v of warnings(w, now)) { const at = v.from - 2 * 3600e3; if (at > now.getTime()) out.push({ at, title: v.title, body: v.text, url: 'pregled://vreme' }); }
  for (const d of dates) {
    const key = dateOf(d, now), day = new Date(atTime(key, '09:00')), eve = atTime(dayKey(addDays(day, -1)), '18:00');
    if (day.getTime() - now.getTime() > 40 * 864e5) continue;
    if (eve > now.getTime()) out.push({ at: eve, title: tr`Sutra: ${d.title}`, body: tr('Još imaš vremena da se spremiš.') });
    if (day.getTime() > now.getTime()) out.push({ at: day.getTime(), title: tr`Danas: ${d.title}`, body: d.yearly ? tr('Ne zaboravi da se javiš.') : tr('Stigao je dan koji čekaš.') });
  }
  return out;
}

let queue = Promise.resolve();
export function reschedule(items: Planned[]): Promise<void> {
  if (web()) return queue;
  queue = queue.then(async () => {
    const N = lib();
    await N.cancelAllScheduledNotificationsAsync();
    for (const p of items) await N.scheduleNotificationAsync({
      content: { title: p.title, body: p.body, ...(p.url && { data: { url: p.url } }) },
      trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: new Date(p.at), channelId: 'pregled' },
    });
  }).catch(e => console.warn('Obaveštenja nisu zakazana', e));
  return queue;
}
