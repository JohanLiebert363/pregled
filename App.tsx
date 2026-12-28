import { SofiaSans_400Regular } from '@expo-google-fonts/sofia-sans/400Regular';
import { SofiaSans_700Bold } from '@expo-google-fonts/sofia-sans/700Bold';
import { SofiaSansExtraCondensed_800ExtraBold } from '@expo-google-fonts/sofia-sans-extra-condensed/800ExtraBold';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Image, KeyboardAvoidingView, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { advice, agenda, agendaLine, CalEvent, dayKey, greeting, hhmm, longDate, parseTask, plural, Row, slotFor, targetDate, Task, Weather, weatherLine } from './src/brief';
import { startBackground } from './src/background';
import { calendarSupported, fetchEvents, fetchNews, fetchWeather, News, SOURCES } from './src/data';
import { DEMO, demoEvents, demoNews, demoTasks, demoWeather } from './src/demo';
import { plan, reschedule } from './src/notify';
import { SettingsSheet } from './src/SettingsSheet';
import { SkyBackground, Terrain } from './src/Sky';
import { DEFAULTS, Settings, useStored } from './src/store';
import { updateWidget } from './src/widget';
import { widgetEntries } from './src/widgetData';
import { C, F, Slot } from './src/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});
const TABS: [Slot, string][] = [['jutro', 'Jutro'], ['dan', 'Dan'], ['vece', 'Veče']];
type Cached<T> = { id: string; at: number; v: T } | null;

export default function App() {
  const [ok, err] = useFonts({ SofiaSans_400Regular, SofiaSans_700Bold, SofiaSansExtraCondensed_800ExtraBold });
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
  const [open, setOpen] = useState(false), [draft, setDraft] = useState('');

  const placeId = `${settings.place.lat},${settings.place.lon}`;
  const weather = DEMO ? demoWeather() : wx?.id === placeId ? wx.v : null;
  const news = DEMO ? demoNews() : nw?.id === settings.source ? nw.v : null;
  const run = useRef(0), last = useRef(0);

  const load = useCallback(async () => {
    if (DEMO) return;
    const id = ++run.current; last.current = Date.now(); setBusy(true); setNow(new Date());
    const [w, n, e] = await Promise.allSettled([fetchWeather(settings.place), settings.showNews ? fetchNews(settings.source) : Promise.resolve(null), fetchEvents(false)]);
    if (id !== run.current) return;
    if (w.status === 'fulfilled') setWx({ id: placeId, at: Date.now(), v: w.value });
    if (n.status === 'fulfilled' && n.value) setNw({ id: settings.source, at: Date.now(), v: n.value });
    if (e.status === 'fulfilled') setEvents(e.value);
    setFailed({ weather: w.status === 'rejected', news: n.status === 'rejected' }); setBusy(false);
  }, [placeId, settings.source, settings.showNews]);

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
  const today = dayKey(now);
  useEffect(() => { // završene obaveze starije od danas više ne trebaju
    if (r2) setTasks(ts => (ts.some(t => t.done && t.date < today) ? ts.filter(t => !t.done || t.date >= today) : ts));
  }, [r2, today]);
  useEffect(() => {
    if (!ready || DEMO) return;
    const id = setTimeout(() => {
      updateWidget({ entries: widgetEntries(settings, weather, events ?? [], tasks, new Date()) });
      reschedule(settings.notify ? plan(settings, weather, events ?? [], tasks, new Date()) : []);
    }, 800);
    return () => clearTimeout(id);
  }, [ready, settings, wx, events, tasks]);

  const auto = slotFor(now), slot = picked ?? auto;
  const target = targetDate(slot, now), key = dayKey(target), isToday = key === today;
  const day = weather?.days.find(d => d.key === key);
  const rows = useMemo(() => agenda(events ?? [], tasks, key, isToday), [events, tasks, key, isToday]);
  const from = isToday ? now.getTime() : 0;
  const doneToday = tasks.filter(t => t.done && t.date === today).length;

  const add = () => {
    const t = parseTask(draft, new Date(), key); if (!t) return;
    setTasks(ts => [...ts, { ...t, id: `${Date.now()}` }]); setDraft('');
  };
  const connect = async () => { try { setEvents(await fetchEvents(true)); } catch { setEvents(null); } };
  if (!ready) return <View style={{ flex: 1, backgroundColor: C.ground }} />;

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: C.ground }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: inset.bottom + 40 }}
        refreshControl={<RefreshControl refreshing={busy} onRefresh={load} colors={[C.ember]} progressBackgroundColor={C.raised} progressViewOffset={inset.top} />}>
        <View style={{ paddingTop: inset.top + 8 }}>
          <SkyBackground slot={slot} />
          <View style={s.top}>
            <Text style={s.date}>{longDate(now)}</Text>
            <Pressable onPress={() => setOpen(true)} style={s.gear} accessibilityRole="button" accessibilityLabel="Podešavanja">
              <Svg width={24} height={24}><Path d="M3 8h9M18 8h3M3 16h3M12 16h9" stroke={C.text} strokeWidth={2} strokeLinecap="round" /><Circle cx={15} cy={8} r={3} stroke={C.text} strokeWidth={2} fill="none" /><Circle cx={9} cy={16} r={3} stroke={C.text} strokeWidth={2} fill="none" /></Svg>
            </Pressable>
          </View>
          <View style={s.pad}>
            <Text style={s.hello}>{greeting[slot]}{settings.name.trim() ? `, ${settings.name.trim()}` : ''}</Text>
            <Text style={s.lead} accessibilityRole="header">
              {day ? weatherLine(day, from, !isToday) : failed.weather ? 'Prognoza nije učitana.' : 'Učitavam prognozu.'} {agendaLine(rows, slot, now.getTime())}
            </Text>
          </View>
          <Terrain day={day} slot={slot} now={isToday ? now.getTime() : null} />
        </View>

        <View style={s.pad}>
          <Text style={s.advice}>{settings.place.name}{isToday ? '' : ', sutra'}. {day ? advice(day, from) : ''}</Text>
          {DEMO && <Text style={s.note}>Ovo je proba sa izmišljenim podacima.</Text>}
          {failed.weather && <Pressable onPress={load}><Text style={s.warn}>{weather ? `Nema veze, prognoza je od ${hhmm(weather.fetched)}.` : 'Proveri internet.'} Pokušaj ponovo</Text></Pressable>}

          <View style={s.tabs} accessibilityRole="tablist">{TABS.map(([k, t]) => (
            <Pressable key={k} onPress={() => setPicked(k === auto ? null : k)} style={[s.tab, slot === k && s.tabOn]} accessibilityRole="tab" accessibilityState={{ selected: slot === k }}>
              <Text style={[s.tabText, slot === k && { color: C.ground }]}>{t}</Text></Pressable>))}</View>

          <Text style={s.h}>{isToday ? 'Danas' : 'Sutra'}</Text>
          {slot === 'vece' && doneToday > 0 && <Text style={s.note}>Završeno danas: {plural(doneToday, 'obaveza', 'obaveze', 'obaveza')}.</Text>}
          {rows.map(r => <Item key={r.id} r={r} past={isToday && !!r.time && r.at < now.getTime()}
            toggle={() => setTasks(ts => ts.map(t => (t.id === r.task?.id ? { ...t, done: !t.done, date: !t.done && t.date < today ? today : t.date } : t)))}
            remove={() => setTasks(ts => ts.filter(t => t.id !== r.task?.id))} />)}
          {!rows.length && <Text style={s.note}>Još ništa nije upisano.</Text>}
          <View style={s.add}>
            <TextInput style={s.input} value={draft} onChangeText={setDraft} onSubmitEditing={add} returnKeyType="done" submitBehavior="submit" placeholder="npr. sutra u 18h trening" placeholderTextColor={C.soft} accessibilityLabel="Nova obaveza" />
            <Pressable onPress={add} style={s.addBtn} accessibilityRole="button"><Text style={s.addText}>Dodaj</Text></Pressable>
          </View>
          {events === null && calendarSupported && <Pressable onPress={connect} style={s.link} accessibilityRole="button"><Text style={s.linkText}>Poveži kalendar telefona</Text></Pressable>}

          {settings.showNews && <>
            <Text style={s.h}>Vesti</Text>
            {news?.slice(0, 5).map(n => (
              <Pressable key={n.link + n.title} style={s.news} accessibilityRole="link" onPress={() => WebBrowser.openBrowserAsync(n.link, { toolbarColor: C.ground }).catch(() => {})}>
                <View style={{ flex: 1 }}><Text style={s.newsTitle}>{n.title}</Text><Text style={s.sub}>{SOURCES[settings.source].name}{n.at ? ` u ${hhmm(n.at)}` : ''}</Text></View>
                {n.image && <Image source={{ uri: n.image }} style={s.thumb} />}
              </Pressable>))}
            {!news && <Text style={s.note}>{failed.news ? 'Vesti nisu učitane. Povuci nadole da pokušaš ponovo.' : 'Učitavam vesti.'}</Text>}
          </>}
        </View>
      </ScrollView>
      <SettingsSheet open={open} close={() => setOpen(false)} value={settings} set={setSettings} calendarOn={events !== null} connectCalendar={connect} />
    </KeyboardAvoidingView>);
}

function Item({ r, past, toggle, remove }: { r: Row; past: boolean; toggle: () => void; remove: () => void }) {
  const t = r.task, dim = t?.done || (!t && past);
  return (
    <View style={s.item}>
      <Text style={[s.time, dim && { color: C.soft }]}>{r.time ?? (r.allDay ? 'ceo dan' : '')}</Text>
      <View style={{ flex: 1 }}>
        <Text style={[s.itemText, dim && { color: C.soft }, t?.done && { textDecorationLine: 'line-through' }]}>{r.title}</Text>
        {r.sub && <Text style={s.sub} numberOfLines={1}>{r.sub}</Text>}
      </View>
      {t?.done && <Pressable onPress={remove} style={s.hit} accessibilityRole="button" accessibilityLabel={`Obriši: ${r.title}`}><Text style={s.sub}>Obriši</Text></Pressable>}
      {t && <Pressable onPress={toggle} style={s.hit} accessibilityRole="checkbox" accessibilityState={{ checked: t.done }} accessibilityLabel={r.title}>
        <Svg width={28} height={28}><Circle cx={14} cy={14} r={12} stroke={t.done ? C.ember : C.soft} strokeWidth={2} fill={t.done ? C.ember : 'none'} />{t.done && <Path d="M8.5 14.5l4 4 7.5-8.5" stroke={C.ground} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}</Svg></Pressable>}
    </View>);
}

const s = StyleSheet.create({
  pad: { paddingHorizontal: 20 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingLeft: 20, paddingRight: 8 },
  date: { color: C.text, fontFamily: F.body, fontSize: 15 }, gear: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  hello: { color: C.text, fontFamily: F.strong, fontSize: 18, marginTop: 10, marginBottom: 6 },
  lead: { color: C.text, fontFamily: F.head, fontSize: 45, lineHeight: 45 },
  advice: { color: C.text, fontFamily: F.body, fontSize: 16, lineHeight: 23, marginTop: 16 },
  warn: { color: C.sun, fontFamily: F.strong, fontSize: 15, paddingVertical: 12 },
  tabs: { flexDirection: 'row', marginTop: 22, backgroundColor: C.raised, borderRadius: 24, padding: 4 },
  tab: { flex: 1, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' }, tabOn: { backgroundColor: C.sun }, tabText: { color: C.text, fontFamily: F.strong, fontSize: 16 },
  h: { color: C.text, fontFamily: F.head, fontSize: 32, marginTop: 34, marginBottom: 6 },
  note: { color: C.soft, fontFamily: F.body, fontSize: 16, lineHeight: 23, paddingVertical: 6 },
  item: { flexDirection: 'row', alignItems: 'center', minHeight: 56, borderBottomWidth: 1, borderBottomColor: C.line },
  time: { width: 62, color: C.sun, fontFamily: F.head, fontSize: 23 }, itemText: { color: C.text, fontFamily: F.body, fontSize: 17, lineHeight: 23 },
  sub: { color: C.soft, fontFamily: F.body, fontSize: 14, marginTop: 1 }, hit: { minWidth: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  add: { flexDirection: 'row', gap: 10, marginTop: 16 },
  input: { flex: 1, minWidth: 0, height: 50, backgroundColor: C.raised, color: C.text, borderRadius: 10, paddingHorizontal: 14, fontFamily: F.body, fontSize: 17 },
  addBtn: { height: 50, paddingHorizontal: 18, borderRadius: 10, backgroundColor: C.ember, justifyContent: 'center' }, addText: { color: C.ground, fontFamily: F.strong, fontSize: 16 },
  link: { height: 48, justifyContent: 'center' }, linkText: { color: C.sun, fontFamily: F.strong, fontSize: 16 },
  news: { flexDirection: 'row', gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line }, newsTitle: { color: C.text, fontFamily: F.strong, fontSize: 17, lineHeight: 23 },
  thumb: { width: 76, height: 76, borderRadius: 6, backgroundColor: C.raised },
});
