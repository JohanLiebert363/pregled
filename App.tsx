import { Urbanist_500Medium } from '@expo-google-fonts/urbanist/500Medium';
import { Urbanist_700Bold } from '@expo-google-fonts/urbanist/700Bold';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { ComponentRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, BackHandler, KeyboardAvoidingView, Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { addDays, agenda, CalEvent, dayKey, feed, parseTask, Row, slotFor, targetDate, Task, Weather } from './src/brief';
import { startBackground } from './src/background';
import { calendarSupported, fetchEvents, fetchNews, fetchWeather, myPlace, News } from './src/data';
import { DEMO, demoEvents, demoNews, demoTasks, demoWeather } from './src/demo';
import { Icon } from './src/icons';
import { askNotify, plan, reschedule } from './src/notify';
import { Agenda } from './src/screens/Agenda';
import { Brief } from './src/screens/Brief';
import { NewsScreen } from './src/screens/News';
import { WeatherScreen } from './src/screens/Weather';
import { Welcome } from './src/screens/Welcome';
import { SettingsSheet } from './src/SettingsSheet';
import { DEFAULTS, Settings, useStored } from './src/store';
import { updateWidgets } from './src/widget';
import { widgetEntries } from './src/widgetData';
import { weatherWidget } from './src/widgetWeather';
import { C, F, Slot } from './src/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});
const TABS = [['pregled', 'Pregled'], ['vreme', 'Vreme'], ['obaveze', 'Obaveze'], ['vesti', 'Vesti']] as const;
type Tab = (typeof TABS)[number][0];
type Cached<T> = { id: string; at: number; v: T } | null;

export default function App() {
  const [ok, err] = useFonts({ Urbanist_500Medium, Urbanist_700Bold });
  if (!ok && !err) return null;
  return <SafeAreaProvider style={{ backgroundColor: C.ground }}><StatusBar style="light" /><Home /></SafeAreaProvider>;
}

function Home() {
  const inset = useSafeAreaInsets();
  const [settings, setSettings, r1] = useStored<Settings>('settings', DEFAULTS);
  const [tasks, setTasks, r2] = useStored<Task[]>('tasks', DEMO ? demoTasks() : []);
  const [wx, setWx, r3] = useStored<Cached<Weather>>('weather', null);
  const [nw, setNw, r4] = useStored<Cached<News[]>>('news', null);
  const ready = r1 && r2 && r3 && r4;
  const [events, setEvents] = useState<CalEvent[] | null>(DEMO ? demoEvents() : null);
  const [now, setNow] = useState(() => new Date());
  const [picked, setPicked] = useState<Slot | null>(null);
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState({ weather: false, news: false });
  const [open, setOpen] = useState(false), [tab, setTab] = useState<Tab>('pregled');
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const go = useCallback((t: Tab) => { setTab(t); scroll.current?.scrollTo({ y: 0, animated: false }); }, []);

  const placeId = `${settings.place.lat},${settings.place.lon}`;
  const weather = DEMO ? demoWeather() : wx?.id === placeId ? wx.v : null;
  const news = DEMO ? demoNews() : nw?.id === settings.source ? nw.v : null;
  const run = useRef(0), last = useRef(0);

  const load = useCallback(async () => {
    if (DEMO) return;
    const id = ++run.current; last.current = Date.now(); setBusy(true); setNow(new Date());
    const [w, n, e] = await Promise.allSettled([fetchWeather(settings.place), fetchNews(settings.source), fetchEvents(false)]);
    if (id !== run.current) return;
    if (w.status === 'fulfilled') setWx({ id: placeId, at: Date.now(), v: w.value });
    if (n.status === 'fulfilled') setNw({ id: settings.source, at: Date.now(), v: n.value });
    if (e.status === 'fulfilled') setEvents(e.value);
    setFailed({ weather: w.status === 'rejected', news: n.status === 'rejected' }); setBusy(false);
  }, [placeId, settings.source]);

  useEffect(() => { if (ready) { SplashScreen.hideAsync().catch(() => {}); load(); } }, [ready, load]);
  useEffect(() => { if (ready && !DEMO) startBackground(); }, [ready]);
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
    const route = (u?: string | null) => { if (u?.startsWith('pregled:')) go(TABS.find(([k]) => u.includes(`//${k}`))?.[0] ?? 'pregled'); };
    Linking.getInitialURL().then(route).catch(() => {});
    const sub = Linking.addEventListener('url', e => route(e.url));
    return () => sub.remove();
  }, [go]);
  useEffect(() => {
    if (tab === 'pregled') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { go('pregled'); return true; });
    return () => sub.remove();
  }, [tab, go]);
  const today = dayKey(now);
  useEffect(() => { // završene obaveze starije od danas više ne trebaju
    if (r2) setTasks(ts => (ts.some(t => t.done && t.date < today) ? ts.filter(t => !t.done || t.date >= today) : ts));
  }, [r2, today]);
  useEffect(() => {
    if (!ready || DEMO) return;
    const id = setTimeout(() => {
      const d = new Date();
      updateWidgets({ entries: widgetEntries(settings, weather, events ?? [], tasks, d) }, weatherWidget(weather, settings.place.name, d));
      reschedule(settings.notify ? plan(settings, weather, events ?? [], tasks, d) : []);
    }, 800);
    return () => clearTimeout(id);
  }, [ready, settings, wx, events, tasks]);

  const auto = slotFor(now), slot = picked ?? auto;
  const target = targetDate(slot, now), key = dayKey(target), isToday = key === today;
  const day = weather?.days.find(d => d.key === key);
  const rows = useMemo(() => agenda(events ?? [], tasks, key, isToday), [events, tasks, key, isToday]);
  const cards = feed(slot, now, weather, events ?? [], tasks, settings.cards);

  const push = (t: Omit<Task, 'id'>) => setTasks(ts => [...ts, { ...t, id: `${Date.now()}` }]);
  const add = (text: string) => { const t = parseTask(text, new Date(), tab === 'obaveze' ? today : key); if (t) push(t); return !!t; };
  const toggle = (r: Row) => setTasks(ts => ts.map(t => (t.id === r.task?.id ? { ...t, done: !t.done, date: !t.done && t.date < today ? today : t.date } : t)));
  const remove = (r: Row) => setTasks(ts => ts.filter(t => t.id !== r.task?.id));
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
  const later = events === null && calendarSupported ? connect : undefined;

  if (!ready) return <View style={{ flex: 1, backgroundColor: C.ground }} />;
  if (!settings.started) return <Welcome start={start} />;
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: C.ground }}>
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: tab === 'vreme' ? 0 : inset.top + 14, paddingBottom: inset.bottom + 116 }}
        refreshControl={<RefreshControl refreshing={busy} onRefresh={load} colors={[C.ink]} progressBackgroundColor={C.lime} progressViewOffset={inset.top} />}>
        {tab === 'pregled' && <Brief name={settings.name} place={settings.place.name} slot={slot} pick={k => setPicked(k === auto ? null : k)} now={now} isToday={isToday} day={day} rows={rows} cards={cards}
          news={news} newsFailed={failed.news} weatherFailed={failed.weather} stale={weather?.fetched} reload={load} openNews={openNews} add={add} move={move} settings={() => setOpen(true)} go={go} connect={later} demo={DEMO} toggle={toggle} remove={remove} />}
        {tab === 'vreme' && <WeatherScreen w={weather} now={now} place={settings.place.name} top={inset.top + 14} failed={failed.weather} reload={load}
          has={(d, r) => tasks.some(t => t.date === d.key && t.title === r.title)} remind={(d, r) => push({ ...r, date: d.key, done: false })} />}
        {tab === 'obaveze' && <Agenda now={now} events={events ?? []} tasks={tasks} add={add} connect={later} toggle={toggle} remove={remove} />}
        {tab === 'vesti' && <NewsScreen news={news} failed={failed.news} source={settings.source} setSource={source => setSettings(s => ({ ...s, source }))} open={openNews} />}
      </ScrollView>
      <View style={[x.nav, { bottom: inset.bottom + 16 }]} accessibilityRole="tablist">{TABS.map(([k, label]) => (
        <Pressable key={k} onPress={() => go(k)} style={[x.tab, tab === k && x.tabOn]} accessibilityRole="tab" accessibilityState={{ selected: tab === k }} accessibilityLabel={label}>
          <Icon name={k} color={tab === k ? C.ink : C.text} />{tab === k && <Text style={x.tabText}>{label}</Text>}</Pressable>))}</View>
      <SettingsSheet open={open} close={() => setOpen(false)} value={settings} set={setSettings} calendarOn={events !== null} connectCalendar={connect} />
    </KeyboardAvoidingView>);
}

const x = StyleSheet.create({
  nav: { position: 'absolute', alignSelf: 'center', flexDirection: 'row', gap: 4, padding: 6, borderRadius: 34, backgroundColor: 'rgba(42,42,45,0.96)' },
  tab: { height: 52, minWidth: 56, borderRadius: 26, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 }, tabOn: { backgroundColor: C.lime, paddingHorizontal: 18 },
  tabText: { color: C.ink, fontFamily: F.strong, fontSize: 15 },
});
