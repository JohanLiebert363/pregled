import { Platform } from 'react-native';
import { addDays, agenda, agendaLine, atTime, CalEvent, dayKey, greeting, targetDate, Task, Weather, weatherLine } from './brief';
import { dateOf, type Special } from './dates';
import type { Settings } from './store';
import type { Slot } from './theme';
import { tr } from './i18n';

const lib = () => require('expo-notifications') as typeof import('expo-notifications');

export async function askNotify(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const N = lib();
  await N.setNotificationChannelAsync('pregled', { name: tr('Pregledi i podsetnici'), importance: N.AndroidImportance.HIGH });
  return (await N.requestPermissionsAsync()).granted;
}

export type Planned = { at: number; title: string; body: string };
/** Pregledi za narednih 7 dana i podsetnici za obaveze sa vremenom. */
export function plan(s: Settings, w: Weather | null, events: CalEvent[], tasks: Task[], now: Date, dates: Special[] = []): Planned[] {
  const out: Planned[] = [];
  for (let i = 0; i < 7; i++) for (const slot of ['jutro', 'dan', 'vece'] as Slot[]) {
    if (!s.on[slot]) continue;
    const at = atTime(dayKey(addDays(now, i)), s.times[slot]);
    if (at <= now.getTime()) continue;
    const target = targetDate(slot, new Date(at)), key = dayKey(target), day = w?.days.find(d => d.key === key);
    const parts = [];
    if (day) parts.push(weatherLine(day, slot === 'vece' ? 0 : at, slot === 'vece'));
    parts.push(agendaLine(agenda(events, tasks, key, slot !== 'vece'), slot, at));
    out.push({ at, title: tr(greeting[slot]), body: parts.join(' ') || tr('Tvoj pregled je spreman.') });
  }
  for (const t of tasks) if (!t.done && t.time) {
    const at = atTime(t.date, t.time);
    if (at > now.getTime()) out.push({ at, title: t.title, body: tr`Zakazano za ${t.time}.` });
  }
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
  if (Platform.OS === 'web') return queue;
  queue = queue.then(async () => {
    const N = lib();
    await N.cancelAllScheduledNotificationsAsync();
    for (const p of items) await N.scheduleNotificationAsync({
      content: { title: p.title, body: p.body },
      trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: new Date(p.at), channelId: 'pregled' },
    });
  }).catch(e => console.warn('Obaveštenja nisu zakazana', e));
  return queue;
}
