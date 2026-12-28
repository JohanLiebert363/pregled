import { Urbanist_500Medium } from '@expo-google-fonts/urbanist/500Medium';
import { Urbanist_700Bold } from '@expo-google-fonts/urbanist/700Bold';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { ComponentRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, BackHandler, KeyboardAvoidingView, Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, ToastAndroid, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { aboutUser, mayShareDay } from './src/AiCard';
import { AlarmSheet } from './src/AlarmSheet';
import { type Action, clock, understand } from './src/assistant';
import { addDays, agenda, agendaLine, CalEvent, dayKey, dayName, feed, parseTask, Row, slotFor, targetDate, Task, Weather, weatherLine } from './src/brief';
import { barEntries } from './src/bar';
import { startBackground } from './src/background';
import { calendarSupported, fetchEvents, fetchNews, fetchWeather, myPlace, News } from './src/data';
import { DEMO, demoEvents, demoNews, demoTasks, demoWeather } from './src/demo';
import { Etcode } from './src/etcode/Etcode';
import { router, usePath } from './src/etcode/router';
import { useKeyboard } from './src/etcode/screens/chat';
import { askOnce, describe, getState, load as loadAI, setPerson } from './src/etcode/state/store';
import { Icon } from './src/icons';
import { person } from './src/osoba';
import { askNotify, plan, reschedule } from './src/notify';
import { askModel, openCalculator, setAlarm, showAlarms } from './src/phone';
import { Agenda } from './src/screens/Agenda';
import { Assistant, type Line } from './src/screens/Assistant';
import { Brief } from './src/screens/Brief';
import { NewsScreen } from './src/screens/News';
import { WeatherScreen } from './src/screens/Weather';
import { Welcome } from './src/screens/Welcome';
import { baseId, everyLabel, expand, tidy, toggleTask } from './src/repeat';
import { SettingsSheet } from './src/SettingsSheet';
import { DEFAULTS, Settings, useStored } from './src/store';
import { updateBar } from './src/telefon';
import { TaskSheet } from './src/TaskSheet';
import { updateWidgets } from './src/widget';
import { widgetEntries } from './src/widgetData';
import { weatherWidget } from './src/widgetWeather';
import { C, F, Slot } from './src/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});
const TABS = [['pregled', 'Pregled'], ['vreme', 'Vreme'], ['etcode', 'Etcode'], ['obaveze', 'Obaveze'], ['vesti', 'Vesti']] as const;
type Tab = (typeof TABS)[number][0] | 'asistent'; // glasovne komande se otvaraju mikrofonom na pregledu
type Cached<T> = { id: string; at: number; v: T } | null;

export default function App() {
  const [ok, err] = useFonts({ Urbanist_500Medium, Urbanist_700Bold });
  if (!ok && !err) return null;
  return <SafeAreaProvider style={{ backgroundColor: C.ground }}><StatusBar style="light" /><Home /></SafeAreaProvider>;
}

function Home() {
  const inset = useSafeAreaInsets();
  const [settings, setSettings, r1] = useStored<Settings>('settings', DEFAULTS);
  const [stored, setTasks, r2] = useStored<Task[]>('tasks', DEMO ? demoTasks() : []);
  const [wx, setWx, r3] = useStored<Cached<Weather>>('weather', null);
  const [nw, setNw, r4] = useStored<Cached<News[]>>('news', null);
  const [alarmAt, setAlarmAt, r5] = useStored<number | null>('alarm', null);
  const [lines, setLines, r6] = useStored<Line[]>('razgovor', []);
  const ready = r1 && r2 && r3 && r4 && r5 && r6;
  const [alarmOpen, setAlarmOpen] = useState(false);
  const [events, setEvents] = useState<CalEvent[] | null>(DEMO ? demoEvents() : null);
  const [now, setNow] = useState(() => new Date());
  const [picked, setPicked] = useState<Slot | null>(null);
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState({ weather: false, news: false });
  const [open, setOpen] = useState(false), [tab, setTab] = useState<Tab>('pregled');
  const [editing, setEditing] = useState<Task | null>(null);
  const today = dayKey(now), tasks = useMemo(() => expand(stored, new Date()), [stored, today]);
  const path = usePath(), typing = useKeyboard();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const go = useCallback((t: Tab) => { setTab(t); scroll.current?.scrollTo({ y: 0, animated: false }); }, []);

  const placeId = `${settings.place.lat},${settings.place.lon}`;
  const weather = DEMO ? demoWeather() : wx?.id === placeId ? wx.v : null;
  const news = DEMO ? demoNews() : nw?.id === settings.source ? nw.v : null;
  const run = useRef(0), last = useRef(0), tries = useRef(0);

  const load = useCallback(async () => {
    if (DEMO) return;
    const id = ++run.current; last.current = Date.now(); setBusy(true); setNow(new Date());
    const [w, n, e] = await Promise.allSettled([fetchWeather(settings.place), fetchNews(settings.source), fetchEvents(false)]);
    if (id !== run.current) return;
    if (w.status === 'fulfilled') setWx({ id: placeId, at: Date.now(), v: w.value });
    // Open-Meteo odbija GitHub-ove servere (429), pa proba na emulatoru tada koristi izmišljenu prognozu.
    else if (process.env.EXPO_PUBLIC_PROBA) setWx({ id: placeId, at: Date.now(), v: demoWeather() });
    if (n.status === 'fulfilled') setNw({ id: settings.source, at: Date.now(), v: n.value });
    if (e.status === 'fulfilled') setEvents(e.value);
    for (const r of [w, n]) if (r.status === 'rejected') console.warn('Nije učitano:', String(r.reason?.message ?? r.reason));
    setFailed({ weather: w.status === 'rejected', news: n.status === 'rejected' }); setBusy(false);
  }, [placeId, settings.source]);

  useEffect(() => { if (ready) { SplashScreen.hideAsync().catch(() => {}); load(); } }, [ready, load]);
  useEffect(() => { if (ready && !DEMO) startBackground(); }, [ready]);
  useEffect(() => { if (ready && !DEMO) void loadAI(); }, [ready]);
  useEffect(() => { // posle neuspeha probaj ponovo sam, dok je aplikacija otvorena
    if (busy) return;
    if (!failed.weather && !failed.news) { tries.current = 0; return; }
    const t = setTimeout(() => { if (AppState.currentState === 'active') load(); else setFailed(f => ({ ...f })); }, tries.current++ < 2 ? 5e3 : 60e3);
    return () => clearTimeout(t);
  }, [failed, busy, load]);
  useEffect(() => { if (events && !DEMO) AsyncStorage.setItem('events', JSON.stringify(events)).catch(() => {}); }, [events]);
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30e3);
    const sub = AppState.addEventListener('change', s => {
      if (s !== 'active') return;
      setNow(new Date()); setPicked(null);
      if (ready && Date.now() - last.current > 15 * 60e3) load();
    });
    return () => { clearInterval(t); sub.remove(); };
  }, [ready, load]);
  useEffect(() => { // widget sa vremenom otvara pregled://vreme
    const route = (u?: string | null) => { if (u?.startsWith('pregled:')) go(([...TABS.map(([k]) => k), 'asistent'] as Tab[]).find(k => u.includes(`//${k}`)) ?? 'pregled'); };
    Linking.getInitialURL().then(route).catch(() => {});
    const sub = Linking.addEventListener('url', e => route(e.url));
    return () => sub.remove();
  }, [go]);
  useEffect(() => {
    if (tab === 'pregled') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (tab !== 'etcode' || !router.back()) go('pregled'); return true; });
    return () => sub.remove();
  }, [tab, go]);
  useEffect(() => { // završene obaveze starije od danas više ne trebaju
    if (r2) setTasks(ts => tidy(ts, today));
  }, [r2, today]);
  useEffect(() => {
    if (!ready || DEMO) return;
    const id = setTimeout(() => {
      const d = new Date();
      const entries = widgetEntries(settings, weather, events ?? [], tasks, d);
      updateBar(settings.bar && settings.started ? barEntries(entries) : null);
      updateWidgets({ entries }, weatherWidget(weather, settings.place.name, d));
      reschedule(settings.notify ? plan(settings, weather, events ?? [], tasks, d) : []);
    }, 800);
    return () => clearTimeout(id);
  }, [ready, settings, wx, events, tasks]);

  useEffect(() => { if (ready) setPerson(person(settings.name, settings.place.name, weather, events, tasks, now)); }, [ready, settings.name, settings.place.name, wx, events, tasks, now]);

  const auto = slotFor(now), slot = picked ?? auto;
  const target = targetDate(slot, now), key = dayKey(target), isToday = key === today;
  const day = weather?.days.find(d => d.key === key);
  const rows = useMemo(() => agenda(events ?? [], tasks, key, isToday), [events, tasks, key, isToday]);
  const cards = feed(slot, now, weather, events ?? [], tasks, settings.cards, { lead: settings.lead, last: alarmAt });

  const push = (t: Omit<Task, 'id'>) => setTasks(ts => [...ts, { ...t, id: `${Date.now()}` }]);
  const add = (text: string) => { const t = parseTask(text, new Date(), tab === 'obaveze' ? today : key); if (t) push(t); return !!t; };
  const toggle = (r: Row) => { const t = r.task; if (t) setTasks(ts => toggleTask(ts, t, today)); };
  const drop = (id: string) => setTasks(ts => ts.filter(t => t.id !== id));
  const remove = (r: Row) => { if (r.task) drop(r.task.id); };
  const edit = (r: Row) => setEditing(stored.find(t => r.task && t.id === baseId(r.task.id)) ?? null);
  const move = (list: Task[]) => { const next = dayKey(addDays(new Date(), 1)), ids = new Set(list.map(t => t.id)); setTasks(ts => ts.map(t => (ids.has(t.id) ? { ...t, date: next } : t))); };
  const connect = async () => { try { setEvents(await fetchEvents(true)); } catch { setEvents(null); } };
  const openNews = (n: News) => { WebBrowser.openBrowserAsync(n.link, { toolbarColor: C.ground }).catch(() => {}); };
  const start = async () => {
    // Svaka dozvola je opciona: ako je odbijena, taj deo ostaje isključen i može da se uključi u podešavanjima.
    const place = DEMO ? null : await myPlace().catch(() => null);
    if (!DEMO) await connect();
    const notify = DEMO ? false : await askNotify().catch(() => false);
    setSettings(s => ({ ...s, started: true, notify: notify || s.notify, place: place ?? s.place }));
  };
  const ring = async (at: number): Promise<string> => {
    if (DEMO) return 'U probi alarm ne zvoni.';
    try { await setAlarm(at, 'Pregled'); setAlarmAt(at); return `Alarm za ${clock(at)} je poslat aplikaciji Sat.`; }
    catch { return 'Aplikacija Sat nije primila alarm. Navij ga u njoj ručno.'; }
  };
  const allAlarms = async () => { try { await showAlarms(); return ''; } catch { return 'Aplikacija Sat nije pronađena.'; } };
  const act = async (a: Action): Promise<string> => {
    const n = new Date(), target = 'tomorrow' in a && a.tomorrow ? addDays(n, 1) : n, k = dayKey(target), here = k === dayKey(n);
    switch (a.id) {
      case 'alarm':
        if (a.late) return 'Alarm mogu da navijem samo za narednih 24 sata.';
        if (a.at === null) { setAlarmOpen(true); return 'Izaberi vreme za alarm.'; }
        return ring(a.at);
      case 'zapisi': {
        if (!a.task) return 'Reci i šta da zapišem, na primer: dodaj sutra u 18h trening.';
        push(a.task); const d = a.task.date;
        if (a.task.every) return `Zapisano: ${a.task.title}, ${everyLabel(a.task.every).toLowerCase()}${a.task.time ? ` u ${a.task.time}` : ''}.`;
        return `Zapisano: ${a.task.title}, ${d === dayKey(n) ? 'danas' : d === dayKey(addDays(n, 1)) ? 'sutra' : d === dayKey(addDays(n, 2)) ? 'prekosutra' : dayName(d).toLowerCase()}${a.task.time ? ` u ${a.task.time}` : ''}.`;
      }
      case 'sat': return `Sada je ${clock(n.getTime())}.`;
      case 'vreme': { const d = weather?.days.find(x => x.key === k); return d ? weatherLine(d, here ? n.getTime() : 0, !here) : 'Prognoza još nije učitana.'; }
      case 'obaveze': {
        const open = agenda(events ?? [], tasks, k, here).filter(r => !r.task?.done && (!r.time || !here || r.at > n.getTime()));
        return open.length ? `${here ? 'Danas' : 'Sutra'}: ${open.slice(0, 5).map(r => (r.time ? `${r.title} u ${r.time}` : r.title)).join(', ')}.` : agendaLine([], here ? 'dan' : 'vece', n.getTime());
      }
      case 'vesti': go('vesti'); return 'Otvaram vesti.';
      case 'kalkulator': await openCalculator(); return 'Otvaram kalkulator.';
      case 'otvori': await Linking.openURL(a.url); return `Otvaram ${a.name}.`;
    }
  };
  const command = async (text: string): Promise<string> => {
    const a = understand(text, new Date(), dayKey(new Date()));
    if (a) return act(a);
    await loadAI();
    const ai = getState();
    if (ai.keys[ai.settings.provider]) { // AI izabran u Etcode-u. O danu zna samo ako je to dozvoljeno.
      try { return await askOnce(['Ti si glasovni asistent u aplikaciji Pregled. Odgovori kratko, najviše tri rečenice, na srpskom, ekavicom i latinicom, bez oblikovanja teksta. Ne možeš da pokrećeš radnje na telefonu, pa ne tvrdi da jesi.', aboutUser(mayShareDay())].filter(Boolean).join('\n\n'), text); }
      catch (e) { if (!settings.ollama.trim()) return `AI nije odgovorio. ${describe(e)}`; }
    }
    if (!settings.ollama.trim()) return 'Tu komandu ne znam. Mogu alarm, vreme, obaveze, vesti, kalkulator, YouTube, Gmail, GitHub i berzu. Za ostala pitanja izaberi AI u Etcode-u.';
    try { const m = await askModel(settings.ollama, text); return m.action ? await act(m.action) : m.answer || 'Tu komandu ne znam.'; }
    catch (e) { if (e instanceof Error && e.message === 'adresa') return 'Adresa računara u podešavanjima nije ispravna. Treba adresa iz tvoje mreže, na primer 192.168.1.5.'; return 'Model na računaru se ne javlja. Proveri da li je Ollama uključena i da li ste na istoj mreži.'; }
  };
  const later = events === null && calendarSupported ? connect : undefined;

  if (!ready) return <View style={{ flex: 1, backgroundColor: C.ground }} />;
  if (!settings.started) return <Welcome start={start} />;
  return (
    <KeyboardAvoidingView behavior="padding" enabled={tab !== 'etcode'} style={{ flex: 1, backgroundColor: C.ground }}>
      {tab === 'etcode' ? <Etcode navSpace={80} /> : <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: tab === 'vreme' ? 0 : inset.top + 14, paddingBottom: inset.bottom + 116 }}
        refreshControl={<RefreshControl refreshing={busy} onRefresh={load} colors={[C.ink]} progressBackgroundColor={C.lime} progressViewOffset={inset.top} />}>
        {tab === 'pregled' && <Brief name={settings.name} place={settings.place.name} slot={slot} pick={k => setPicked(k === auto ? null : k)} now={now} isToday={isToday} day={day} rows={rows} cards={cards}
          news={news} newsFailed={failed.news} weatherFailed={failed.weather} stale={weather?.fetched} reload={load} openNews={openNews} add={add} move={move} settings={() => setOpen(true)} alarm={() => setAlarmOpen(true)} ring={at => { ring(at).then(m => ToastAndroid?.show?.(m, ToastAndroid.LONG)); }} go={go} connect={later} demo={DEMO} toggle={toggle} remove={remove} edit={edit} />}
        {tab === 'vreme' && <WeatherScreen w={weather} now={now} place={settings.place.name} top={inset.top + 14} failed={failed.weather} reload={load}
          has={(d, r) => tasks.some(t => t.date === d.key && t.title === r.title)} remind={(d, r) => push({ ...r, date: d.key, done: false })} />}
        {tab === 'asistent' && <Assistant lines={lines} push={(me, text) => setLines(l => [...l.slice(-99), { id: (l.at(-1)?.id ?? 0) + 1, me, text }])} clear={() => setLines([])} run={command} />}
        {tab === 'obaveze' && <Agenda now={now} events={events ?? []} tasks={tasks} add={add} connect={later} toggle={toggle} remove={remove} edit={edit} />}
        {tab === 'vesti' && <NewsScreen news={news} failed={failed.news} source={settings.source} setSource={source => setSettings(s => ({ ...s, source }))} open={openNews} />}
      </ScrollView>}
      {!(tab === 'etcode' && (typing || path !== '/')) && <View style={[x.nav, { bottom: inset.bottom + 16 }]} accessibilityRole="tablist">{TABS.map(([k, label]) => (
        <Pressable key={k} onPress={() => go(k)} style={[x.tab, tab === k && x.tabOn]} accessibilityRole="tab" accessibilityState={{ selected: tab === k }} accessibilityLabel={label}>
          <Icon name={k} color={tab === k ? C.ink : C.text} />{tab === k && <Text style={x.tabText}>{label}</Text>}</Pressable>))}</View>}
      <AlarmSheet open={alarmOpen} close={() => setAlarmOpen(false)} last={alarmAt} ring={ring} all={allAlarms} />
      <TaskSheet task={editing} close={() => setEditing(null)} save={t => setTasks(ts => ts.map(q => (q.id === t.id ? t : q)))} remove={t => drop(t.id)} />
      <SettingsSheet open={open} close={() => setOpen(false)} value={settings} set={setSettings} calendarOn={events !== null} connectCalendar={connect} />
    </KeyboardAvoidingView>);
}

const x = StyleSheet.create({
  nav: { position: 'absolute', alignSelf: 'center', flexDirection: 'row', gap: 2, padding: 6, borderRadius: 34, backgroundColor: 'rgba(42,42,45,0.96)' },
  tab: { height: 52, minWidth: 50, borderRadius: 26, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 }, tabOn: { backgroundColor: C.lime, paddingHorizontal: 15 },
  tabText: { color: C.ink, fontFamily: F.strong, fontSize: 15 },
});
