import AsyncStorage from '@react-native-async-storage/async-storage';
import { isRunningInExpoGo } from 'expo';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { ComponentRef, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AppState, BackHandler, Keyboard, KeyboardAvoidingView, Linking, LogBox, Platform, RefreshControl, ScrollView, useColorScheme, useWindowDimensions, Text, View } from 'react-native';
import { Pressable } from './src/press';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccountSheet } from './src/AccountSheet';
import { BACK, explain, messagesLeft, openLink, startAccount, useAccount } from './src/account';
import { aboutUser, commandRule, knowsHealth, mayShareDay, setHealthFacts } from './src/ai';
import { HealthCard, HealthSheet } from './src/Health';
import { useHealth } from './src/useHealth';
import { healthAnswer, healthFacts } from './src/zdravlje';
import { PersonalSheet } from './src/PersonalSheet';
import { PlansSheet } from './src/PlansSheet';
import { PrivacySheet } from './src/PrivacySheet';
import { ToolSheet, type ToolId } from './src/ToolSheet';
import { useNotes } from './src/useNotes';
import { loadWork, openWork, useWork } from './src/posaoData';
import { checkMail, openInbox, useInbox } from './src/posta';
import { AlarmSheet } from './src/AlarmSheet';
import { type Action, clock, understand } from './src/assistant';
import { addDays, agenda, agendaLine, CalEvent, dayKey, dayName, feed, parseTask, Row, slotFor, targetDate, Task, Weather, weatherLine, word } from './src/brief';
import { cityTime, makeMain, placeKey } from './src/city';
import { type Special, dateEvents, dayMonth, inDays, isSpecial, parseSpecial, tidyDates, upcoming } from './src/dates';
import { DateSheet } from './src/DateSheet';
import { PlaceSheet } from './src/PlaceSheet';
import { addItems, type Buy } from './src/shop';
import { accentOf, isDark, widgetLook } from './src/look';
import { useRoomDark } from './src/light';
import { barEntries } from './src/bar';
import { TabGlow } from './src/Glow';
import { NavBar } from './src/NavBar';
import { checkTalk, updateAssistantWidget } from './src/asistentWidget';
import { LinearGradient } from 'expo-linear-gradient';
import { Turn } from './src/Turn';
import { startBackground } from './src/background';
import { calendarSupported, fetchEvents, fetchNews, fetchWeather, myPlace, News, type Place } from './src/data';
import { DEMO, demoEvents, demoNews, demoTasks, demoWeather } from './src/demo';
import { Etcode } from './src/etcode/Etcode';
import { router, usePath } from './src/etcode/router';
import { useKeyboard } from './src/etcode/screens/chat';
import { MAX_MEMORY, toRemember } from './src/etcode/core/personal';
import type { Message } from './src/etcode/core/types';
import { askOnce, describe, getState, load as loadAI, setPerson, updateSettings } from './src/etcode/state/store';
import { FONTS } from './src/fonts';
import { Icon } from './src/icons';
import { Lazy } from './src/Lazy';
import { person } from './src/osoba';
import { askNotify, plan, reschedule } from './src/notify';
import { alarmSupported, askModel, openCalculator, setAlarm, showAlarms } from './src/phone';
import { Agenda, type ListView } from './src/screens/Agenda';
import { type Ask, Assistant, type Line } from './src/screens/Assistant';
import { Brief } from './src/screens/Brief';
import { Posao, PosaoCard } from './src/screens/Posao';
import { NewsScreen } from './src/screens/News';
import { WeatherScreen } from './src/screens/Weather';
import { Welcome } from './src/screens/Welcome';
import { baseId, everyLabel, expand, tidy, toggleTask } from './src/repeat';
import { SettingsSheet } from './src/SettingsSheet';
import { DEFAULTS, loadStored, preload, Settings, useStored, withLang } from './src/store';
import { updateBar } from './src/telefon';
import { TaskSheet } from './src/TaskSheet';
import { updateWidgets } from './src/widget';
import { widgetEntries } from './src/widgetData';
import { weatherWidget } from './src/widgetWeather';
import { speechSupported } from './src/listen';
import { Toasts, toast, toastUndo } from './src/toast';
import { spreadTheme } from './src/spread';
import { applyTheme, C, F, sheet, Slot, useTheme } from './src/theme';
import { inLanguage, low, setLang, tr } from './src/i18n';

if (isRunningInExpoGo()) LogBox.ignoreAllLogs(); // poruke za programera inače pokriju donju traku, pa dugmad ne reaguju
SplashScreen.preventAutoHideAsync().catch(() => {});
const TABS = [['pregled', 'Pregled'], ['vreme', 'Vreme'], ['asistent', 'Asistent'], ['obaveze', 'Obaveze'], ['vesti', 'Vesti'], ['posao', 'Posao']] as const;
const ICONS = { pregled: 'pregled', vreme: 'vreme', asistent: 'iskra', obaveze: 'obaveze', vesti: 'vesti', posao: 'posao' } as const;
type Tab = (typeof TABS)[number][0] | 'etcode'; // Etcode je deo pretplate, otvara se iz asistenta
type Cached<T> = { id: string; at: number; v: T } | null;

/** Kreće dok se ostatak još učitava, pa prvi ekran odmah ima podatke. */
const saved = preload(['settings', 'tasks', 'weather', 'news', 'alarm', 'razgovor', 'datumi', 'kupovina', 'gradovi', 'ai-rezime']);

export default function App() {
  const [ok, err] = useFonts(FONTS), [read, setRead] = useState(false);
  useEffect(() => { void saved.then(() => setRead(true)); }, []);
  if (!read || (!ok && !err)) return null;
  return <SafeAreaProvider style={{ backgroundColor: C.ground }}><Home /></SafeAreaProvider>;
}

function Home() {
  const inset = useSafeAreaInsets(), navY = Platform.OS === 'ios' ? Math.max(inset.bottom - 10, 14) : inset.bottom + 16; // traka: na iPhone-u bliže donjoj crti
  const [settings, setSettings, r1] = useStored<Settings>('settings', DEFAULTS);
  setLang(settings.lang); // pre crtanja, jer se tekst prevodi dok se crta
  const [stored, setTasks, r2] = useStored<Task[]>('tasks', DEMO ? demoTasks() : []);
  const [wx, setWx, r3] = useStored<Cached<Weather>>('weather', null);
  const [nw, setNw, r4] = useStored<Cached<News[]>>('news', null);
  const [alarmAt, setAlarmAt, r5] = useStored<number | null>('alarm', null);
  const [lines, setLines, r6] = useStored<Line[]>('razgovor', []);
  const [dates, setDates, r7] = useStored<Special[]>('datumi', []);
  const [shop, setShop, r8] = useStored<Buy[]>('kupovina', []);
  const [cityWx, setCityWx, r9] = useStored<Record<string, Cached<Weather>>>('gradovi', {});
  const ready = r1 && r2 && r3 && r4 && r5 && r6 && r7 && r8 && r9;
  const [alarmOpen, setAlarmOpen] = useState(false);
  const [events, setEvents] = useState<CalEvent[] | null>(DEMO ? demoEvents() : null);
  const [now, setNow] = useState(() => new Date());
  const [picked, setPicked] = useState<Slot | null>(null);
  const [busy, setBusy] = useState(false), [pulled, setPulled] = useState(false), [failed, setFailed] = useState({ weather: false, news: false });
  const [open, setOpen] = useState(false), [tab, setTab] = useState<Tab>('pregled');
  const [editDate, setEditDate] = useState<Special | null>(null), [list, setList] = useState<ListView>('obaveze');
  const [city, setCity] = useState<string | null>(null), [cityFailed, setCityFailed] = useState(false), [cities, setCities] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const today = dayKey(now), tasks = useMemo(() => expand(stored, new Date()), [stored, today]);
  const path = usePath(), typing = useKeyboard();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null), { width } = useWindowDimensions();
  const me = useAccount(), plus = me.plan !== 'free' || !!process.env.EXPO_PUBLIC_PROBA, business = me.plan === 'business';
  const work = useWork(), inbox = useInbox(), [tool, setTool] = useState<ToolId | null>(null);
  const [ask, setAsk] = useState<Ask>(null), talkTo = useCallback((a: { mic?: boolean; text?: string }) => { go('asistent'); setAsk(q => ({ n: (q?.n ?? 0) + 1, ...a })); }, []);
  const [win, setWin] = useState<'nalog' | 'planovi' | 'licno' | 'privatnost' | 'zdravlje' | null>(null), [linkNote, setLinkNote] = useState(''), [first, setFirst] = useState(false), back = useRef(false); // politika otvorena sa stranice za prijavu vraća na nju
  const go = useCallback((t: Tab) => { Keyboard.dismiss(); setTab(t); scroll.current?.scrollTo({ y: 0, animated: false }); }, []);

  const health = useHealth(ready, settings.health, on => setSettings(s => ({ ...s, health: on, cards: on ? { ...s.cards, zdravlje: true } : s.cards }))), own = useRef(false); // own: poslednji odgovor sadrži podatke o zdravlju
  useEffect(() => setHealthFacts(healthFacts(health.data, settings.steps)), [health.data, settings.steps]);

  const placeId = `${settings.place.lat},${settings.place.lon}`;
  const weather = DEMO ? demoWeather() : wx?.id === placeId ? wx.v : null;
  const system = useColorScheme(), room = useRoomDark(settings.look.mode === 'svetlost');
  const dark = isDark(settings.look.mode, { t: now.getTime(), sun: weather?.days.find(d => d.key === today), system, room });
  const themed = useRef(false);
  if (ready && !themed.current) applyTheme(dark, settings.look.accent); // pre prvog crtanja, da se ekran ne crta dva puta
  useTheme();
  useLayoutEffect(() => {
    if (!ready) return;
    let on = true;
    const change = () => { if (on) applyTheme(dark, settings.look.accent); };
    if (themed.current && dark !== C.dark) void spreadTheme(change); else change(); // prvi put bez animacije
    themed.current = true;
    return () => { on = false; };
  }, [ready, dark, settings.look.accent]);
  const [below, setBelow] = useState(false); // na kartici Vreme je pri vrhu fotografija, pa je statusna traka svetla
  const away = city === placeId ? undefined : settings.places.find(p => placeKey(p) === city);
  const loadCity = useCallback(async (p: Place, force = false) => {
    const id = placeKey(p), have = cityWx[id];
    if (DEMO || (!force && have && Date.now() - have.at < 20 * 60e3)) return;
    setCityFailed(false);
    const save = (v: Weather) => setCityWx(c => ({ ...c, [id]: { id, at: Date.now(), v } }));
    try { save(await fetchWeather(p)); } catch { if (process.env.EXPO_PUBLIC_PROBA) save(demoWeather()); else setCityFailed(true); }
  }, [cityWx]);
  const shown = away ? cityTime(DEMO ? demoWeather() : cityWx[placeKey(away)]?.v ?? { fetched: 0, days: [] }, now) : null;
  const allEvents = useMemo(() => [...(events ?? []), ...dateEvents(dates, new Date())], [events, dates, today, settings.lang]);
  const news = DEMO ? demoNews() : nw?.id === settings.source ? nw.v : null;
  const run = useRef(0), last = useRef(0), tries = useRef(0);

  const have = useRef({ wx, nw }); have.current = { wx, nw };
  /** Svaki deo se prikaže čim stigne. Bez `force` se ono što je sveže ne traži ponovo. */
  const load = useCallback(async (force = true) => {
    if (DEMO) return;
    const id = ++run.current, live = () => id === run.current, { wx, nw } = have.current, mineW = wx?.id === placeId ? wx : null, mineN = nw?.id === settings.source ? nw : null;
    const fresh = (c: Cached<unknown>, min: number) => !force && !!c && Date.now() - c.at < min * 60e3;
    last.current = Date.now(); setNow(new Date()); if (force || !mineW || !mineN) setBusy(true);
    const put = (v: Weather) => { if (live()) setWx({ id: placeId, at: Date.now(), v }); };
    const missed = (what: 'weather' | 'news', e: unknown) => { console.warn('Nije učitano:', e instanceof Error ? e.message : String(e)); if (live()) setFailed(f => ({ ...f, [what]: true })); };
    const got = (what: 'weather' | 'news') => { if (live()) setFailed(f => (f[what] ? { ...f, [what]: false } : f)); };
    await Promise.all([
      // Kad nema stare prognoze, nova se prikaže i pre nego što stigne kvalitet vazduha.
      fresh(mineW, 10) ? null : fetchWeather(settings.place, mineW ? undefined : put).then(v => { put(v); got('weather'); }).catch(e => {
        // Open-Meteo odbija GitHub-ove servere (429), pa proba na emulatoru tada koristi izmišljenu prognozu.
        if (process.env.EXPO_PUBLIC_PROBA) put(demoWeather()); missed('weather', e); }),
      fresh(mineN, 5) ? null : fetchNews(settings.source).then(v => { if (live()) setNw({ id: settings.source, at: Date.now(), v }); got('news'); }).catch(e => missed('news', e)),
      fetchEvents(false).then(v => { if (live()) setEvents(v); }).catch(() => {}),
    ]);
    if (live()) setBusy(false);
  }, [placeId, settings.source]);

  useEffect(() => { if (ready) { SplashScreen.hideAsync().catch(() => {}); void load(false); } }, [ready, load]);
  const [calm, setCalm] = useState(false); // prvi ekran je nacrtan, pa može i ostalo
  useEffect(() => { if (!ready || DEMO) return; const t = setTimeout(() => setCalm(true), 50); return () => clearTimeout(t); }, [ready]);
  const often = business && !!inbox.email && inbox.uid === me.uid;
  useEffect(() => { if (calm && me.ready) startBackground(often); }, [calm, me.ready, often]);
  useEffect(() => { if (calm) { void loadAI(); startAccount(); } }, [calm]);
  useEffect(() => { if (tab === 'etcode' && !plus) { go('asistent'); setWin('planovi'); } if (tab === 'posao' && me.ready && !business) go('pregled'); }, [tab, plus, business, me.ready, go]);
  const talk = useRef(lines); talk.current = lines;
  // Beleške o korisniku i razgovor sa asistentom pripadaju onome ko je prijavljen. Tuđi razgovor se skloni, pa vrati kad se taj neko opet prijavi.
  useNotes(ready && !DEMO, settings.name, name => setSettings(s => (s.name === name ? s : { ...s, name })), async (from, to) => {
    const key = (u: string) => `razgovor.${u || 'telefon'}`, saved = await loadStored<Line[] | null>(key(to), null).catch(() => null), mine = talk.current, moves = !from && !saved;
    await AsyncStorage.setItem(key(from), JSON.stringify(moves ? [] : mine)); if (!moves) setLines(saved ?? []);
  });
  useEffect(() => { // plan Business: podaci sa telefona odmah, a novo sa servera i iz pošte svaki put kad se aplikacija otvori
    if (!ready || DEMO || !me.uid || !business) return;
    void openWork(me.uid); void openInbox(me.uid);
    let at = 0; const news = () => { if (Date.now() - at < 5 * 60e3) return; at = Date.now(); void loadWork(); void checkMail(); };
    news(); const sub = AppState.addEventListener('change', s => { if (s === 'active') news(); }), t = setInterval(() => { if (AppState.currentState === 'active') news(); }, 60e3);
    return () => { sub.remove(); clearInterval(t); };
  }, [ready, me.uid, business]);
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
    const route = (u?: string | null) => { if (u?.startsWith(BACK)) { setLinkNote(''); setWin('nalog'); openLink(u).catch(e => setLinkNote(explain(e))); } else if (u?.startsWith('pregled://privatnost')) setWin('privatnost'); else if (u?.startsWith('pregled://kupovina')) { setList('kupovina'); go('obaveze'); } else if (u?.startsWith('pregled://asistent?')) { const q = (k: string) => { try { return decodeURIComponent(new RegExp(`[?&]${k}=([^&#]*)`).exec(u)?.[1] ?? '').slice(0, 200); } catch { return ''; } }; talkTo({ mic: checkTalk(q('govori')), text: q('upit') }); } else if (u?.startsWith('pregled:')) go(([...TABS.map(([k]) => k), 'etcode'] as Tab[]).find(k => u.includes(`//${k}`)) ?? 'pregled'); };
    Linking.getInitialURL().then(route).catch(() => {});
    const sub = Linking.addEventListener('url', e => route(e.url));
    if (Platform.OS === 'web') return () => sub.remove();
    // Dodir na obaveštenje o pošti otvara Posao.
    const N = require('expo-notifications') as typeof import('expo-notifications'), tapped = (r: import('expo-notifications').NotificationResponse | null) => { if (r?.notification.request.content.data?.url === 'pregled://posao') route('pregled://posao'); };
    tapped(N.getLastNotificationResponse()); N.clearLastNotificationResponse();
    const note = N.addNotificationResponseReceivedListener(tapped);
    return () => { sub.remove(); note.remove(); };
  }, [go]);
  useEffect(() => {
    if (tab === 'pregled') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (tab !== 'etcode' || !router.back()) go('pregled'); return true; });
    return () => sub.remove();
  }, [tab, go]);
  useEffect(() => { // završene obaveze starije od danas više ne trebaju
    if (r2) setTasks(ts => tidy(ts, today));
    if (r7) setDates(d => tidyDates(d, new Date()));
  }, [r2, r7, today]);
  useEffect(() => {
    if (!ready || DEMO) return;
    const id = setTimeout(() => {
      const d = new Date();
      const entries = widgetEntries(settings, weather, allEvents, tasks, d);
      updateBar(settings.bar && settings.started ? barEntries(entries, accentOf(settings.look.accent).fill) : null);
      const look = widgetLook(settings);
      updateAssistantWidget(settings, weather);
      updateWidgets({ entries, look }, weatherWidget(weather, settings.place.name, d, look));
      reschedule(settings.notify ? plan(settings, weather, allEvents, tasks, d, dates) : []);
    }, 800);
    return () => clearTimeout(id);
  }, [ready, settings, wx, allEvents, tasks, dates]);

  useEffect(() => { if (ready) setPerson(person(settings.name, settings.place.name, weather, events, tasks, now, dateEvents(dates, now))); }, [ready, settings.lang, settings.name, settings.place.name, wx, events, dates, tasks, now]);

  const auto = slotFor(now), slot = picked ?? auto;
  const target = targetDate(slot, now), key = dayKey(target), isToday = key === today;
  const day = weather?.days.find(d => d.key === key);
  const rows = useMemo(() => agenda(allEvents, tasks, key, isToday), [allEvents, tasks, key, isToday, settings.lang]);
  const cards = feed(slot, now, weather, allEvents, tasks, alarmSupported ? settings.cards : { ...settings.cards, alarm: false }, { lead: settings.lead, last: alarmAt }, dates);

  const push = (t: Omit<Task, 'id'>) => setTasks(ts => [...ts, { ...t, id: `${Date.now()}` }]);
  const add = (text: string) => { if (isSpecial(text)) { const d = parseSpecial(text, new Date()); if (d) { addDate(d); return true; } } const t = parseTask(text, new Date(), tab === 'obaveze' ? today : key); if (t) push(t); return !!t; };
  const addDate = (d: Omit<Special, 'id'>) => { setDates(l => [...l, { ...d, id: `${Date.now()}` }]); toast(tr`Dodato u datume: ${d.title}`); };
  const openList = (v: ListView) => { setList(v); go('obaveze'); };
  const toggle = (r: Row) => { const t = r.task; if (t) setTasks(ts => toggleTask(ts, t, today)); };
  const drop = (id: string) => setTasks(ts => ts.filter(t => t.id !== id));
  const removeTask = (id: string) => { const t = stored.find(q => q.id === id); drop(id); if (t) toastUndo(tr`Obrisano: ${t.title}`, () => setTasks(ts => [...ts, t])); };
  const remove = (r: Row) => { if (r.task) removeTask(r.task.id); };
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
    if (!DEMO && me.stage === 'odjavljen') { setFirst(true); setWin('nalog'); }
  };
  /** Obaveze i vreme za sedam dana, za plan nedelje. */
  const week = () => Array.from({ length: 7 }, (_, i) => { const d = addDays(new Date(), i), k = dayKey(d), w = weather?.days.find(x => x.key === k), rows = agenda(allEvents, tasks, k, i === 0).filter(r => !r.task?.done); return `${dayName(k)} ${k}: ${w ? `${word(w.code).toLowerCase()}, ${Math.round(w.min)} do ${Math.round(w.max)}°, padavine ${w.rain}%. ` : ''}${rows.length ? rows.slice(0, 12).map(r => `${r.time ? `${r.time} ` : ''}${r.title}`).join('; ') : 'nema obaveza'}`; }).join('\n');
  const ring = async (at: number): Promise<string> => {
    if (DEMO) return tr('U probi alarm ne zvoni.');
    try { await setAlarm(at, tr('Pregled')); setAlarmAt(at); return tr`Alarm za ${clock(at)} je poslat aplikaciji Sat.`; }
    catch { return tr('Aplikacija Sat nije primila alarm. Navij ga u njoj ručno.'); }
  };
  const allAlarms = async () => { try { await showAlarms(); return ''; } catch { return tr('Aplikacija Sat nije pronađena.'); } };
  const act = async (a: Action): Promise<string> => {
    const n = new Date(), target = 'tomorrow' in a && a.tomorrow ? addDays(n, 1) : n, k = dayKey(target), here = k === dayKey(n);
    switch (a.id) {
      case 'alarm':
        if (!alarmSupported) return tr('iPhone ne dozvoljava aplikacijama da naviju alarm. Navij ga u aplikaciji Sat.');
        if (a.late) return tr('Alarm mogu da navijem samo za narednih 24 sata.');
        if (a.at === null) { setAlarmOpen(true); return tr('Izaberi vreme za alarm.'); }
        return ring(a.at);
      case 'zapisi': {
        if (!a.task) return tr('Reci i šta da zapišem, na primer: dodaj sutra u 18h trening.');
        push(a.task); const d = a.task.date;
        if (a.task.every) return tr`Zapisano: ${a.task.title}, ${low(everyLabel(a.task.every))}${a.task.time ? tr` u ${a.task.time}` : ''}.`;
        return tr`Zapisano: ${a.task.title}, ${d === dayKey(n) ? tr('danas') : d === dayKey(addDays(n, 1)) ? tr('sutra') : d === dayKey(addDays(n, 2)) ? tr('prekosutra') : d > dayKey(addDays(n, 7)) ? dayMonth(d) : low(dayName(d))}${a.task.time ? tr` u ${a.task.time}` : ''}.`;
      }
      case 'kupi':
        if (!a.items.length) return tr('Reci šta da dodam, na primer: dodaj mleko i hleb na spisak.');
        setShop(l => addItems(l, a.items, Date.now())); return tr`Na spisku je: ${a.items.join(', ')}.`;
      case 'spisak': { const left = shop.filter(b => !b.done); return left.length ? tr`Treba da kupiš: ${left.map(b => b.title).join(', ')}.` : tr('Spisak za kupovinu je prazan.'); }
      case 'datum': {
        if (!a.date) return tr('Reci i datum, na primer: dodaj rođendan Ane 12. marta.');
        addDate(a.date); const [d] = upcoming([{ ...a.date, id: '' }], n); return d ? tr`Zapisano: ${a.date.title}, ${dayMonth(d.key)}, ${inDays(d.days)}.` : tr('Taj datum je prošao.');
      }
      case 'datumi': { const next = upcoming(dates, n).slice(0, 3); return next.length ? `${next.map(d => `${d.s.title} ${inDays(d.days)}`).join(', ')}.` : tr('Još nema upisanih datuma.'); }
      case 'sat': return tr`Sada je ${clock(n.getTime())}.`;
      case 'vreme': { const d = weather?.days.find(x => x.key === k); return d ? weatherLine(d, here ? n.getTime() : 0, !here) : tr('Prognoza još nije učitana.'); }
      case 'obaveze': {
        const open = agenda(allEvents, tasks, k, here).filter(r => !r.task?.done && (!r.time || !here || r.at > n.getTime()));
        return open.length ? `${here ? tr('Danas') : tr('Sutra')}: ${open.slice(0, 5).map(r => (r.time ? tr`${r.title} u ${r.time}` : r.title)).join(', ')}.` : agendaLine([], here ? 'dan' : 'vece', n.getTime());
      }
      case 'zdravlje': own.current = true; return healthAnswer(health.data, settings.steps, a.what);
      case 'vesti': go('vesti'); return tr('Otvaram vesti.');
      case 'kalkulator': if (!alarmSupported) return tr('iPhone ne dozvoljava aplikacijama da otvore kalkulator.'); await openCalculator(); return tr('Otvaram kalkulator.');
      case 'otvori': await Linking.openURL(a.url); return tr`Otvaram ${a.name}.`;
    }
  };
  const command = async (text: string, onText?: (piece: string) => void, stop?: AbortSignal): Promise<string> => {
    own.current = false;
    const a = understand(text, new Date(), dayKey(new Date()));
    if (a) return act(a);
    await loadAI();
    const keep = toRemember(text);
    if (keep) { const m = getState().settings.memory; updateSettings({ memory: [...m.filter(x => x !== keep), keep].slice(-MAX_MEMORY) }); return tr`Zapamtio sam: ${keep}`; }
    const ai = getState();
    if (ai.keys[ai.settings.provider]) { // O danu zna samo ako je to dozvoljeno.
      own.current = knowsHealth(); // Odgovori sa podacima o zdravlju, i pitanja ispred njih, ne idu AI-ju na internetu.
      const open = own.current ? lines : lines.filter((l, i) => !l.own && !lines[i + 1]?.own);
      const before = open.slice(-8).map((l): Message => (l.me ? { role: 'user', text: l.text, display: l.text } : { role: 'assistant', text: l.text, toolCalls: [], provider: ai.settings.provider, model: '' }));
      while (before.length && before[0].role !== 'user') before.shift();
      try { return await askOnce([`Ti si lični asistent u aplikaciji Pregled. Odgovori kratko, najviše četiri rečenice, ${inLanguage()}, bez oblikovanja teksta. Prilagodi odgovor onome što znaš o korisniku.`, commandRule(), aboutUser(mayShareDay())].filter(Boolean).join('\n\n'), text, before, false, onText, stop); }
      catch (e) { if (stop?.aborted) return ''; if (!settings.ollama.trim()) return tr`AI nije odgovorio. ${describe(e)}`; }
    }
    if (!settings.ollama.trim()) return tr('Tu komandu ne znam. Mogu alarm, vreme, obaveze, spisak za kupovinu, datume, vesti, kalkulator, YouTube, Gmail, GitHub i berzu. Za ostala pitanja uključi lični AI.');
    try { const m = await askModel(settings.ollama, text); return m.action ? await act(m.action) : m.answer || tr('Tu komandu ne znam.'); }
    catch (e) { if (e instanceof Error && e.message === 'adresa') return tr('Adresa računara u podešavanjima nije ispravna. Treba adresa iz tvoje mreže, na primer 192.168.1.5.'); return tr('Model na računaru se ne javlja. Proveri da li je Ollama uključena i da li ste na istoj mreži.'); }
  };
  /** Radnja koju je AI predložio, tek kad je korisnik potvrdi dugmetom. */
  const doIt = async (text: string) => { const a = understand(text, new Date(), dayKey(new Date())); try { return a ? await act(a) : tr('Tu komandu ne znam.'); } catch { return tr('Nije uspelo. Pokušaj ponovo.'); } };
  const nextUp = agenda(allEvents, tasks, today, true).find(r => !r.task?.done && r.time && r.at > now.getTime());
  const ideas = [...(nextUp ? [tr`Kako da se spremim za: ${nextUp.title}?`] : []), slot === 'vece' ? tr('Šta je važno za sutra?') : tr('Šta mi je danas najvažnije?'), tr('Predloži mi plan za slobodno vreme')];
  const later = events === null && calendarSupported ? connect : undefined;

  const tabs = TABS.filter(([k]) => k !== 'posao' || business), bar = tab === 'etcode' ? 'asistent' as const : tab, turn = useTurn(bar, settings.look.motion), glow = settings.look.glow === 'naglasak' ? accentOf(settings.look.accent).fill : null;
  if (!ready) return <View style={{ flex: 1, backgroundColor: C.ground }} />;
  if (!settings.started) return <><StatusBar style="light" /><Welcome start={start} lang={settings.lang} pick={lang => setSettings(s => ({ ...s, ...withLang(s, lang) }))} /></>;
  return (
    <KeyboardAvoidingView behavior="padding" enabled={tab !== 'etcode'} style={{ flex: 1, backgroundColor: C.ground }}>
      <StatusBar style={C.dark || (tab === 'vreme' && !below && !!weather) ? 'light' : 'dark'} />
      {tab === 'etcode' ? <Etcode navSpace={64 + navY - inset.bottom} />
      : tab === 'asistent' ? <Turn key="asistent" from={turn} style={{ flex: 1 }}><Assistant lines={lines} push={(me, text) => setLines(l => [...l.slice(-99), { id: (l.at(-1)?.id ?? 0) + 1, me, text, ...(!me && own.current && { own: true }) }])} cut={id => setLines(l => l.filter(q => q.id < id))} clear={() => { const had = lines; setLines([]); toastUndo(tr('Razgovor je obrisan.'), () => setLines(l => (l.length ? l : had))); }} run={command} act={doIt} ideas={ideas}
          name={settings.name} now={now} motion={settings.look.motion} glow={glow} ask={ask} asked={() => setAsk(null)} top={inset.top + 14} navSpace={navY + 78} typing={typing}
          signedIn={me.stage === 'prijavljen'} plus={plus} left={messagesLeft(me)} tool={t => (me.plan === 'free' ? setWin('planovi') : setTool(t))} account={() => setWin('nalog')} personal={() => setWin('licno')} etcode={() => (plus ? go('etcode') : setWin('planovi'))} /></Turn>
      : <ScrollView ref={scroll} onScroll={e => { const b = e.nativeEvent.contentOffset.y > 390; if (b !== below) setBelow(b); }} scrollEventThrottle={64} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingTop: tab === 'vreme' ? 0 : inset.top + 14, paddingBottom: navY + 100 }}
        refreshControl={<RefreshControl refreshing={Platform.OS === 'ios' ? pulled : busy} tintColor={C.accent} onRefresh={() => { setPulled(true); const all = [load(), health.refresh(), ...(tab === 'posao' ? [loadWork(), checkMail()] : []), ...(tab === 'vreme' && away ? [loadCity(away, true)] : [])]; void Promise.allSettled(all).then(() => setPulled(false)); }} colors={[C.ink]} progressBackgroundColor={C.lime} progressViewOffset={inset.top} />}>
        <Turn key={tab} from={turn}>
        {tab === 'pregled' && <Brief name={settings.name} place={settings.place.name} slot={slot} pick={k => setPicked(k === auto ? null : k)} now={now} isToday={isToday} day={day} rows={rows} cards={cards}
          news={news} newsFailed={failed.news} weatherFailed={failed.weather} stale={weather?.fetched} reload={() => { void load(); }} openNews={openNews} add={add} move={move} settings={() => setOpen(true)} alarm={alarmSupported ? () => setAlarmOpen(true) : undefined} mic={speechSupported ? () => talkTo({ mic: true }) : undefined} act={doIt} aiAuto={settings.aiAuto} work={<>{business && <PosaoCard work={work} box={inbox} now={now} open={() => go('posao')} />}{settings.cards.zdravlje && <HealthCard api={health} goal={settings.steps} open={() => setWin('zdravlje')} hide={() => setSettings(s => ({ ...s, cards: { ...s.cards, zdravlje: false } }))} />}</>} ring={at => { ring(at).then(toast); }} go={k => (k === 'datumi' ? openList('datumi') : go(k))} connect={later} demo={DEMO} motion={settings.look.motion} toggle={toggle} remove={remove} edit={edit} />}
        {tab === 'vreme' && <WeatherScreen aiAuto={settings.aiAuto} motion={settings.look.motion} key={away ? city : 'glavno'} w={away ? (shown!.w.days.length ? shown!.w : null) : weather} now={shown?.now ?? now} away={!!away} place={away?.name ?? settings.place.name} top={inset.top + 14} failed={away ? cityFailed : failed.weather} reload={() => (away ? loadCity(away, true) : load())}
          cities={[settings.place, ...settings.places].map(p => ({ id: placeKey(p), name: p.name, on: placeKey(p) === (away ? city : placeId), pick: () => { setCity(placeKey(p)); setCityFailed(false); if (placeKey(p) !== placeId) loadCity(p); } }))} add={() => setCities(true)}
          has={(d, r) => tasks.some(t => t.date === d.key && t.title === r.title)} remind={(d, r) => push({ ...r, date: d.key, done: false })} />}
        {tab === 'posao' && business && <Posao now={now} />}
        {tab === 'obaveze' && <Agenda act={doIt} aiAuto={settings.aiAuto} now={now} events={allEvents} tasks={tasks} add={add} shop={shop} setShop={setShop} dates={dates} addDate={addDate} editDate={setEditDate} view={list} setView={setList} connect={later} toggle={toggle} remove={remove} edit={edit} />}
        {tab === 'vesti' && <NewsScreen auto={settings.aiAuto} news={news} failed={failed.news} source={settings.source} setSource={source => setSettings(s => ({ ...s, source }))} open={openNews} />}
        </Turn>
      </ScrollView>}
      {tab !== 'etcode' && tab !== 'asistent' && <LinearGradient pointerEvents="none" colors={[`${C.ground}00`, `${C.ground}E6`, C.ground]} locations={[0, 0.6, 1]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: navY + 92 }} />}
      {tab !== 'asistent' && !typing && !(tab === 'etcode' && path !== '/') && <TabGlow h={navY + 124} accent={glow} motion={settings.look.motion} busy={busy} />}
      {tab !== 'etcode' && (tab !== 'vreme' || below || !weather) && <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: inset.top, backgroundColor: C.ground }} />}
      {!(tab === 'etcode' && (typing || path !== '/')) && <NavBar tabs={tabs.map(([id, l]) => ({ id, label: tr(l), icon: ICONS[id] }))} at={bar} go={go} width={width} bottom={navY} />}
      <Toasts bottom={navY + (tab === 'asistent' ? 206 : 78)} />
      <Lazy open={alarmOpen}>{() => <AlarmSheet open={alarmOpen} close={() => setAlarmOpen(false)} last={alarmAt} ring={ring} all={allAlarms} />}</Lazy>
      <Lazy open={!!editing}>{() => <TaskSheet task={editing} close={() => setEditing(null)} save={t => setTasks(ts => ts.map(q => (q.id === t.id ? t : q)))} remove={t => removeTask(t.id)} />}</Lazy>
      <Lazy open={!!editDate}>{() => <DateSheet value={editDate} close={() => setEditDate(null)} remove={d => { setDates(l => l.filter(q => q.id !== d.id)); toastUndo(tr`Obrisano: ${d.title}`, () => setDates(l => [...l, d])); }}
        save={d => (d.id ? setDates(l => l.map(q => (q.id === d.id ? d : q))) : addDate(d))} />}</Lazy>
      <Lazy open={cities}>{() => <PlaceSheet open={cities} close={() => setCities(false)} main={settings.place} saved={settings.places}
        add={p => { if (placeKey(p) !== placeId) setSettings(s => ({ ...s, places: [...s.places.filter(q => placeKey(q) !== placeKey(p)), p] })); setCity(placeKey(p)); if (placeKey(p) !== placeId) loadCity(p); }}
        remove={p => { setSettings(s => ({ ...s, places: s.places.filter(q => placeKey(q) !== placeKey(p)) })); setCityWx(({ [placeKey(p)]: _, ...c }) => c); }}
        setMain={p => { setSettings(s => ({ ...s, ...makeMain(p, s.place, s.places) })); setCity(null); }} />}</Lazy>
      <Lazy open={open}>{() => <SettingsSheet open={open} close={() => setOpen(false)} value={settings} set={setSettings} calendarOn={events !== null} connectCalendar={connect} email={me.stage === 'prijavljen' ? me.email : ''} show={w => { setOpen(false); setWin(w); }} health={health.state !== 'nema'} />}</Lazy>
      <Lazy open={win === 'nalog'}>{() => <AccountSheet open={win === 'nalog'} close={() => { setWin(null); setLinkNote(''); setFirst(false); }} plans={() => setWin('planovi')} privacy={() => { back.current = true; setWin('privatnost'); }} note={linkNote} first={first} value={settings} set={setSettings} />}</Lazy>
      <Lazy open={win === 'planovi'}>{() => <PlansSheet open={win === 'planovi'} close={() => setWin(null)} account={() => setWin('nalog')} />}</Lazy>
      <Lazy open={win === 'privatnost'}>{() => <PrivacySheet open={win === 'privatnost'} close={() => { setWin(back.current ? 'nalog' : null); back.current = false; }} />}</Lazy>
      <Lazy open={win === 'zdravlje'}>{() => <HealthSheet open={win === 'zdravlje'} close={() => setWin(null)} api={health} value={settings} set={setSettings} />}</Lazy>
      <Lazy open={!!tool}>{() => <ToolSheet tool={tool} pick={setTool} close={() => setTool(null)} week={week} />}</Lazy>
      <Lazy open={win === 'licno'}>{() => <PersonalSheet open={win === 'licno'} close={() => setWin(null)} value={settings} set={setSettings} account={() => setWin('nalog')} signedIn={me.stage === 'prijavljen'} />}</Lazy>
    </KeyboardAvoidingView>);
}

/** Koliko sadržaj ulazi sa strane: zdesna kad je nova kartica desno od stare. */
function useTurn(tab: string, motion: boolean) {
  const last = useRef(tab), from = useRef(0), at = (t: string) => TABS.findIndex(([k]) => k === t);
  if (last.current !== tab) { from.current = motion ? Math.sign(at(tab) - at(last.current)) * 26 : 0; last.current = tab; }
  return from.current;
}
