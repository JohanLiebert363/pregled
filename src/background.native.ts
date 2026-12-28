import AsyncStorage from '@react-native-async-storage/async-storage';
import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';
import type { CalEvent, Task, Weather } from './brief';
import { fetchEvents, fetchWeather } from './data';
import { dateEvents, type Special } from './dates';
import { barEntries } from './bar';
import { plan, reschedule } from './notify';
import { expand } from './repeat';
import { accentOf, widgetLook } from './look';
import { setLang } from './i18n';
import { DEFAULTS, loadStored, Settings } from './store';
import { updateBar } from './telefon';
import { updateWidgets } from './widget';
import { widgetEntries } from './widgetData';
import { weatherWidget } from './widgetWeather';

const TASK = 'pregled-osvezi';
// Mora biti van komponenti: sistem ovo pokreće i kada aplikacija nije otvorena.
TaskManager.defineTask(TASK, async () => {
  try {
    const s = await loadStored<Settings>('settings', DEFAULTS), tasks = expand(await loadStored<Task[]>('tasks', []), new Date());
    const id = `${s.place.lat},${s.place.lon}`;
    setLang(s.lang);
    let w: Weather | null = null, ok = true;
    try { w = await fetchWeather(s.place); await AsyncStorage.setItem('weather', JSON.stringify({ id, at: Date.now(), v: w })); }
    catch { ok = false; const c = await loadStored<{ id: string; v: Weather } | null>('weather', null); if (c?.id === id) w = c.v; }
    let ev: CalEvent[];
    try { ev = (await fetchEvents(false)) ?? []; } catch { ev = await loadStored<CalEvent[]>('events', []); }
    const now = new Date(), dates = await loadStored<Special[]>('datumi', []);
    ev = [...ev, ...dateEvents(dates, now)];
    const entries = widgetEntries(s, w, ev, tasks, now);
    updateBar(s.bar ? barEntries(entries, accentOf(s.look.accent).fill) : null);
    const look = widgetLook(s);
    updateWidgets({ entries, look }, weatherWidget(w, s.place.name, now, look));
    await reschedule(s.notify ? plan(s, w, ev, tasks, now, dates) : []);
    return ok ? BackgroundTask.BackgroundTaskResult.Success : BackgroundTask.BackgroundTaskResult.Failed;
  } catch { return BackgroundTask.BackgroundTaskResult.Failed; }
});

export async function startBackground() {
  try { await BackgroundTask.registerTaskAsync(TASK, { minimumInterval: 60 }); } catch (e) { console.warn('Osvežavanje u pozadini nije uključeno', e); }
}
