import AsyncStorage from '@react-native-async-storage/async-storage';
import * as BackgroundTask from 'expo-background-task';
import { isRunningInExpoGo } from 'expo';
import * as TaskManager from 'expo-task-manager';
import { type CalEvent, sameDay, type Task, type Weather } from './brief';
import { fetchEvents, fetchWeather } from './data';
import { dateEvents, type Special } from './dates';
import { barEntries } from './bar';
import { plan, reschedule } from './notify';
import { refreshTools } from './alatiWidgetStore';
import { home, streakFor } from './outside';
import { dismissNotificationAsync, type NotificationResponse, type NotificationTaskPayload, registerTaskAsync } from 'expo-notifications';
import { Platform } from 'react-native';
import { pressOf } from './dugmad';
import { press } from './dugmadStore';
import { type History, record } from './istorija';
import { award, EMPTY, POENI, type Score } from './poeni';
import { type Habit, habitsWidget } from './navike';
import { type Bill, billEvents } from './racuni';
import { NO_TRIPS, PUTOVANJA, tripEvents, type Trips } from './putovanja';
import { type Leave, leaveEvents, NO_LEAVE, ODMOR } from './odmor';
import { CASOVI, NO_SCHOOL, NO_SHIFTS, type School, type Shifts, SMENE, workEvents } from './smene';
import { expand } from './repeat';
import { accentOf, widgetLook } from './look';
import { setLang } from './i18n';
import { change, DEFAULTS, loadStored, Settings } from './store';
import { getAccount, refresh } from './account';
import { checkMail, getInbox, openInbox } from './posta';
import { mailFacts } from './rezime';
import { dayWidgetPlaced, makeSummary, showMail, updateDayWidget } from './rezimeWidget';
import { setMailFacts } from './ai';
import { person } from './osoba';
import { load as loadAI, setPerson } from './etcode/state/store';
import { drain } from './poruke';
import { updateBar } from './telefon';
import { updateWidgets } from './widget';
import { loadDues } from './rokoviStore';
import { widgetEntries } from './widgetData';
import { weatherWidget } from './widgetWeather';

const TASK = 'pregled-osvezi', EVERY = 'pozadina', LAST = 'pozadina.vreme';
/** Widgeti, traka i zakazana obaveštenja iz onoga što je na telefonu. Bez `net` ne čita ni prognozu ni kalendar. */
async function draw(net: boolean, mail?: Promise<unknown>, more?: (s: Settings, w: Weather | null, ev: CalEvent[], tasks: Task[], now: Date) => Promise<void>): Promise<boolean> {
  const s = await loadStored<Settings>('settings', DEFAULTS), tasks = expand(await loadStored<Task[]>('tasks', []), new Date());
  const id = `${s.place.lat},${s.place.lon}`;
  setLang(s.lang);
  let w: Weather | null = null, ok = true;
  // Prognoza pokriva sedam dana sat po sat, pa se traži jednom dnevno ili za novo mesto. Widgeti se crtaju svakog sata.
  const c = await loadStored<{ id: string; at: number; v: Weather } | null>('weather', null), old = c?.id === id ? c : null;
  if (old && sameDay(old.at)) w = old.v;
  else if (!net) w = old?.v ?? null;
  else try { w = await fetchWeather(s.place); await AsyncStorage.setItem('weather', JSON.stringify({ id, at: Date.now(), v: w })); } catch { ok = false; w = old?.v ?? null; }
  let ev: CalEvent[];
  try { if (!net) throw new Error('bez čitanja'); ev = (await fetchEvents(false)) ?? []; } catch { ev = await loadStored<CalEvent[]>('events', []); }
  const now = new Date(), dates = await loadStored<Special[]>('datumi', []);
  const bills = await loadStored<Bill[]>('racuni', []);
  ev = [...ev, ...dateEvents(dates, now), ...billEvents(bills, now), ...workEvents(await loadStored<Shifts>(SMENE, NO_SHIFTS), await loadStored<School>(CASOVI, NO_SCHOOL), now), ...tripEvents(await loadStored<Trips>(PUTOVANJA, NO_TRIPS), now), ...leaveEvents(await loadStored<Leave>(ODMOR, NO_LEAVE), now)];
  const entries = widgetEntries(s, w, ev, tasks, now);
  updateBar(s.bar ? barEntries(entries, accentOf(s.look.accent).fill) : null);
  const look = widgetLook(s);
  updateWidgets({ entries, look }, weatherWidget(w, s.place.name, now, look), habitsWidget(await loadStored<Habit[]>('navike', []), look)); await refreshTools(look).catch(() => {});
  await reschedule(s.notify ? plan(s, w, ev, tasks, now, dates, bills, await streakFor(tasks, now), await loadDues()) : []);
  await mail; await more?.(s, w, ev, tasks, now);
  await updateDayWidget({ s, w, entries });
  return ok;
}
// Mora biti van komponenti: sistem ovo pokreće i kada aplikacija nije otvorena.
TaskManager.defineTask(TASK, async () => {
  try {
    // Sa povezanom poštom posao se budi na 15 minuta. Ostalo se i tada osvežava jednom na sat, da ne troši bateriju.
    setLang((await loadStored<Settings>('settings', DEFAULTS)).lang);
    const box = (await AsyncStorage.getItem(EVERY)) === '15', paid = () => { const { uid, plan } = getAccount(); return plan !== 'free' ? uid : ''; };
    const mail = !box && !dayWidgetPlaced() ? undefined : refresh().then(async () => { if (!paid()) return; await openInbox(paid()); if (box) await checkMail(); const { items } = getInbox(); setMailFacts(mailFacts(items)); showMail(items); }).catch(e => console.warn('Pošta u pozadini', e instanceof Error ? e.message : e));
    if (Date.now() - Number((await AsyncStorage.getItem(LAST)) ?? 0) < 50 * 60e3) { await mail; return BackgroundTask.BackgroundTaskResult.Success; }
    await AsyncStorage.setItem(LAST, `${Date.now()}`);
    await drain().catch(e => console.warn('Poruke', e instanceof Error ? e.message : e));
    const ok = await draw(true, mail, async (s, w, ev, tasks, now) => { if (paid()) await loadAI().then(() => { setPerson(person(s.name, s.place.name, w, ev, tasks, now)); return makeSummary(s); }).catch(e => console.warn('Rezime', e instanceof Error ? e.message : e)); });
    return ok ? BackgroundTask.BackgroundTaskResult.Success : BackgroundTask.BackgroundTaskResult.Failed;
  } catch { return BackgroundTask.BackgroundTaskResult.Failed; }
});

/** `often`: povezana je pošta, pa se proverava na 15 minuta. */
export async function startBackground(often = false) {
  if (isRunningInExpoGo()) return; // Expo Go nema posao u pozadini
  const every = often ? 15 : 60;
  try {
    // Već prijavljen posao ne preuzima nov razmak, pa se prvo odjavi.
    if (await TaskManager.isTaskRegisteredAsync(TASK) && (await AsyncStorage.getItem(EVERY)) !== `${every}`) await BackgroundTask.unregisterTaskAsync(TASK);
    await BackgroundTask.registerTaskAsync(TASK, { minimumInterval: every }); await AsyncStorage.setItem(EVERY, `${every}`);
  } catch (e) { console.warn('Osvežavanje u pozadini nije uključeno', e); }
}

const BUTTON = 'pregled-dugme';
// Dugme na podsetniku dok aplikacija nije otvorena, samo na Androidu. Kad glavni ekran postoji, on sam osveži sve ostalo.
TaskManager.defineTask<NotificationTaskPayload>(BUTTON, async ({ data }) => {
  const p = data && 'actionIdentifier' in data ? pressOf(data) : null; if (!p) return;
  try {
    await dismissNotificationAsync((data as NotificationResponse).notification.request.identifier).catch(() => {});
    if (!(await press(p)) || home.on) return;
    const now = new Date(), tasks = expand(await loadStored<Task[]>('tasks', []), now), past = await loadStored<History>('istorija', {});
    await change<Score>(POENI, EMPTY, v => award(v, tasks, past, now)); await change<History>('istorija', {}, h => record(h, tasks, now)); // poeni pre istorije, kao u aplikaciji
    await draw(false);
  } catch (e) { console.warn('Dugme na podsetniku', e instanceof Error ? e.message : e); }
});
if (Platform.OS === 'android' && !isRunningInExpoGo()) registerTaskAsync(BUTTON).catch(e => console.warn('Dugmad na podsetnicima', e));
