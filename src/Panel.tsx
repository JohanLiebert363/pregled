// Prozor asistenta sa widgeta: pitaš i pošalješ preko početnog ekrana, a aplikacija se ne otvara. Prikazuje ga PanelActivity (plugins/withPanel.js).
// Radi u istom programu kao aplikacija, pa su razgovor, obaveze i spisak zajednički (vidi useStored).
import { useFonts } from 'expo-font';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, DeviceEventEmitter, Keyboard, KeyboardAvoidingView, Linking, StyleSheet, useColorScheme, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { messagesLeft, startAccount, useAccount } from './account';
import { setHealthFacts } from './ai';
import { understand } from './assistant';
import { agenda, type CalEvent, dayKey, sameDay, slotFor, type Task, type Weather } from './brief';
import { commands } from './commands';
import { fetchEvents, fetchWeather } from './data';
import { dateEvents, type Special } from './dates';
import { load as loadAI, setPerson } from './etcode/state/store';
import { useKeyboard } from './etcode/screens/chat';
import { FONTS } from './fonts';
import { Greska } from './Greska';
import { setLang, tr } from './i18n';
import { accentOf, isDark } from './look';
import { person } from './osoba';
import { home, refreshOutside } from './outside';
import type { Habit } from './navike';
import { type Bill, billEvents } from './racuni';
import { NO_TRIPS, PUTOVANJA, tripEvents, type Trips } from './putovanja';
import { type Leave, leaveEvents, NO_LEAVE, ODMOR } from './odmor';
import { CASOVI, NO_SCHOOL, NO_SHIFTS, type School, type Shifts, SMENE, workEvents } from './smene';
import { setAlarm, setVoice } from './phone';
import { Pressable } from './press';
import { expand } from './repeat';
import { type Ask, Assistant, type Line } from './screens/Assistant';
import type { Buy } from './shop';
import { DEFAULTS, loadStored, type Settings, useStored } from './store';
import { applyTheme, useTheme } from './theme';
import { Turn } from './Turn';
import { useHealth } from './useHealth';
import { healthFacts } from './zdravlje';

/** `nacin`: pisi, govori ili upit. Stiže samo sa widgeta, jer Android ovaj prozor ne otvara drugim aplikacijama. */
type Props = { nacin?: string; upit?: string };
export default function Panel(p: Props) {
  const [ok, err] = useFonts(FONTS);
  return ok || err ? <SafeAreaProvider><Greska close={close}><Window {...p} /></Greska></SafeAreaProvider> : null;
}
const close = () => { Keyboard.dismiss(); BackHandler.exitApp(); }; // PanelActivity na ovo zatvara samo sebe
const open = (url: string) => { Linking.openURL(url).then(close, close); };

function Window({ nacin, upit }: Props) {
  const inset = useSafeAreaInsets(), typing = useKeyboard(), me = useAccount(), own = useRef(false), [now] = useState(() => new Date()), today = dayKey(now);
  const [settings, setSettings, r1] = useStored<Settings>('settings', DEFAULTS);
  setVoice(settings.glas); setLang(settings.lang);
  const [stored, setTasks, r2] = useStored<Task[]>('tasks', []), [wx, setWx, r3] = useStored<{ id: string; at: number; v: Weather } | null>('weather', null), [lines, setLines, r4] = useStored<Line[]>('razgovor', []);
  const [bills] = useStored<Bill[]>('racuni', []), [habits] = useStored<Habit[]>('navike', []), [dates, setDates, r5] = useStored<Special[]>('datumi', []), [shop, setShop, r6] = useStored<Buy[]>('kupovina', []), [, setAlarmAt, r7] = useStored<number | null>('alarm', null);
  const [shifts] = useStored<Shifts>(SMENE, NO_SHIFTS), [school] = useStored<School>(CASOVI, NO_SCHOOL), [travels] = useStored<Trips>(PUTOVANJA, NO_TRIPS), [leave] = useStored<Leave>(ODMOR, NO_LEAVE);
  const [events, setEvents] = useState<CalEvent[] | null>(null), ready = r1 && r2 && r3 && r4 && r5 && r6 && r7 && events !== null;
  const placeId = `${settings.place.lat},${settings.place.lon}`, weather = wx?.id === placeId ? wx.v : null;
  const tasks = useMemo(() => expand(stored, now), [stored, now]), allEvents = useMemo(() => [...(events ?? []), ...dateEvents(dates, now), ...billEvents(bills, now), ...workEvents(shifts, school, now), ...tripEvents(travels, now), ...leaveEvents(leave, now)], [events, dates, bills, shifts, school, travels, leave, now, settings.lang]);
  const health = useHealth(ready, settings.health, on => setSettings(s => ({ ...s, health: on })));

  // Temu i sve van aplikacije vodi glavni ekran, ako je napravljen. Ako nije, radi to ovaj prozor.
  const system = useColorScheme(), alone = useRef(!home.on).current, themed = useRef(false);
  if (ready && alone && !themed.current) { themed.current = true; applyTheme(isDark(settings.look.mode, { t: now.getTime(), sun: weather?.days.find(d => d.key === today), system, room: null }), settings.look.accent); }
  useTheme();
  useEffect(() => { void loadStored<CalEvent[]>('events', []).catch(() => []).then(e => setEvents(old => old ?? e)); fetchEvents(false).then(v => { if (v) setEvents(v); }).catch(() => {}); void loadAI(); startAccount(); }, []);
  useEffect(() => { if (r1 && r3 && !(wx?.id === placeId && sameDay(wx.at))) fetchWeather(settings.place).then(v => setWx({ id: placeId, at: Date.now(), v })).catch(e => console.warn('Nije učitano:', e instanceof Error ? e.message : String(e))); }, [r1, r3, placeId]);
  useEffect(() => { if (ready) setPerson(person(settings.name, settings.place.name, weather, events, tasks, now, dateEvents(dates, now))); }, [ready, settings, wx, events, tasks, dates]);
  useEffect(() => setHealthFacts(healthFacts(health.data, settings.steps)), [health.data, settings.steps]);
  useEffect(() => { if (!ready || home.on) return; const t = setTimeout(() => refreshOutside(settings, weather, allEvents, tasks, dates, bills, habits), 600); return () => clearTimeout(t); }, [ready, settings, wx, allEvents, tasks, dates]);
  // Tastatura nestane zajedno sa prozorom, pa glavni ekran ispod ne bi saznao da je spuštena.
  useEffect(() => () => { DeviceEventEmitter.emit('keyboardDidHide', { duration: 0, easing: 'keyboard', endCoordinates: { screenX: 0, screenY: 0, width: 0, height: 0 } }); }, []);
  useEffect(() => { if (r1 && !settings.started) open('pregled://pregled'); }, [r1, settings.started]); // aplikacija još nije podešena

  // Primer sa widgeta se šalje sam samo ako nešto pita. Onaj koji upisuje obavezu čeka u polju.
  const [ask, setAsk] = useState<Ask>(() => { const a = upit ? understand(upit, now, today) : null; return { n: 1, mic: nacin === 'govori', text: upit, send: a?.id === 'obaveze' || a?.id === 'vreme' }; });
  if (!ready || !settings.started) return null;

  const { command, doIt } = commands({ settings, lines, weather, allEvents, tasks, shop, dates, health: health.data, own, setShop,
    push: t => setTasks(l => [...l, { ...t, id: `${Date.now()}` }]), addDate: d => setDates(l => [...l, { ...d, id: `${Date.now()}` }]),
    ring: async at => { try { await setAlarm(at, tr('Pregled')); setAlarmAt(at); return tr`Alarm za ${new Date(at).toLocaleTimeString('sr', { hour: '2-digit', minute: '2-digit', hour12: false })} je poslat aplikaciji Sat.`; } catch { return tr('Aplikacija Sat nije primila alarm. Navij ga u njoj ručno.'); } },
    pickAlarm: () => tr('Reci i u koliko, na primer: probudi me sutra u 7.'), news: () => open('pregled://vesti'), tool: w => open(`pregled://${w}`) });
  const next = agenda(allEvents, tasks, today, true).find(r => !r.task?.done && r.time && r.at > now.getTime()), app = () => open('pregled://asistent');
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'flex-end', paddingTop: inset.top + 24 }}>
      <Pressable still onPress={close} style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel={tr('Zatvori')} />
      <Turn from={0} y={settings.look.motion ? 90 : 0} ms={260} style={{ flexShrink: 1, marginHorizontal: 8 }}>
        <Assistant panel={{ open: app, close }} lines={lines} push={(mine, text) => setLines(l => [...l.slice(-99), { id: (l.at(-1)?.id ?? 0) + 1, me: mine, text, ...(!mine && own.current && { own: true }) }])} cut={id => setLines(l => l.filter(q => q.id < id))} clear={() => {}} run={command} act={doIt}
          ideas={[...(next ? [tr`Kako da se spremim za: ${next.title}?`] : []), slotFor(now) === 'vece' ? tr('Šta je važno za sutra?') : tr('Šta mi je danas najvažnije?')]}
          name={settings.name} now={now} motion={settings.look.motion} glow={settings.look.glow === 'naglasak' ? accentOf(settings.look.accent).fill : null} ask={ask} asked={() => setAsk(null)} top={0} navSpace={0} typing={typing}
          signedIn={me.stage === 'prijavljen'} plus={me.plan !== 'free'} left={messagesLeft(me)} tool={app} account={app} personal={app} etcode={app} />
      </Turn>
      <View style={{ height: typing ? 8 : inset.bottom + 8 }} />
    </KeyboardAvoidingView>);
}
