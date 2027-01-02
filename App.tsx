import AsyncStorage from '@react-native-async-storage/async-storage';
import { isRunningInExpoGo } from 'expo';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { type ReactNode, ComponentRef, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AppState, BackHandler, Keyboard, KeyboardAvoidingView, Linking, LogBox, Platform, RefreshControl, ScrollView, useColorScheme, useWindowDimensions, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccountSheet } from './src/AccountSheet';
import { BACK, explain, messagesLeft, openLink, startAccount, useAccount } from './src/account';
import { setHealthFacts, setMailFacts } from './src/ai';
import { HealthCard, HealthSheet } from './src/Health';
import { useHealth } from './src/useHealth';
import { healthFacts } from './src/zdravlje';
import { sendNotes } from './src/dojave';
import { CIKLUS, type Cycle, NO_CYCLE } from './src/ciklus';
import { CiklusSheet } from './src/CiklusSheet';
import { HOROSKOP, NO_SIGN } from './src/horoskop';
import { HoroskopSheet } from './src/HoroskopSheet';
import { type Food, HRANA, NO_FOOD } from './src/hrana';
import { HranaSheet } from './src/HranaSheet';
import { type Debts, DUGOVI, NO_DEBTS } from './src/dugovi';
import { DugoviSheet } from './src/DugoviSheet';
import { type Decks, KARTICE, NO_DECKS } from './src/kartice';
import { KarticeSheet } from './src/KarticeSheet';
import { MATRICA, type Matrix, NO_MATRIX } from './src/liste';
import { MatricaSheet } from './src/MatricaSheet';
import { type Fasts, NO_FASTS, POST } from './src/post';
import { PostSheet } from './src/PostSheet';
import { CasoviSheet } from './src/CasoviSheet';
import { MENI, type Menu, NO_MENU } from './src/meni';
import { MeniSheet } from './src/MeniSheet';
import { NO_THINGS, POSLEDNJI, type Things } from './src/poslednji';
import { PoslednjiSheet } from './src/PoslednjiSheet';
import { CASOVI, NO_SCHOOL, NO_SHIFTS, type School, type Shifts, SMENE, workEvents } from './src/smene';
import { SmeneSheet } from './src/SmeneSheet';
import { SpremnostSheet } from './src/SpremnostSheet';
import { TrkaSheet } from './src/TrkaSheet';
import { Greska } from './src/Greska';
import { GlasSheet } from './src/GlasSheet';
import { MailCard, PostaSheet } from './src/Posta';
import { mailFacts } from './src/rezime';
import { showMail } from './src/rezimeWidget';
import { PersonalSheet } from './src/PersonalSheet';
import { PlansSheet } from './src/PlansSheet';
import { watchPurchases } from './src/kupovina';
import { watchInvite } from './src/pozivnica';
import { MestoCard, useAskNotify } from './src/PrviDan';
import { PrivacySheet, UsloviSheet } from './src/PrivacySheet';
import { ToolSheet, type ToolId } from './src/ToolSheet';
import { CiljSheet } from './src/CiljSheet';
import { IzvestajSheet, reportLine } from './src/IzvestajSheet';
import { SloziSheet } from './src/SloziSheet';
import { KrajSheet } from './src/KrajSheet';
import { KEEP, settle, unsettle } from './src/kraj';
import { IzvodSheet } from './src/IzvodSheet';
import { LATEST, newsWait } from './src/novosti';
import { NovostiSheet } from './src/NovostiSheet';
import { NavikaSheet } from './src/NavikaSheet';
import { SabloniSheet } from './src/SabloniSheet';
import { DnevnikCard, DnevnikSheet } from './src/DnevnikSheet';
import { type Journal, JOURNAL } from './src/dnevnik';
import { toggleStep } from './src/koraci';
import { TraziSheet } from './src/TraziSheet';
import type { Hit, Pile } from './src/trazi';
import { counting, NO_WATER, VODA, type Water } from './src/voda';
import { VodaCard, VodaSheet } from './src/VodaSheet';
import { MOST_NOTES, ZAPISI, type Zapis } from './src/zapisi';
import { Notes, ZapisSheet } from './src/ZapisSheet';
import { FokusCard, FokusSheet, useFokus } from './src/FokusSheet';
import { dropSpend, LimitSheet, SpendCard, Spends, SpendSheet } from './src/Troskovi';
import { addSpend, billSpend, catOf, homeCur, MOST, type Spend, SPENDS } from './src/troskovi';
import { award, broken, EMPTY, POENI, pointsOn, revive, type Score, streakOf, toCelebrate } from './src/poeni';
import { NizCard, NizSheet, Proslava } from './src/NizSheet';
import { type History, record, reportDue, weekOf } from './src/istorija';
import { FIRST, type Saved, TRIES, worth } from './src/slozi';
import { useNotes } from './src/useNotes';
import { loadWork, openWork, useWork } from './src/posaoData';
import { checkMail, openInbox, useInbox } from './src/posta';
import { AlarmSheet } from './src/AlarmSheet';
import { clock } from './src/assistant';
import { addDays, agenda, atTime, CalEvent, dayKey, dayName, feed, hhmm, parseTask, Row, sameDay, slotFor, targetDate, Task, Weather, word } from './src/brief';
import { apart, MOVED, cityTime, makeMain, placeKey } from './src/city';
import { type Special, dateEvents, isSpecial, parseSpecial, tidyDates } from './src/dates';
import { DateSheet } from './src/DateSheet';
import { PlaceSheet } from './src/PlaceSheet';
import { addItems, type Buy } from './src/shop';
import { SelidbaSheet } from './src/SelidbaSheet';
import { type Source, UvozSheet } from './src/UvozSheet';
import { setShortcuts, takeShared } from './src/telefon';
import { accentOf, isDark, widgetLook } from './src/look';
import { useRoomDark } from './src/light';
import { TabGlow } from './src/Glow';
import { NASLOV, Naslov } from './src/Naslov';
import { NavBar } from './src/NavBar';
import { commands, noted } from './src/commands';
import { refreshTools } from './src/alatiWidgetStore';
import { home, refreshOutside } from './src/outside';
import { LinearGradient } from 'expo-linear-gradient';
import { allowMotion, allowPoints, Party } from './src/motion';
import { Turn } from './src/Turn';
import { startBackground } from './src/background';
import { calendarSupported, fetchEvents, fetchNews, fetchWeather, myPlace, News, type Place } from './src/data';
import { Dodaci, PEOPLE, Vazno } from './src/Dodaci';
import type { Person } from './src/sadrzaj';
import { useSinhro } from './src/useSinhro';
import { SadrzajSheet } from './src/SadrzajSheet';
import { PodsetniciSheet } from './src/PodsetniciSheet';
import { findTrip, plans, wanted, warnings } from './src/sadrzaj';
import { DEMO, demoEvents, demoNews, demoTasks, demoWeather } from './src/demo';
import { Etcode } from './src/etcode/Etcode';
import { router, usePath } from './src/etcode/router';
import { useKeyboard } from './src/etcode/screens/chat';
import { load as loadAI, setPerson } from './src/etcode/state/store';
import { FONTS } from './src/fonts';
import { Lazy } from './src/Lazy';
import { BASTA, DANAS, type Facts, FRESH, type Garden, SEED, type Today, topOf, water as waterPlant } from './src/danas';
import { DanasCard, DanasSheet } from './src/DanasSheet';
import { behind, blocksOf, clashes, undo } from './src/raspored';
import { RasporedSheet } from './src/RasporedSheet';
import { ENERGIJA, type Energy, NO_ENERGY } from './src/energija';
import { EnergijaSheet } from './src/EnergijaSheet';
import { type Coffee, KOFEIN, NO_COFFEE } from './src/kofein';
import { KofeinSheet } from './src/KofeinSheet';
import { LEKOVI, NO_PILLS, type Pills } from './src/lekovi';
import { LekoviCard, LekoviSheet } from './src/LekoviSheet';
import { type Log, NO_LOG, TRENING } from './src/trening';
import { TreningSheet } from './src/TreningSheet';
import { CILJEVI, type Goal } from './src/ciljevi';
import { CiljeviSheet } from './src/CiljeviSheet';
import { BROJACI, type Counter } from './src/brojaci';
import { BrojaciCard, BrojaciSheet } from './src/BrojaciSheet';
import { type Best, IGRE, NO_BEST } from './src/igre';
import { IgreSheet } from './src/IgreSheet';
import { MapaSheet } from './src/MapaSheet';
import { PoMeriSheet } from './src/PoMeriSheet';
import { AlatiSheet } from './src/AlatiSheet';
import { lately, launcher, NO_PINS, PINS, NO_TRIED, PROBANO, SKORIJE, waiting } from './src/alati';
import { timerEnd } from './src/notify';
import { CekaCard } from './src/CekaCard';
import { NO_ROUTINES, type Routines, RUTINE } from './src/rutine';
import { RutineSheet } from './src/RutineSheet';
import { type All, type Won, ZNACKE } from './src/godina';
import { GodinaSheet } from './src/GodinaSheet';
import { ZnackeSheet } from './src/ZnackeSheet';
import { NO_SUBS, PRETPLATE, type Subs } from './src/pretplate';
import { PretplateSheet } from './src/PretplateSheet';
import { MereSheet } from './src/MereSheet';
import { NEDELJA, type Weeks } from './src/nedelja';
import { NedeljaSheet } from './src/NedeljaSheet';
import { MERENJA, NO_READINGS, type Readings } from './src/merenja';
import { MerenjaSheet } from './src/MerenjaSheet';
import { type Gifts, NO_GIFTS, POKLONI } from './src/pokloni';
import { PokloniSheet } from './src/PokloniSheet';
import { NO_TRIPS as NO_TRAVELS, PUTOVANJA, tripEvents, type Trips as Travels } from './src/putovanja';
import { PutovanjaSheet } from './src/PutovanjaSheet';
import { type Home, KUCNI, NO_HOME } from './src/kucni';
import { type Clubs, type Codes, KLUB, NO_CLUBS, NO_CODES, QR } from './src/kodovi';
import { addSomeday, applyTo, dropSomeday, JEDNOM, NO_SOMEDAY, revert, type Someday, toTask } from './src/vise';
import { BEZ, NO_QUITS, type Quits } from './src/bez';
import { BezSheet } from './src/BezSheet';
import { takeTaps } from './src/alatiWidgetStore';
import { onWidgetTap } from './src/widget';
import { KASNIJE, type Later, NO_LATER, pressOf } from './src/dugmad';
import { press } from './src/dugmadStore';
import { KrugSheet } from './src/KrugSheet';
import { NO_SMARTS, PAMETNE, type Smarts } from './src/filteri';
import { NapoljuSheet } from './src/NapoljuSheet';
import { SlobodanSheet } from './src/SlobodanSheet';
import type { BlockId } from './src/redosled';
import { PametneSheet } from './src/PametneSheet';
import { PozajmljenoSheet } from './src/PozajmljenoSheet';
import { type Circle, KRUG, NO_CIRCLE } from './src/krug';
import { type Lents, NO_LENTS, POZAJMLJENO } from './src/pozajmljeno';
import { BILJKE, NO_PLANTS, type Plants } from './src/biljke';
import { BiljkeSheet } from './src/BiljkeSheet';
import { addIncome, type Incomes, NO_INCOMES, PRIHODI } from './src/bilans';
import { BilansSheet } from './src/BilansSheet';
import { UporediSheet } from './src/UporediSheet';
import { type Church, CRKVA, NO_CHURCH } from './src/crkva';
import { CrkvaSheet } from './src/CrkvaSheet';
import { RodjendaniSheet } from './src/RodjendaniSheet';
import { IzvozSheet } from './src/IzvozSheet';
import { ViseSheet } from './src/ViseSheet';
import { JednomSheet } from './src/JednomSheet';
import { NO_TIMES, PROJEKTI, type Times } from './src/projekti';
import { ProjektiSheet } from './src/ProjektiSheet';
import { type Body, NO_BODY, TELO } from './src/telo';
import { TeloSheet } from './src/TeloSheet';
import { BROJILA, type Meters, NO_METERS } from './src/brojila';
import { BrojilaSheet } from './src/BrojilaSheet';
import { NO_PAY, type Pay, PLATA } from './src/plata';
import { KUPLJENO } from './src/police';
import { PlataSheet } from './src/PlataSheet';
import { KlubSheet } from './src/KlubSheet';
import { QrSheet } from './src/QrSheet';
import { KucniSheet } from './src/KucniSheet';
import { SadSheet } from './src/SadSheet';
import { NO_WORK, RADNO, type Work as Hours } from './src/radno';
import { RadnoSheet } from './src/RadnoSheet';
import { DOKUMENTA, NO_PAPERS, type Papers } from './src/dokumenta';
import { DokumentaSheet } from './src/DokumentaSheet';
import { type Leave, leaveEvents, NO_LEAVE, ODMOR } from './src/odmor';
import { NO_PARTIES, type Parties, PROSLAVA } from './src/proslava';
import { ProslavaSheet } from './src/ProslavaSheet';
import { type Boards, NO_BOARDS, TABLA } from './src/tabla';
import { TablaSheet } from './src/TablaSheet';
import { OdmorSheet } from './src/OdmorSheet';
import { HITNO, NO_URGENT, type Urgent } from './src/hitno';
import { HitnoSheet } from './src/HitnoSheet';
import { NO_WORLD, SVET, type World } from './src/svet';
import { SvetSheet } from './src/SvetSheet';
import { BEBA, type Baby, NO_BABY } from './src/beba';
import { BebaSheet } from './src/BebaSheet';
import { LJUBIMCI, NO_PETS, type Pets } from './src/ljubimci';
import { LjubimciSheet } from './src/LjubimciSheet';
import { MojiCard } from './src/MojiCard';
import { KREDIT, type Loans, NO_LOANS } from './src/kredit';
import { KreditSheet } from './src/KreditSheet';
import { NO_SAVERS, type Savers, STEDNJA } from './src/stednja';
import { StednjaSheet } from './src/StednjaSheet';
import { MesecSheet } from './src/MesecSheet';
import { type Grades, NO_GRADES, OCENE } from './src/ocene';
import { OceneSheet } from './src/OceneSheet';
import { NO_WHEELS, ODLUKA, type Wheels } from './src/odluka';
import { OdlukaSheet } from './src/OdlukaSheet';
import { NO_PANTRY, OSTAVA, type Pantry } from './src/ostava';
import { OstavaSheet } from './src/OstavaSheet';
import { type Letters, NO_LETTERS, PISMO } from './src/pismo';
import { PismoSheet } from './src/PismoSheet';
import { UradjenoSheet } from './src/UradjenoSheet';
import { GLEDAM, NO_TITLES, type Titles } from './src/gledam';
import { GledamSheet } from './src/GledamSheet';
import { type Challenges, IZAZOVI, NO_CHALLENGES } from './src/izazovi';
import { IzazoviSheet } from './src/IzazoviSheet';
import { NO_TIMERS, TAJMERI, type Timers } from './src/tajmeri';
import { TajmeriSheet } from './src/TajmeriSheet';
import { NO_WISHES, type Wishes, ZELJE } from './src/zelje';
import { ZeljeSheet } from './src/ZeljeSheet';
import { AUTO, type Car, NO_CAR } from './src/auto';
import { AutoSheet } from './src/AutoSheet';
import { type Breaths, DISANJE, NO_BREATHS } from './src/disanje';
import { DisanjeSheet } from './src/DisanjeSheet';
import { GARANCIJE, NO_WARRANTIES, type Warranties } from './src/garancije';
import { GarancijeSheet } from './src/GarancijeSheet';
import { NO_TRIPS, PAKOVANJE, type Trips } from './src/pak';
import { PakSheet } from './src/PakSheet';
import { entries } from './src/upis';
import { lengthOf } from './src/slozi';
import { todayFocus } from './src/fokus';
import { glasses } from './src/voda';
import { person } from './src/osoba';
import { alarmSupported, hush, say, setAlarm, setVoice, showAlarms } from './src/phone';
import { spoken } from './src/jutro';
import { doneOn, dueOn, type Habit } from './src/navike';
import { type Bill, billEvents, dueSoon, pay } from './src/racuni';
import { BillSheet } from './src/BillSheet';
import type { Ping } from './src/dogovor';
import { freshOffers, freshPings, type Offer, OFFERS, PINGS, taskOf } from './src/poruke';
import { openMap, PorukeCard, PorukeSheet, useNewNotes } from './src/PorukeSheet';
import { BillRow, HabitRow } from './src/screens/Lists';
import { Card, Heading, Lime, s as ui } from './src/ui';
import { Agenda, type ListView, type ProWin } from './src/screens/Agenda';
import { type Ask, Assistant, type Line } from './src/screens/Assistant';
import { Brief } from './src/screens/Brief';
import { Posao, PosaoCard } from './src/screens/Posao';
import { NewsScreen } from './src/screens/News';
import { WeatherScreen } from './src/screens/Weather';
import { Welcome } from './src/screens/Welcome';
import { baseId, expand, onlyDay, skipDay, tidy, toggleTask } from './src/repeat';
import { SettingsSheet } from './src/SettingsSheet';
import { cleanText } from './src/unos';
import { change, DEFAULTS, loadStored, preload, Settings, trouble, useStored, withLang } from './src/store';
import { TaskSheet } from './src/TaskSheet';
import { speechSupported } from './src/listen';
import { Toasts, toast, toastUndo } from './src/toast';
import { spreadTheme } from './src/spread';
import { applyTheme, C, Slot, useTheme } from './src/theme';
import { plural, setLang, tr } from './src/i18n';

if (isRunningInExpoGo()) LogBox.ignoreAllLogs(); // poruke za programera inače pokriju donju traku, pa dugmad ne reaguju
SplashScreen.preventAutoHideAsync().catch(() => {});
const TABS = [['pregled', 'Pregled'], ['vreme', 'Vreme'], ['asistent', 'Asistent'], ['obaveze', 'Obaveze'], ['vesti', 'Vesti'], ['posao', 'Posao']] as const;
const ICONS = { pregled: 'pregled', vreme: 'vreme', asistent: 'iskra', obaveze: 'obaveze', vesti: 'vesti', posao: 'posao' } as const;
type Tab = (typeof TABS)[number][0] | 'etcode'; // Etcode je deo pretplate, otvara se iz asistenta
type Cached<T> = { id: string; at: number; v: T } | null;

/** Kreće dok se ostatak još učitava, pa prvi ekran odmah ima podatke. */
const saved = preload(['settings', 'tasks', 'weather', 'news', 'alarm', 'razgovor', 'datumi', 'kupovina', 'gradovi', 'ai-rezime', 'navike', 'racuni', 'istorija', 'fokus', POZAJMLJENO, PAMETNE, KRUG, KASNIJE, DANAS, BASTA, ENERGIJA, LEKOVI, BROJACI, CILJEVI, TRENING, HRANA, OFFERS, PINGS, 'slozi', SPENDS, JOURNAL, POENI, ZAPISI, VODA, ODMOR, PROBANO, KUPLJENO, PLATA, BROJILA, PROJEKTI, TELO, JEDNOM, CRKVA, PRIHODI, BILJKE, BEZ, KLUB, QR, TABLA, PROSLAVA, KOFEIN, IGRE, SMENE, CASOVI, MENI, POSLEDNJI, PINS, BEBA, LJUBIMCI, DOKUMENTA, HITNO, SVET, KREDIT, RADNO, STEDNJA, KUCNI, PUTOVANJA, POKLONI, MERENJA, PAKOVANJE, AUTO, GARANCIJE, DISANJE, IZAZOVI, TAJMERI, ZELJE, GLEDAM, OSTAVA, OCENE, PISMO, ODLUKA, RUTINE, ZNACKE, PRETPLATE, NEDELJA, SKORIJE, MATRICA, DUGOVI, KARTICE, POST, HOROSKOP, CIKLUS, PEOPLE]);
/** Predlog iz poruke postaje obaveza, sa kartice ili iz obaveštenja. */
async function acceptOffer(id: string) {
  let o: Offer | undefined;
  await change<Offer[]>(OFFERS, [], l => { o = l.find(q => q.id === id); return o ? l.filter(q => q.id !== id) : l; });
  if (o) { const t = taskOf(o); await change<Task[]>('tasks', [], ts => [...ts, t]); }
}

/** Android pamti poslednji link i posle „Pokušaj ponovo”, pa bi ekran koji je zbog njega pao padao iznova. */
let opened = false;
export default function App() {
  const [ok, err] = useFonts(FONTS), [read, setRead] = useState(false);
  useEffect(() => { home.on = true; return () => { home.on = false; }; }, []);
  useEffect(() => { void saved.then(() => setRead(true)); }, []);
  if (!read || (!ok && !err)) return null;
  return <SafeAreaProvider style={{ backgroundColor: C.ground }}><Greska><Home /></Greska></SafeAreaProvider>;
}

function Home() {
  const inset = useSafeAreaInsets(), head = inset.top + NASLOV, navY = Platform.OS === 'ios' ? Math.max(inset.bottom - 10, 14) : inset.bottom + 16; // traka: na iPhone-u bliže donjoj crti
  const [settings, setSettings, r1] = useStored<Settings>('settings', DEFAULTS);
  useEffect(() => { trouble.tell = () => toast(tr('Promena nije sačuvana. Oslobodi prostor na telefonu, pa ponovo otvori aplikaciju.')); return () => { trouble.tell = () => {}; }; }, []);
  setVoice(settings.glas); setLang(settings.lang); // pre crtanja, jer se tekst prevodi dok se crta
  const [stored, setTasks, r2] = useStored<Task[]>('tasks', DEMO ? demoTasks() : []);
  const [wx, setWx, r3] = useStored<Cached<Weather>>('weather', null);
  const [nw, setNw, r4] = useStored<Cached<News[]>>('news', null);
  const [alarmAt, setAlarmAt, r5] = useStored<number | null>('alarm', null);
  const [lines, setLines, r6] = useStored<Line[]>('razgovor', []);
  const [dates, setDates, r7] = useStored<Special[]>('datumi', []);
  const [shop, setShop, r8] = useStored<Buy[]>('kupovina', []);
  const [cityWx, setCityWx, r9] = useStored<Record<string, Cached<Weather>>>('gradovi', {});
  const [habits, setHabits, r10] = useStored<Habit[]>('navike', []), [bills, setBills, r11] = useStored<Bill[]>('racuni', []), [offers, setOffers] = useStored<Offer[]>(OFFERS, []), [pings, setPings] = useStored<Ping[]>(PINGS, []), [bill, setBill] = useState<Bill | null>(null);
  const [planned] = useStored<Saved>('slozi', FIRST), [past, setPast, r12] = useStored<History>('istorija', {});
  const [spends, setSpends, r13] = useStored<Spend[]>(SPENDS, []), [journal, setJournal, r14] = useStored<Journal>(JOURNAL, {}), [spend, setSpend] = useState<Spend | null>(null);
  const [source, setSource] = useState<Source | null>(null), photo = useCallback(() => { setSource(q => ({ n: (q?.n ?? 0) + 1 })); setWin('uvoz'); }, []);
  const [score, setScore, r15] = useStored<Score>(POENI, EMPTY);
  const [notes, setNotes, r16] = useStored<Zapis[]>(ZAPISI, []), [water, setWater, r17] = useStored<Water>(VODA, NO_WATER), [note, setNote] = useState<Zapis | null>(null), [diaryDay, setDiaryDay] = useState<string>(), [habit, setHabit] = useState<Habit | null>(null);
  const [mine3, setMine3, r18] = useStored<Today>(DANAS, FRESH), [garden, setGarden, r19] = useStored<Garden>(BASTA, SEED), [energy, setEnergy, r20] = useStored<Energy>(ENERGIJA, NO_ENERGY), [pills, setPills, r21] = useStored<Pills>(LEKOVI, NO_PILLS), [counters, setCounters, r22] = useStored<Counter[]>(BROJACI, []), [aims, setAims, r23] = useStored<Goal[]>(CILJEVI, []), [gym, setGym, r24] = useStored<Log>(TRENING, NO_LOG), [coffee, setCoffee] = useStored<Coffee>(KOFEIN, NO_COFFEE), [best, setBest] = useStored<Best>(IGRE, NO_BEST);
  const ready = r18 && r19 && r20 && r21 && r22 && r23 && r24 && r16 && r17 && r15 && r12 && r13 && r14 && r10 && r11 && r1 && r2 && r3 && r4 && r5 && r6 && r7 && r8 && r9;
  const [shifts, setShifts] = useStored<Shifts>(SMENE, NO_SHIFTS), [school, setSchool] = useStored<School>(CASOVI, NO_SCHOOL), [menu, setMenu] = useStored<Menu>(MENI, NO_MENU), [things, setThings] = useStored<Things>(POSLEDNJI, NO_THINGS);
  const [{ l: pins }, setPinned] = useStored<{ l: ProWin[] }>(PINS, NO_PINS);
  const [snoozed] = useStored<Later>(KASNIJE, NO_LATER);
  const [lents, setLents] = useStored<Lents>(POZAJMLJENO, NO_LENTS), [circle, setCircle] = useStored<Circle>(KRUG, NO_CIRCLE), [smarts, setSmarts] = useStored<Smarts>(PAMETNE, NO_SMARTS), [smart, setSmart] = useState('');
  const [plants, setPlants] = useStored<Plants>(BILJKE, NO_PLANTS), [quits, setQuits] = useStored<Quits>(BEZ, NO_QUITS);
  const [incomes, setIncomes] = useStored<Incomes>(PRIHODI, NO_INCOMES);
  const [church, setChurch] = useStored<Church>(CRKVA, NO_CHURCH);
  const [someday, setSomeday] = useStored<Someday>(JEDNOM, NO_SOMEDAY);
  const [times, setTimes] = useStored<Times>(PROJEKTI, NO_TIMES), [body, setBody] = useStored<Body>(TELO, NO_BODY);
  const [baby, setBaby] = useStored<Baby>(BEBA, NO_BABY), [pets, setPets] = useStored<Pets>(LJUBIMCI, NO_PETS), [papers, setPapers] = useStored<Papers>(DOKUMENTA, NO_PAPERS), [leave, setLeave] = useStored<Leave>(ODMOR, NO_LEAVE), [wage, setWage] = useStored<Pay>(PLATA, NO_PAY), [meters, setMeters] = useStored<Meters>(BROJILA, NO_METERS), [tried, setTried] = useStored<{ l: ProWin[] }>(PROBANO, NO_TRIED), [clubs, setClubs] = useStored<Clubs>(KLUB, NO_CLUBS), [codes, setCodes] = useStored<Codes>(QR, NO_CODES), [boards, setBoards] = useStored<Boards>(TABLA, NO_BOARDS), [parties, setParties] = useStored<Parties>(PROSLAVA, NO_PARTIES), [urgent, setUrgent] = useStored<Urgent>(HITNO, NO_URGENT), [world, setWorld] = useStored<World>(SVET, NO_WORLD), [loans, setLoans] = useStored<Loans>(KREDIT, NO_LOANS), [hours, setHours] = useStored<Hours>(RADNO, NO_WORK), [savers, setSavers] = useStored<Savers>(STEDNJA, NO_SAVERS), [house, setHouse] = useStored<Home>(KUCNI, NO_HOME), [travels, setTravels] = useStored<Travels>(PUTOVANJA, NO_TRAVELS), [gifts, setGifts] = useStored<Gifts>(POKLONI, NO_GIFTS), [readings, setReadings] = useStored<Readings>(MERENJA, NO_READINGS);
  const [trips, setTrips] = useStored<Trips>(PAKOVANJE, NO_TRIPS), [car, setCar] = useStored<Car>(AUTO, NO_CAR), [warranties, setWarranties] = useStored<Warranties>(GARANCIJE, NO_WARRANTIES), [breaths, setBreaths] = useStored<Breaths>(DISANJE, NO_BREATHS);
  const [challenges, setChallenges] = useStored<Challenges>(IZAZOVI, NO_CHALLENGES), [timers, setTimers] = useStored<Timers>(TAJMERI, NO_TIMERS), [wishes, setWishes] = useStored<Wishes>(ZELJE, NO_WISHES), [titles, setTitles] = useStored<Titles>(GLEDAM, NO_TITLES);
  const [pantry, setPantry] = useStored<Pantry>(OSTAVA, NO_PANTRY), [grades, setGrades] = useStored<Grades>(OCENE, NO_GRADES), [letters, setLetters] = useStored<Letters>(PISMO, NO_LETTERS), [wheels, setWheels] = useStored<Wheels>(ODLUKA, NO_WHEELS), [routines, setRoutines] = useStored<Routines>(RUTINE, NO_ROUTINES), [won, setWon] = useStored<Won>(ZNACKE, {}), [subs, setSubs] = useStored<Subs>(PRETPLATE, NO_SUBS), [weeks, setWeeks] = useStored<Weeks>(NEDELJA, {}), [recent, setRecent] = useStored<ProWin[]>(SKORIJE, []);
  const [matrix, setMatrix] = useStored<Matrix>(MATRICA, NO_MATRIX), [debts, setDebts] = useStored<Debts>(DUGOVI, NO_DEBTS), [decks, setDecks] = useStored<Decks>(KARTICE, NO_DECKS), [fasts, setFasts] = useStored<Fasts>(POST, NO_FASTS);
  const [star, setStar] = useStored<typeof NO_SIGN>(HOROSKOP, NO_SIGN), [cycle, setCycle] = useStored<Cycle>(CIKLUS, NO_CYCLE), [food, setFood] = useStored<Food>(HRANA, NO_FOOD);
  const [alarmOpen, setAlarmOpen] = useState(false);
  const [events, setEvents] = useState<CalEvent[] | null>(DEMO ? demoEvents() : null);
  const [now, setNow] = useState(() => new Date());
  const [picked, setPicked] = useState<Slot | null>(null);
  const [busy, setBusy] = useState(false), [pulled, setPulled] = useState(false), [failed, setFailed] = useState({ weather: false, news: false });
  const [open, setOpen] = useState(false), [tab, setTab] = useState<Tab>('pregled');
  const [editDate, setEditDate] = useState<Special | null>(null), [list, setList] = useState<ListView>('obaveze'), [write, setWrite] = useState(0);
  useEffect(() => { if (!write) return; const t = setTimeout(() => setWrite(0), 1500); return () => clearTimeout(t); }, [write]); // povratak na karticu ne otvara tastaturu
  const [city, setCity] = useState<string | null>(null), [cityFailed, setCityFailed] = useState(false), [cities, setCities] = useState<boolean | 'glavno'>(false); // glavno: bira se mesto za prognozu, sa kartice pri prvom otvaranju
  const [editing, setEditing] = useState<Task | null>(null), [editDay, setEditDay] = useState<string>();
  const today = dayKey(now), tasks = useMemo(() => expand(stored, new Date()), [stored, today]);
  const [redo, setRedo] = useState(0), path = usePath(), typing = useKeyboard();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null), { width } = useWindowDimensions();
  const me = useAccount(), plus = me.plan !== 'free' || !!process.env.EXPO_PUBLIC_PROBA, business = me.plan === 'business', member = me.plan !== 'free';
  const work = useWork(), inbox = useInbox(), [tool, setTool] = useState<ToolId | null>(null);
  const [ask, setAsk] = useState<Ask>(null), talkTo = useCallback((a: { mic?: boolean; text?: string }) => { go('asistent'); setAsk(q => ({ n: (q?.n ?? 0) + 1, ...a })); }, []);
  const [win, setWin] = useState<'nalog' | 'planovi' | 'licno' | 'privatnost' | 'uslovi' | 'zdravlje' | 'poruke' | 'uvoz' | 'sadrzaj' | 'podsetnici' | 'glas' | 'posta' | 'limit' | 'trazi' | ProWin | null>(null), [linkNote, setLinkNote] = useState(''), [boom, setBoom] = useState(false), back = useRef<'nalog' | 'planovi' | 'privatnost' | null>(null); // politika i uslovi se vraćaju na prozor iz kog su otvoreni
  const read = (w: 'privatnost' | 'uslovi', from: 'nalog' | 'planovi' | 'privatnost') => { back.current = from; setWin(w); }, unread = () => { setWin(back.current); back.current = null; };
  const go = useCallback((t: Tab) => { Keyboard.dismiss(); setTab(t); scroll.current?.scrollTo({ y: 0, animated: false }); setBelow(false); }, []);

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
    if (DEMO || (!force && have && sameDay(have.at))) return;
    setCityFailed(false);
    const save = (v: Weather) => setCityWx(c => ({ ...c, [id]: { id, at: Date.now(), v } }));
    try { save(await fetchWeather(p)); } catch { if (process.env.EXPO_PUBLIC_PROBA) save(demoWeather()); else setCityFailed(true); }
  }, [cityWx]);
  const other = useRef(() => {}); other.current = () => { if (away && tab === 'vreme') void loadCity(away); };
  const shown = away ? cityTime(DEMO ? demoWeather() : cityWx[placeKey(away)]?.v ?? { fetched: 0, days: [] }, now) : null;
  const allEvents = useMemo(() => [...(events ?? []), ...dateEvents(dates, new Date()), ...billEvents(bills, new Date()), ...workEvents(shifts, school, new Date()), ...tripEvents(travels, new Date()), ...leaveEvents(leave, new Date())], [events, dates, bills, shifts, school, travels, leave, today, settings.lang]);
  const allNews = DEMO ? demoNews() : nw?.id === settings.source ? nw.v : null, news = useMemo(() => allNews && wanted(allNews, settings.bez), [nw, settings.source, settings.bez, settings.lang]);
  const run = useRef(0), tries = useRef(0);

  const have = useRef({ wx, nw }); have.current = { wx, nw };
  const asking = useRef<{ id: string; v: Promise<Weather> } | null>(null);
  /** Povratak u aplikaciju novog dana traži prognozu sa dva mesta u kodu, pa oba čekaju isti odgovor. */
  const forecast = (force: boolean) => {
    if (!force && asking.current?.id === placeId) return asking.current.v;
    const q = asking.current = { id: placeId, v: fetchWeather(settings.place) }, done = () => { if (asking.current === q) asking.current = null; };
    q.v.then(done, done); return q.v;
  };
  /** Svaki deo se prikaže čim stigne. Bez `force` se ono što je sveže ne traži ponovo. */
  const load = useCallback(async (force = true) => {
    if (DEMO) return;
    const id = ++run.current, live = () => id === run.current, { wx, nw } = have.current, mineW = wx?.id === placeId ? wx : null, mineN = nw?.id === settings.source ? nw : null;
    const fresh = (c: Cached<unknown>, min: number) => !force && !!c && Math.abs(Date.now() - c.at) < min * 60e3;
    setNow(new Date()); if (force || !mineW || !mineN) setBusy(true);
    const put = (v: Weather) => { if (live()) setWx({ id: placeId, at: Date.now(), v }); };
    const missed = (what: 'weather' | 'news', e: unknown) => { console.warn('Nije učitano:', e instanceof Error ? e.message : String(e)); if (live()) setFailed(f => ({ ...f, [what]: true })); };
    const got = (what: 'weather' | 'news') => { if (live()) setFailed(f => (f[what] ? { ...f, [what]: false } : f)); };
    await Promise.all([
      // Prognoza se sama traži novog dana i kad se promeni mesto. Povlačenje nadole pita odmah.
      !force && mineW && sameDay(mineW.at) ? null : forecast(force).then(v => { put(v); got('weather'); }).catch(e => {
        // Kad server ne odgovori, proba na emulatoru koristi izmišljenu prognozu.
        if (process.env.EXPO_PUBLIC_PROBA) put(demoWeather()); missed('weather', e); }),
      fresh(mineN, 5) ? null : fetchNews(settings.source).then(v => { if (live()) setNw({ id: settings.source, at: Date.now(), v }); got('news'); }).catch(e => missed('news', e)),
      fetchEvents(false).then(v => { if (live()) setEvents(v); }).catch(() => {}),
    ]);
    if (live()) setBusy(false);
  }, [placeId, settings.source]);

  useEffect(() => { if (ready) { SplashScreen.hideAsync().catch(() => {}); void load(false); } }, [ready, load, today]); // i u ponoć, ako je aplikacija otvorena
  const [calm, setCalm] = useState(false); // prvi ekran je nacrtan, pa može i ostalo
  useEffect(() => { if (!ready || DEMO) return; const t = setTimeout(() => setCalm(true), 50); return () => clearTimeout(t); }, [ready]);
  const mine = useRef(settings.place); mine.current = settings.place;
  useEffect(() => { // glavno mesto prati telefon kad se aplikacija otvori, ako je lokacija već dozvoljena
    if (!calm || DEMO || !settings.started || !settings.prati) return;
    let on = true, at = 0;
    const look = async () => {
      if (Math.abs(Date.now() - at) < 60e3) return; at = Date.now();
      const from = mine.current, p = await myPlace(true).catch(() => null);
      if (on && p) setSettings(s => (s.pitaj.mesto ? { ...s, pitaj: { ...s.pitaj, mesto: false } } : s)); // lokacija je već dozvoljena, pa nema šta da se pita
      if (on && p && apart(p, from) > MOVED) setSettings(s => (s.prati && s.place === from ? { ...s, place: p, places: s.places.filter(q => apart(q, p) > MOVED) } : s));
    };
    void look(); const sub = AppState.addEventListener('change', s => { if (s === 'active') void look(); });
    return () => { on = false; sub.remove(); };
  }, [calm, settings.started, settings.prati]);
  const often = member && !!inbox.email && inbox.uid === me.uid;
  useEffect(() => { if (calm && me.ready) startBackground(often); }, [calm, me.ready, often]);
  useEffect(() => { if (calm) { void loadAI(); startAccount(); } }, [calm]);
  useEffect(() => { if (calm) void sendNotes(settings.greske); }, [calm, settings.greske]);
  useEffect(() => (calm && me.uid ? watchPurchases() : undefined), [calm, me.uid]);
  useEffect(() => (calm && me.uid ? watchInvite() : undefined), [calm, me.uid]);
  useEffect(() => { if (tab === 'etcode' && !plus) { go('asistent'); setWin('planovi'); } if (tab === 'posao' && me.ready && !business) go('pregled'); }, [tab, plus, business, me.ready, go]);
  const talk = useRef(lines); talk.current = lines;
  // Beleške o korisniku i razgovor sa asistentom pripadaju onome ko je prijavljen. Tuđi razgovor se skloni, pa vrati kad se taj neko opet prijavi.
  useNotes(ready && !DEMO, settings.name, name => setSettings(s => (s.name === name ? s : { ...s, name })), async (from, to) => {
    const key = (u: string) => `razgovor.${u || 'telefon'}`, saved = await loadStored<Line[] | null>(key(to), null).catch(() => null), mine = talk.current, moves = !from && !saved;
    await AsyncStorage.setItem(key(from), JSON.stringify(moves ? [] : mine)); if (!moves) setLines(saved ?? []);
  });
  useEffect(() => { if (win === 'posta' && me.ready && !member) setWin('planovi'); }, [win, me.ready, member]);
  useEffect(() => { // važna pošta je i u rezimeu, na widgetu i u onome što AI zna o danu
    if (!me.ready || (member && inbox.uid !== me.uid)) return;
    const items = member ? inbox.items : []; setMailFacts(mailFacts(items)); showMail(items);
  }, [me.ready, me.uid, member, inbox.uid, inbox.items]);
  useEffect(() => { // plaćeni planovi: podaci sa telefona odmah, a novo sa servera i iz pošte svaki put kad se aplikacija otvori
    if (!ready || DEMO || !me.uid || !member) return;
    if (business) void openWork(me.uid); void openInbox(me.uid);
    let at = 0; const news = () => { if (Date.now() - at < 5 * 60e3) return; at = Date.now(); if (business) void loadWork(); void checkMail(); };
    news(); const sub = AppState.addEventListener('change', s => { if (s === 'active') news(); }), t = setInterval(() => { if (AppState.currentState === 'active') news(); }, 60e3);
    return () => { sub.remove(); clearInterval(t); };
  }, [ready, me.uid, member, business]);
  useEffect(() => { // posle neuspeha probaj ponovo sam, dok je aplikacija otvorena
    if (busy) return;
    if (!failed.weather && !failed.news) { tries.current = 0; return; }
    const t = setTimeout(() => { if (AppState.currentState === 'active') void load(false); else setFailed(f => ({ ...f })); }, tries.current++ < 2 ? 5e3 : 60e3);
    return () => clearTimeout(t);
  }, [failed, busy, load]);
  useEffect(() => { if (events && !DEMO) AsyncStorage.setItem('events', JSON.stringify(events)).catch(() => {}); }, [events]);
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30e3);
    const sub = AppState.addEventListener('change', s => {
      if (s !== 'active') return;
      setNow(new Date()); setPicked(null);
      if (ready) { void load(false); other.current(); }
    });
    return () => { clearInterval(t); sub.remove(); };
  }, [ready, load]);
  useEffect(() => { // widget sa vremenom otvara pregled://vreme
    const route = (u?: string | null) => { if (process.env.EXPO_PUBLIC_PROBA && u?.startsWith('pregled://proba-greska')) { setBoom(true); return; } if (u?.startsWith(BACK)) { setLinkNote(''); setWin('nalog'); openLink(u).catch(e => setLinkNote(explain(e))); } else if (u?.startsWith('pregled://privatnost')) setWin('privatnost'); else if (/^pregled:\/\/(fokus|dnevnik|voda|trazi|kraj|sabloni|alati|danas|raspored|energija|trening|kofein|lekovi|brojaci|ciljevi|pomeri|igre|horoskop|ciklus|hrana|trka|spremnost|matrica|dugovi|kartice|post|smene|casovi|meni|poslednji|niz|pakovanje|auto|garancije|disanje|izazovi|tajmeri|zelje|gledam|mesec|uradjeno|ostava|ocene|pismo|odluka|rutine|godina|znacke|pretplate|mere|nedelja|putovanja|pokloni|merenja|kucni|sad|radno|stednja|kredit|dokumenta|hitno|svet|beba|ljubimci|selidba|odmor|tabla|proslava|klub|qr|plata|brojila|projekti|telo|vise|jednom|izvoz|crkva|rodjendani|bilans|uporedi|biljke|bez|pozajmljeno|krug|pametne|slobodan|napolju|novo|izvod)(?![a-z])/.test(u ?? '')) { go('pregled'); setWin(u!.slice(10).match(/^[a-z]+/)![0] as 'fokus'); } else if (u?.startsWith('pregled://posta')) { go('pregled'); setWin('posta'); } else if (u?.startsWith('pregled://deljeno')) { const k = /[?&]k=([\w-]{36})/.exec(u)?.[1], got = k ? takeShared(k) : null; if (k && !got) return; setSource(q => ({ n: (q?.n ?? 0) + 1, ...got, failed: !got })); setWin('uvoz'); } else if (u?.startsWith('pregled://jutro')) { go('pregled'); void AsyncStorage.setItem('jutro-glas', dayKey(new Date())); setWantTalk(true); } else if (/^pregled:\/\/(kupovina|beleske|navike|racuni|datumi|troskovi)/.test(u ?? '')) { setWin(null); setList(u!.slice(10).match(/^[a-z]+/)![0] as ListView); go('obaveze'); } else if (u?.startsWith('pregled://dodaj')) { setWin(null); setList('obaveze'); go('obaveze'); setWrite(Date.now()); } else if (u?.startsWith('pregled://asistent?')) { const q = (k: string) => { try { return decodeURIComponent(new RegExp(`[?&]${k}=([^&#]*)`).exec(u)?.[1] ?? '').slice(0, 200); } catch { return ''; } }; talkTo({ text: cleanText(q('upit')) }); } else if (u?.startsWith('pregled:')) { setWin(null); go(([...TABS.map(([k]) => k), 'etcode'] as Tab[]).find(k => u.includes(`//${k}`)) ?? 'pregled'); } };
    if (!opened) { opened = true; Linking.getInitialURL().then(route).catch(() => {}); }
    const sub = Linking.addEventListener('url', e => route(e.url));
    if (Platform.OS === 'web') return () => sub.remove();
    // Dodir na obaveštenje: pošta, dogovor iz poruke, račun, jutarnji pregled ili put u mapama.
    const N = require('expo-notifications') as typeof import('expo-notifications'), tapped = (r: import('expo-notifications').NotificationResponse | null) => {
      const d = r?.notification.request.content.data, url = typeof d?.url === 'string' ? d.url : '';
      if (r?.actionIdentifier === 'ponisti' && typeof d?.dogovor === 'string') { const id = d.dogovor; void N.dismissNotificationAsync(r.notification.request.identifier); void change<Task[]>('tasks', [], ts => ts.filter(t => t.id !== id)).then(() => toast(tr('Dogovor je sklonjen iz rasporeda.'))); route('pregled://obaveze'); return; }
      const p = pressOf(r); if (p) { // dugme na podsetniku: na Androidu aplikacija ostaje gde jeste
        void N.dismissNotificationAsync(r!.notification.request.identifier).catch(() => {}); void press(p).then(ok => { if (ok && AppState.currentState === 'active') toast(p.action === 'zavrseno' ? tr('Završeno') : p.action === 'sutra' ? tr('Pomereno za sutra') : tr('Podsetiću te kasnije')); }); if (Platform.OS === 'ios') route('pregled://obaveze'); return;
      }
      if (r?.actionIdentifier === 'dodaj' && typeof d?.predlog === 'string') { void N.dismissNotificationAsync(r.notification.request.identifier); void acceptOffer(d.predlog); route('pregled://obaveze'); return; }
      if (url.startsWith('https://')) openMap(url); else if (['pregled://posao', 'pregled://posta', 'pregled://obaveze', 'pregled://pregled', 'pregled://racuni', 'pregled://troskovi', 'pregled://fokus', 'pregled://post', 'pregled://jutro', 'pregled://vreme'].includes(url)) route(url);
    };
    tapped(N.getLastNotificationResponse()); N.clearLastNotificationResponse();
    const note = N.addNotificationResponseReceivedListener(tapped);
    return () => { sub.remove(); note.remove(); };
  }, [go]);
  useEffect(() => {
    if (tab === 'pregled') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (tab !== 'etcode' || !router.back()) go('pregled'); return true; });
    return () => sub.remove();
  }, [tab, go]);
  useEffect(() => { if (!ready || DEMO) return; const at = new Date(); setScore(v => award(v, tasks, past, at)); setPast(h => record(h, tasks, at)); }, [ready, tasks]); // poeni pre istorije, jer iz nje kreću
  useEffect(() => { if (ready && !DEMO) setGarden(g => waterPlant(g, new Date(), score.days[dayKey(new Date())]?.[0] ?? 0, habits)); }, [ready, score, habits, today]); // bašta raste od kvačica i posle se ne smanjuje
  useEffect(() => { // završene obaveze starije od danas više ne trebaju
    if (r2) setTasks(ts => tidy(ts, today));
    if (r7) setDates(d => tidyDates(d, new Date()));
  }, [r2, r7, today]);
  useEffect(() => {
    if (!ready || DEMO) return;
    const id = setTimeout(() => {
      refreshOutside(settings, weather, allEvents, tasks, dates, bills);
    }, 800);
    return () => clearTimeout(id);
  }, [ready, settings, wx, allEvents, tasks, dates, bills, habits, redo, me.uid, score, things, car, warranties, pantry, grades, letters, routines, plants, lents, circle, snoozed, !!journal[dayKey(now)]]);
  useEffect(() => { if (!ready || DEMO) return; const id = setTimeout(() => { void refreshTools(widgetLook(settings)).catch(() => {}); }, 900); return () => clearTimeout(id); }, [ready, shop, wage, spends, habits, stored, water, dates, today]);
  useEffect(() => (ready && !DEMO ? onWidgetTap(() => { void takeTaps(); }) : undefined), [ready]); // kvačica sa widgeta se odmah vidi i u aplikaciji // spisak i „Do plate” na početnom ekranu
  useNewNotes(ready && !DEMO && me.ready, settings.poruke, settings.banka && plus);
  const [people] = useStored<Person[]>(PEOPLE, []);
  useSinhro(calm && me.ready, me.stage === 'prijavljen' ? me.uid : '', [stored, dates, shop, habits, bills, people]);

  // Jutarnji pregled naglas: na dugme, iz jutarnjeg obaveštenja ili sam pri prvom otvaranju ujutru.
  const [talking, setTalking] = useState(false), [wantTalk, setWantTalk] = useState(false);
  const listen = async () => {
    if (talking) { hush(); setTalking(false); return; }
    setTalking(true); const text = spoken({ name: settings.name, now: new Date(), day: weather?.days.find(d => d.key === today), events: allEvents, tasks, news: (news ?? []).slice(0, 3).map(n => n.title) });
    if (!(await say(text, () => setTalking(false)).catch(() => false))) { setTalking(false); toast(tr('Telefon nema glas za ovaj jezik. Dodaj ga u podešavanjima, pod Glas.')); }
  };
  useEffect(() => { if (!wantTalk || !ready || !calm || (!weather && !failed.weather) || (!news && !failed.news)) return; setWantTalk(false); if (!talking) void listen(); }, [wantTalk, ready, calm, weather, news, failed]);
  useEffect(() => { // jednom dnevno
    if (!ready || !settings.started || !settings.jutroGlas || DEMO) return;
    const first = async () => { const d = new Date(), k = dayKey(d); if (slotFor(d) !== 'jutro' || (await AsyncStorage.getItem('jutro-glas')) === k) return; await AsyncStorage.setItem('jutro-glas', k); setWantTalk(true); };
    void first(); const sub = AppState.addEventListener('change', st => { if (st === 'active') void first(); }); return () => sub.remove();
  }, [ready, settings.started, settings.jutroGlas]);

  useEffect(() => { if (ready) setPerson(person(settings.name, settings.place.name, weather, events, tasks, now, dateEvents(dates, now))); }, [ready, settings.lang, settings.name, settings.place.name, wx, events, dates, tasks, now]);

  const upcoming = ready && !DEMO && settings.started && (tasks.some(t => !t.done && !!t.time && atTime(t.date, t.time) > now.getTime()) || dates.length > 0 || bills.length > 0);
  useAskNotify(settings, setSettings, upcoming, !win && !open && !editing && !editDate && !bill && !note && !habit && !cities && !alarmOpen && !typing);
  // Prva završena obaveza dana slavi niz, ali tek kad se zatvori prozor u kom je štiklirana.
  const [cheer, setCheer] = useState(false), cheers = ready && !DEMO && settings.started && settings.cards.niz && !win && !editing && toCelebrate(score, now);
  useEffect(() => { if (!cheers) { setCheer(false); return; } const t = setTimeout(() => setCheer(true), 900); return () => clearTimeout(t); }, [cheers]);
  const [party, setParty] = useState(0), fokus = useFokus(r => { if (!r.pause) setParty(n => n + 1); toast(r.pause ? tr('Pauza je gotova') : tr('Fokus je gotov')); });
  const auto = slotFor(now), slot = picked ?? auto;
  const target = targetDate(slot, now), key = dayKey(target), isToday = key === today;
  const day = weather?.days.find(d => d.key === key);
  useEffect(() => { if (ready) setShortcuts(launcher(pins)); }, [ready, settings.lang, pins]);
  const rows = useMemo(() => agenda(allEvents, tasks, key, isToday), [allEvents, tasks, key, isToday, settings.lang]);
  const cards = feed(slot, now, weather, allEvents, tasks, alarmSupported ? settings.cards : { ...settings.cards, alarm: false }, { lead: settings.lead, last: alarmAt }, dates);

  const push = (t: Omit<Task, 'id'>) => setTasks(ts => [...ts, { ...t, id: `${Date.now()}` }]);
  /** „umoran sam, čučanj 60x8, zubar u 10”: svaka stvar ide na svoje mesto, a Vrati vraća sve odjednom. */
  const spread = (text: string): boolean => {
    const list = entries(text, new Date(), tab === 'obaveze' ? today : key, { goals: aims, log: gym, counters, subjects: grades.list, things: things.list, pets, baby: baby.name, chores: house.list, boards: boards.list, parties: parties.list, timed: times.list.map(p => ({ id: p.id, title: p.name })) }); if (!list) return false;
    const was = stored, back = () => { setTasks(ts => undo(ts, was, ts)); setWater(water); setSpends(spends); setGym(gym); setAims(aims); setCounters(counters); setEnergy(energy); setFood(food); setDebts(debts); setPantry(pantry); setWishes(wishes); setGrades(grades); setCar(car); setThings(things); setGifts(gifts); setReadings(readings); setBaby(baby); setPets(pets); setHouse(house); setHours(hours); setTimes(times); setBoards(boards); setParties(parties); setBody(body); setSomeday(someday); setIncomes(incomes); setPlants(plants); setCircle(circle); setHabits(habits); if (list.some(e => e.kind === 'tajmer')) { setTimers(timers); for (let i = 0; i < 5; i++) if (!timers.list.some(t => t.slot === i)) void timerEnd(i, null); } };
    void recordAll(list).then(t => { toastUndo(t, back); if (list.some(e => e.kind === 'energija' && e.n < 50)) setWin('energija'); }, () => toast(tr('Nije uspelo. Pokušaj ponovo.'))); return true;
  };
  const add = (text: string) => { if (spread(text)) return true; if (isSpecial(text)) { const d = parseSpecial(text, new Date()); if (d) { addDate(d); return true; } } const t = parseTask(text, new Date(), tab === 'obaveze' ? today : key); if (t) { const id = `${Date.now()}`; setTasks(ts => [...ts, { ...t, id }]); const at = t.time ? +t.time.slice(0, 2) * 60 + +t.time.slice(3) : 0, hit = t.time ? clashes({ id: '', from: at, to: at + lengthOf(t) }, blocksOf(allEvents, tasks, t.date))[0] : undefined; toastUndo(`${noted(t, new Date())}${hit ? ` ${tr`Preklapa se sa: ${hit.title}.`}` : ''}`, () => drop(id)); } return !!t; };
  const addDate = (d: Omit<Special, 'id'>) => { setDates(l => [...l, { ...d, id: `${Date.now()}` }]); toast(tr`Dodato u datume: ${d.title}`); };
  const paid = (b: Bill) => { const cost = billSpend(spends, b, new Date(), `${Date.now()}`); setBills(l => pay(l, b.id)); if (cost) setSpends(l => addSpend(l, cost)); toastUndo(tr`Plaćeno: ${b.title}`, () => { if (cost) setSpends(l => l.filter(q => q.id !== cost.id)); setBills(l => (l.some(q => q.id === b.id) ? l.map(q => (q.id === b.id ? b : q)) : [...l, b])); }); };
  const due = dueSoon(bills, now), todayHabits = settings.cards.navike ? habits.filter(h => dueOn(h, today) || doneOn(h, today)) : [];
  const callBack = (p: Ping) => { const at = new Date(Date.now() + 3600e3); push({ title: tr`Uzvrati poziv: ${p.from}`, date: dayKey(at), time: hhmm(at.getTime()), done: false }); setPings(l => l.filter(q => q.id !== p.id)); toast(tr`Podsetiću te u ${hhmm(at.getTime())}.`); };
  const bare = settings.cards.slozi && (plus || planned.used < TRIES) ? worth(stored, now) : 0, ago = reportDue(now), sum = ago === null || !settings.cards.izvestaj ? null : weekOf(past, habits, now, ago);
  const offer = (title: string, text: string, label: string, w: ProWin) => <Card key={w}><Text style={ui.title}>{title}</Text><Text style={ui.text}>{text}</Text><View style={{ flexDirection: 'row', marginTop: 12 }}><Lime label={label} onPress={() => setWin(w)} /></View></Card>;
  const streak = streakOf(score, now), inRow = streak > 0 || pointsOn(score, today) > 0 || !!broken(score, now);
  const saveStreak = () => { const next = revive(score, plus, new Date()); if (next === score) return; setScore(next); setParty(n => n + 1); toast(tr('Niz je oživljen')); };
  const niz = { score, now, plus, save: saveStreak, plans: () => setWin('planovi'), skip: () => { const b = broken(score, new Date()); if (b) setScore(v => ({ ...v, no: b.days[0] })); } };
  const night = health.data?.days.at(-1), facts: Facts = { done: tasks.filter(t => t.done && t.date === today).length, all: tasks.filter(t => t.date === today || (t.date < today && !t.done)).length, water: glasses(water, now), waterGoal: water.goal, focus: todayFocus(fokus.focus, now), sleep: night?.key === today && night.sleep ? night.sleep.min : null, steps: night?.key === today ? night.steps : null, stepsGoal: settings.steps };
  const dan = { value: mine3, set: setMine3, facts, tasks, habits, garden, now, energy, go: (w: ProWin) => setWin(w), toggle: (t: Task) => toggle({ id: t.id, title: t.title, at: 0, task: t }) }, myDay = settings.cards.danas && isToday && (facts.all > 0 || !!mine3.day || Object.keys(garden.days).length > 0);
  /** Alati uz Pro na besplatnom planu vode na planove, a ostali se otvaraju. */
  const tools = (w: ProWin) => { setRecent(l => lately(l, w)); setTried(v => (v.l.includes(w) ? v : { l: [...v.l, w] })); setWin(w === 'mapa' && !plus ? 'planovi' : w); };
  const openTask = (t: Task) => { setWin(null); setEditDay(t.date); setEditing(stored.find(q => q.id === baseId(t.id)) ?? null); };
  const monthly = useMemo(() => ({ stored, history: past, events: events ?? [], dates, bills, shifts, school, spends, habits, journal }), [stored, past, events, dates, bills, shifts, school, spends, habits, journal]);
  const whole = useMemo<All>(() => ({ score, history: past, habits, gym, water, focus: fokus.focus.days, journal, spends, titles, wishes, decks, breaths, routines, letters }), [score, past, habits, gym, water, fokus.focus.days, journal, spends, titles, wishes, decks, breaths, routines, letters]);
  const waits = [...newsWait(settings.novo), ...waiting({ decks, things, fasts, menu, challenges, wishes, pantry, grades, letters, routines, weeks, gifts, dates, travels, home: house, behind: behind(tasks, now), work: hours, papers, pets, times, plants, quits, lents, circle }, now)];
  /** Kartice iz alata i spiskova. Redosled na ekranu određuje src/redosled.ts. */
  const extra: { id: BlockId; node: ReactNode }[] = [
    { id: 'danas', node: myDay && <DanasCard {...dan} open={() => setWin('danas')} /> },
    { id: 'lekovi', node: settings.cards.lekovi && pills.list.length > 0 && <LekoviCard value={pills} set={setPills} now={now} open={() => setWin('lekovi')} /> },
    { id: 'moji', node: settings.cards.moji && pins.length > 0 && <MojiCard pins={pins} now={now} go={tools} v={{ tasks, water, baby, work: hours, debts, savers, loans, pets, house, papers, leave, pay: wage, meters, times, body, someday, church, incomes, plants, smarts, lents, circle, quits, spends, bills, clubs, boards, parties, readings, grades, fasts, challenges, travels, pantry, shifts, school, world, menu, decks, food, energy, pills, routines, counters, diary: !!journal[today] }} /> },
    { id: 'ceka', node: settings.cards.ceka && waits.length > 0 && <CekaCard list={waits} go={tools} /> },
    { id: 'niz', node: settings.cards.niz && inRow && <NizCard {...niz} open={() => setWin('niz')} /> },
    { id: 'fokus', node: fokus.focus.now && <FokusCard r={fokus.focus.now} open={() => setWin('fokus')} /> },
    { id: 'dnevnik', node: settings.cards.dnevnik && now.getHours() >= 17 && !journal[today] && <DnevnikCard set={setJournal} now={now} open={() => setWin('dnevnik')} /> },
    { id: 'voda', node: settings.cards.voda && counting(water, now) && <VodaCard water={water} set={setWater} now={now} open={() => setWin('voda')} /> },
    { id: 'brojaci', node: settings.cards.brojaci && counters.length > 0 && <BrojaciCard list={counters} set={setCounters} now={now} open={() => setWin('brojaci')} /> },
    { id: 'troskovi', node: plus && settings.cards.troskovi && settings.limit.amount > 0 && <SpendCard list={spends} limit={settings.limit} now={now} open={() => openList('troskovi')} /> },
    { id: 'slozi', node: isToday && bare > 0 && offer(tr('Složi mi dan'), tr`${plural(bare, 'obaveza', 'obaveze', 'obaveza')} bez vremena. Pregled ih stavlja u slobodno vreme.`, tr('Složi'), 'slozi') },
    { id: 'izvestaj', node: sum && sum.done > 0 && offer(tr('Tvoja nedelja'), `${reportLine(sum)}.`, tr('Pogledaj'), 'izvestaj') },
    { id: 'poruke', node: <PorukeCard offers={freshOffers(offers, now)} pings={freshPings(pings, now.getTime())} take={o => { void acceptOffer(o.id); toast(tr`Dodato u raspored: ${o.title}`); }} skip={o => setOffers(l => l.filter(q => q.id !== o.id))} call={callBack} drop={p => setPings(l => l.filter(q => q.id !== p.id))} /> },
    { id: 'racuni', node: settings.cards.racuni && due.length > 0 && <View><Heading title={tr('Računi ove nedelje')} link={tr('Svi računi')} onLink={() => openList('racuni')} /><Card>{due.slice(0, 4).map(b => <BillRow key={b.id} b={b} now={now} edit={() => setBill(b)} paid={() => paid(b)} />)}</Card></View> },
    { id: 'navike', node: todayHabits.length > 0 && <View><Heading title={tr('Navike')} link={tr('Sve navike')} onLink={() => openList('navike')} /><Card>{todayHabits.slice(0, 5).map(h => <HabitRow key={h.id} h={h} now={now} set={setHabits} />)}</Card></View> },
    { id: 'posao', node: <>{business && <PosaoCard work={work} box={inbox} now={now} open={() => go('posao')} />}{member && !business && inbox.uid === me.uid && <MailCard box={inbox} now={now} open={() => setWin('posta')} />}</> },
    { id: 'zdravlje', node: settings.cards.zdravlje && <HealthCard api={health} goal={settings.steps} open={() => setWin('zdravlje')} hide={() => setSettings(s => ({ ...s, cards: { ...s.cards, zdravlje: false } }))} /> },
  ];
  const parts = { settings, weather, events: allEvents, tasks, slot, now, day, demo: DEMO, open: () => setWin('sadrzaj'), check: () => setWin('podsetnici') };
  extra.push({ id: 'ostalo', node: <Dodaci {...parts} /> });
  const openList = (v: ListView) => { setList(v); go('obaveze'); };
  const toggle = (r: Row) => {
    const t = r.task; if (!t) return; setTasks(ts => toggleTask(ts, t, today));
    if (t.done) return; const mine = expand(toggleTask(stored, t, today), new Date()).filter(q => q.date === today || (q.date < today && !q.done)); if (mine.length > 2 && mine.every(q => q.done)) setParty(n => n + 1); // sve za danas je gotovo
  };
  const step = (r: Row, i: number) => { const t = r.task; if (t) setTasks(ts => toggleStep(ts, t, i)); };
  const pile = useMemo((): Pile => ({ tasks: stored, events: events ?? [], notes, dates, shop, bills, spends, habits, journal, menu, decks, debts, things, travels, gifts, pantry, warranties, wishes, titles, papers, pets, chores: house, loans, savers, clubs, boards, parties, someday, times, plants, lents, circle }), [stored, events, notes, dates, shop, bills, spends, habits, journal, menu, decks, debts, things, travels, gifts, pantry, warranties, wishes, titles, papers, pets, house, loans, savers, clubs, boards, parties, someday, times, plants, settings.lang]);
  /** Dodir na nađeno: prozor pretrage se zatvori, a otvori se ta stavka ili njen spisak. */
  const openHit = (h: Hit) => {
    setWin(null);
    if (h.kind === 'obaveza') { setEditDay(undefined); setEditing(stored.find(t => t.id === h.id) ?? null); } else if (h.kind === 'beleska') setNote(notes.find(z => z.id === h.id) ?? null); else if (h.kind === 'datum') setEditDate(dates.find(d => d.id === h.id) ?? null);
    else if (h.kind === 'racun') setBill(bills.find(b => b.id === h.id) ?? null); else if (h.kind === 'trosak') setSpend(spends.find(q => q.id === h.id) ?? null); else if (h.kind === 'dnevnik') { setDiaryDay(h.id); setWin('dnevnik'); }
    else if (h.kind === 'alat') tools(h.id as ProWin); else if (h.kind === 'biljka') setWin('biljke'); else if (h.kind === 'pozajmica') setWin('pozajmljeno'); else if (h.kind === 'osoba') setWin('krug'); else if (h.kind === 'recept') setWin('meni'); else if (h.kind === 'kartica') setWin('kartice'); else if (h.kind === 'dug') setWin('dugovi'); else if (h.kind === 'poslednji') setWin('poslednji'); else if (h.kind === 'put') setWin('putovanja'); else if (h.kind === 'poklon') setWin('pokloni'); else if (h.kind === 'ostava') setWin('ostava'); else if (h.kind === 'garancija') setWin('garancije'); else if (h.kind === 'zelja') setWin('zelje'); else if (h.kind === 'dokument') setWin('dokumenta'); else if (h.kind === 'ljubimac') setWin('ljubimci'); else if (h.kind === 'kuca') setWin('kucni'); else if (h.kind === 'kredit' || h.kind === 'stednja') setWin(h.kind); else if (h.kind === 'klub' || h.kind === 'tabla' || h.kind === 'proslava') setWin(h.kind); else if (h.kind === 'naslov') setWin('gledam'); else if (h.kind === 'jednom') setWin('jednom'); else if (h.kind === 'projekat') setWin('projekti');
    else openList(h.kind === 'kupovina' ? 'kupovina' : h.kind === 'navika' ? 'navike' : 'obaveze');
  };
  /** Ideja sa spiska „Jednog dana” dobija dan. Vrati je vraća na spisak. */
  const planSome = (id: string, day: string) => { const q = someday.list.find(x => x.id === id); if (!q) return; const made = { ...toTask(q.t, day), id: `${Date.now()}` }; setTasks(ts => [...ts, made]); setSomeday(v => dropSomeday(v, [id])); toastUndo(noted(made, new Date()).replace(/\.$/, ''), () => { setTasks(ts => ts.filter(t => t.id !== made.id)); setSomeday(v => ({ list: [q, ...v.list] })); }); };
  const drop = (id: string) => setTasks(ts => ts.filter(t => t.id !== id));
  const removeTask = (id: string) => { const t = stored.find(q => q.id === id); drop(id); if (t) toastUndo(tr`Obrisano: ${t.title}`, () => setTasks(ts => [...ts, t])); };
  const remove = (r: Row) => { if (r.task) removeTask(r.task.id); };
  const edit = (r: Row) => { Keyboard.dismiss(); // da se posle čuvanja tastatura ne otvori sama
    setEditDay(r.task?.date); setEditing(stored.find(t => r.task && t.id === baseId(r.task.id)) ?? null); };
  const dropDay = (t: Task, date: string) => { setTasks(ts => skipDay(ts, t.id, date)); toastUndo(tr`Obrisano: ${t.title}`, () => setTasks(ts => ts.map(q => (q.id === t.id ? { ...q, skip: q.skip?.filter(d => d !== date) } : q)))); };
  const move = (list: Task[]) => { const next = dayKey(addDays(new Date(), 1)), ids = new Set(list.map(t => t.id)); setTasks(ts => ts.map(t => (ids.has(t.id) ? { ...t, date: next } : t))); };
  const connect = async () => { try { setEvents(await fetchEvents(true)); } catch { setEvents(null); } };
  const openNews = (n: News) => { WebBrowser.openBrowserAsync(n.link, { toolbarColor: C.ground }).catch(() => {}); };
  /** Aplikacija se odmah otvara. Ništa se ne pita unapred: mesto je na kartici, kalendar je uz obaveze, obaveštenja uz prvi podsetnik, a nalog uz AI. */
  const start = () => setSettings(s => ({ ...s, started: true, novo: LATEST, pitaj: { mesto: true, obavestenja: true } }));
  /** Obaveze i vreme za sedam dana, za plan nedelje. */
  const week = () => Array.from({ length: 7 }, (_, i) => { const d = addDays(new Date(), i), k = dayKey(d), w = weather?.days.find(x => x.key === k), rows = agenda(allEvents, tasks, k, i === 0).filter(r => !r.task?.done); return `${dayName(k)} ${k}: ${w ? `${word(w.code).toLowerCase()}, ${Math.round(w.min)} do ${Math.round(w.max)}°, padavine ${w.rain}%. ` : ''}${rows.length ? rows.slice(0, 12).map(r => `${r.time ? `${r.time} ` : ''}${r.title}`).join('; ') : 'nema obaveza'}`; }).join('\n');
  const ring = async (at: number): Promise<string> => {
    if (DEMO) return tr('U probi alarm ne zvoni.');
    try { await setAlarm(at, tr('Pregled')); setAlarmAt(at); return tr`Alarm za ${clock(at)} je poslat aplikaciji Sat.`; }
    catch { return tr('Aplikacija Sat nije primila alarm. Navij ga u njoj ručno.'); }
  };
  const allAlarms = async () => { try { await showAlarms(); return ''; } catch { return tr('Aplikacija Sat nije pronađena.'); } };
  const { command, doIt, record: recordAll } = commands({ settings, lines, weather, allEvents, tasks, shop, dates, health: health.data, own, push, addDate, setShop, ring, pickAlarm: () => { setAlarmOpen(true); return tr('Izaberi vreme za alarm.'); }, news: () => go('vesti'), tool: w => { if (/^(kupovina|beleske|navike|racuni|datumi|troskovi)$/.test(w)) openList(w as ListView); else setWin(w as 'fokus'); } });
  const nextUp = agenda(allEvents, tasks, today, true).find(r => !r.task?.done && r.time && r.at > now.getTime());
  const ideas = [...(nextUp ? [tr`Kako da se spremim za: ${nextUp.title}?`] : []), slot === 'vece' ? tr('Šta je važno za sutra?') : tr('Šta mi je danas najvažnije?'), tr('Predloži mi plan za slobodno vreme')];
  const asksPlace = settings.pitaj.mesto && !DEMO;
  const later = events === null && calendarSupported ? connect : undefined;

  const tabs = TABS.filter(([k]) => k !== 'posao' || business), bar = tab === 'etcode' ? 'asistent' as const : tab, turn = useTurn(bar, settings.look.motion), glow = settings.look.glow === 'naglasak' ? accentOf(settings.look.accent).fill : null;
  allowMotion(settings.look.motion); allowPoints(settings.cards.niz);
  if (boom) throw new TypeError('Proba greške: "Zubar kod Ane"');
  if (!ready) return <View style={{ flex: 1, backgroundColor: C.ground }} />;
  if (!settings.started) return <><StatusBar style="light" /><Welcome start={start} lang={settings.lang} pick={lang => setSettings(s => ({ ...s, ...withLang(s, lang) }))} /></>;
  return (
    <KeyboardAvoidingView behavior="padding" enabled={tab !== 'etcode'} style={{ flex: 1, backgroundColor: C.ground }}>
      <StatusBar style={C.dark || (tab === 'vreme' && !below && !!weather) ? 'light' : 'dark'} />
      {tab === 'etcode' ? <Etcode top={head} navSpace={64 + navY - inset.bottom} />
      : tab === 'asistent' ? <Turn key="asistent" from={turn} style={{ flex: 1 }}><Assistant lines={lines} push={(me, text) => setLines(l => [...l.slice(-99), { id: (l.at(-1)?.id ?? 0) + 1, me, text, ...(!me && own.current && { own: true }) }])} cut={id => setLines(l => l.filter(q => q.id < id))} clear={() => { const had = lines; setLines([]); toastUndo(tr('Razgovor je obrisan.'), () => setLines(l => (l.length ? l : had))); }} run={command} act={doIt} ideas={ideas}
          name={settings.name} now={now} motion={settings.look.motion} glow={glow} ask={ask} asked={() => setAsk(null)} top={head + 6} navSpace={navY + 78} typing={typing}
          signedIn={me.stage === 'prijavljen'} plus={plus} left={messagesLeft(me)} tool={t => (t === 'cilj' ? setWin('cilj') : me.plan === 'free' ? setWin('planovi') : setTool(t))} account={() => setWin('nalog')} personal={() => setWin('licno')} etcode={() => (plus ? go('etcode') : setWin('planovi'))} /></Turn>
      : <><ScrollView ref={scroll} onScroll={e => { const b = e.nativeEvent.contentOffset.y > 8; if (b !== below) setBelow(b); }} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingTop: tab === 'vreme' ? 0 : head + 6, paddingBottom: navY + 100 }}
        refreshControl={<RefreshControl refreshing={Platform.OS === 'ios' ? pulled : busy} tintColor={C.accent} onRefresh={() => { setPulled(true); const all = [load(), health.refresh(), ...(tab === 'posao' ? [loadWork(), checkMail()] : []), ...(tab === 'vreme' && away ? [loadCity(away, true)] : [])]; void Promise.allSettled(all).then(() => setPulled(false)); }} colors={[C.ink]} progressBackgroundColor={C.lime} progressViewOffset={head} />}>
        <Turn key={tab} from={turn}>
        {tab === 'pregled' && <Brief name={settings.name} place={settings.place.name} slot={slot} pick={k => setPicked(k === auto ? null : k)} now={now} isToday={isToday} day={day} rows={rows} cards={cards}
          news={news} newsFailed={failed.news} weatherFailed={failed.weather} stale={weather?.fetched} reload={() => { void load(); }} openNews={openNews} add={add} move={move} wrap={() => setWin('kraj')} settings={() => setOpen(true)} alarm={alarmSupported ? () => setAlarmOpen(true) : undefined} mic={speechSupported ? () => talkTo({ mic: true }) : undefined} photo={photo} act={doIt} aiAuto={settings.aiAuto} account={() => setWin('nalog')} listen={() => { void listen(); }} talking={talking} first={<>{asksPlace && <MestoCard place={settings.place.name} found={p => setSettings(s => ({ ...s, place: p, prati: true, pitaj: { ...s.pitaj, mesto: false } }))} choose={() => setCities('glavno')} keep={() => setSettings(s => ({ ...s, pitaj: { ...s.pitaj, mesto: false } }))} />}<Vazno {...parts} /></>} blocks={extra} order={settings.red} ring={at => { ring(at).then(toast); }} go={k => (k === 'datumi' ? openList('datumi') : go(k))} connect={later} demo={DEMO} motion={settings.look.motion} toggle={toggle} remove={remove} edit={edit} step={step} />}
        {tab === 'vreme' && <WeatherScreen aiAuto={settings.aiAuto} motion={settings.look.motion} key={away ? city : 'glavno'} w={away ? (shown!.w.days.length ? shown!.w : null) : weather} now={shown?.now ?? now} away={!!away} place={away?.name ?? settings.place.name} top={head + 6} failed={away ? cityFailed : failed.weather} reload={() => (away ? loadCity(away, true) : load())}
          cities={[settings.place, ...settings.places].map(p => ({ id: placeKey(p), name: p.name, on: placeKey(p) === (away ? city : placeId), pick: () => { setCity(placeKey(p)); setCityFailed(false); if (placeKey(p) !== placeId) loadCity(p); } }))} add={() => setCities(true)}
          has={(d, r) => tasks.some(t => t.date === d.key && t.title === r.title)} remind={(d, r) => push({ ...r, date: d.key, done: false })} />}
        {tab === 'posao' && business && <Posao now={now} />}
        {tab === 'obaveze' && <Agenda smarts={smarts.list} smart={smart} setSmart={setSmart} type={write} stats={setHabit} step={step} find={() => setWin('trazi')} notes={<Notes list={notes} set={setNotes} now={now} open={setNote} map={() => tools('mapa')} />} pro={tools} plus={plus} pins={pins} photo={photo} act={doIt} aiAuto={settings.aiAuto} now={now} events={allEvents} tasks={tasks} add={add} shop={shop} setShop={setShop} cards={clubs.list.length ? () => tools('klub') : undefined} dates={dates} addDate={addDate} editDate={setEditDate} habits={habits} setHabits={setHabits} bills={bills} setBills={setBills} editBill={setBill} paid={paid} spends={<Spends older={() => tools('bilans')} bank={() => tools('izvod')} list={spends} set={setSpends} now={now} limit={settings.limit} groups={settings.grupe} plus={plus} plans={() => setWin('planovi')} edit={setSpend} setup={() => setWin('limit')} />} view={list} setView={setList} connect={later} toggle={toggle} remove={remove} edit={edit} />}
        {tab === 'vesti' && <NewsScreen words={settings.bez} setWords={f => setSettings(s => ({ ...s, bez: f(s.bez) }))} hidden={(allNews?.length ?? 0) - (news?.length ?? 0)} auto={settings.aiAuto} news={news} failed={failed.news} source={settings.source} setSource={source => setSettings(s => ({ ...s, source }))} open={openNews} />}
        </Turn>
      </ScrollView></>}
      {tab !== 'etcode' && tab !== 'asistent' && <LinearGradient pointerEvents="none" colors={[`${C.ground}00`, `${C.ground}E6`, C.ground]} locations={[0, 0.6, 1]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: navY + 92 }} />}
      {tab !== 'asistent' && !typing && !(tab === 'etcode' && path !== '/') && <TabGlow h={navY + 124} accent={glow} motion={settings.look.motion} busy={busy} />}
      <Naslov top={inset.top} over={tab === 'vreme' && !below && !!weather} />
      {!(tab === 'etcode' && (typing || path !== '/')) && <NavBar tabs={tabs.map(([id, l]) => ({ id, label: tr(l), icon: ICONS[id] }))} at={bar} go={go} width={width} bottom={navY} />}
      <Party at={party} /><Toasts bottom={navY + (tab === 'asistent' ? 206 : 78)} />
      <Lazy open={alarmOpen}>{() => <AlarmSheet open={alarmOpen} close={() => setAlarmOpen(false)} last={alarmAt} ring={ring} all={allAlarms} />}</Lazy>
      <Lazy open={!!editing}>{() => <TaskSheet nag={plus ? undefined : () => setWin('planovi')} task={editing} date={editDay} only={(t, date) => setTasks(ts => onlyDay(ts, t.id, date, t, `${Date.now()}`))} skip={dropDay} copy={t => { const { id: _, doneOn: __, skip: ___, ...q } = t, id = `${Date.now()}`; setTasks(ts => [...ts, { ...q, id, done: false }]); toastUndo(tr`Kopirano: ${t.title}`, () => drop(id)); }} close={() => setEditing(null)} save={t => setTasks(ts => ts.map(q => (q.id === t.id ? t : q)))} remove={t => removeTask(t.id)} />}</Lazy>
      <Lazy open={!!editDate}>{() => <DateSheet value={editDate} close={() => setEditDate(null)} remove={d => { setDates(l => l.filter(q => q.id !== d.id)); toastUndo(tr`Obrisano: ${d.title}`, () => setDates(l => [...l, d])); }}
        save={d => (d.id ? setDates(l => l.map(q => (q.id === d.id ? d : q))) : addDate(d))} />}</Lazy>
      <Lazy open={!!bill}>{() => <BillSheet value={bill} close={() => setBill(null)} save={b => setBills(l => l.map(q => (q.id === b.id ? b : q)))} remove={b => { setBills(l => l.filter(q => q.id !== b.id)); toastUndo(tr`Obrisano: ${b.title}`, () => setBills(l => [...l, b])); }} />}</Lazy>
      <Lazy open={win === 'uvoz'}>{() => <UvozSheet open={win === 'uvoz'} source={source} close={() => setWin(null)} account={() => setWin('nalog')} add={o => { const at = Date.now(); setTasks(l => [...l, ...o.tasks.map((t, i) => ({ ...t, id: `${at}-u${i}` }))]); setBills(l => [...l, ...o.bills.map((b, i) => ({ ...b, id: `${at}-u${i}` }))].slice(0, 100)); if (o.shop.length) setShop(l => addItems(l, o.shop, at)); toast(tr`Upisano: ${o.tasks.length + o.bills.length + o.shop.length}`); }} />}</Lazy>
      <Lazy open={win === 'sadrzaj'}>{() => <SadrzajSheet open={win === 'sadrzaj'} close={() => setWin(null)} value={settings} set={setSettings} health={health.state !== 'nema'} show={setWin} facts={{ slot, calendar: events !== null, ...plans(allEvents, tasks, now), dates: dates.length, bills: bills.length, due: dueSoon(bills, now).length, habits: habits.length, waits: waits.length, pins: pins.length, weather: !!weather, warned: warnings(weather, now).length > 0, trip: !!findTrip(allEvents, tasks, now), health: settings.health, bare: worth(stored, now), report: !!sum?.done, limit: plus && settings.limit.amount > 0, noted: !!journal[today], water: counting(water, now), pills: pills.list.length, counters: counters.length, streak: inRow }} />}</Lazy>
      <Lazy open={win === 'podsetnici'}>{() => <PodsetniciSheet open={win === 'podsetnici'} close={() => setWin(null)} value={settings} set={setSettings} again={() => setRedo(n => n + 1)} />}</Lazy>
      <Lazy open={win === 'glas'}>{() => <GlasSheet open={win === 'glas'} close={() => setWin(null)} value={settings.glas} set={glas => setSettings(s => ({ ...s, glas }))} />}</Lazy>
      <Lazy open={win === 'posta' && member}>{() => <PostaSheet open={win === 'posta' && member} close={() => setWin(null)} now={now} reply={business} />}</Lazy>
      <Lazy open={win === 'poruke'}>{() => <PorukeSheet open={win === 'poruke'} close={() => setWin(null)} value={settings} set={setSettings} />}</Lazy>
      <Lazy open={!!cities}>{() => <PlaceSheet open={!!cities} close={() => setCities(false)} main={settings.place} saved={settings.places}
        add={p => { if (cities === 'glavno') return setSettings(s => ({ ...s, place: p, prati: false, pitaj: { ...s.pitaj, mesto: false } })); if (placeKey(p) !== placeId) setSettings(s => ({ ...s, places: [...s.places.filter(q => placeKey(q) !== placeKey(p)), p] })); setCity(placeKey(p)); if (placeKey(p) !== placeId) loadCity(p); }}
        remove={p => { setSettings(s => ({ ...s, places: s.places.filter(q => placeKey(q) !== placeKey(p)) })); setCityWx(({ [placeKey(p)]: _, ...c }) => c); }}
        setMain={p => { setSettings(s => ({ ...s, prati: false, pitaj: { ...s.pitaj, mesto: false }, ...makeMain(p, s.place, s.places) })); setCity(null); }} />}</Lazy>
      <Lazy open={open}>{() => <SettingsSheet open={open} close={() => setOpen(false)} value={settings} set={setSettings} calendarOn={events !== null} connectCalendar={connect} email={me.stage === 'prijavljen' ? me.email : ''} show={w => { setOpen(false); setWin(w); }} health={health.state !== 'nema'} />}</Lazy>
      <Lazy open={win === 'nalog'}>{() => <AccountSheet open={win === 'nalog'} close={() => { setWin(null); setLinkNote(''); }} plans={() => setWin('planovi')} privacy={() => read('privatnost', 'nalog')} terms={() => read('uslovi', 'nalog')} note={linkNote} value={settings} set={setSettings} />}</Lazy>
      <Lazy open={win === 'slozi'}>{() => <SloziSheet open={win === 'slozi'} close={() => setWin(null)} now={now} events={allEvents} tasks={stored} plus={plus} plans={() => setWin('planovi')} save={(f, n) => { const was = stored; setTasks(f); toastUndo(tr`Raspored je upisan: ${n}`, () => setTasks(ts => ts.map(t => (t.slozeno ? was.find(q => q.id === t.id) ?? t : t)))); }} />}</Lazy>
      <Lazy open={win === 'kraj'}>{() => <KrajSheet open={win === 'kraj'} close={() => setWin(null)} now={now} events={allEvents} tasks={stored} plus={plus} plans={() => setWin('planovi')} diary={journal[today] ? undefined : () => setWin('dnevnik')} save={(picks, n) => { const was = stored.filter(t => (picks[t.id] ?? KEEP) !== KEEP); setTasks(ts => settle(ts, picks)); toastUndo(tr`Sređeno: ${n}`, () => setTasks(ts => unsettle(ts, was))); }} />}</Lazy>
      <Lazy open={win === 'sabloni'}>{() => <SabloniSheet open={win === 'sabloni'} close={() => setWin(null)} now={now} plus={plus} plans={() => setWin('planovi')} add={(l, title) => { const at = Date.now(), ids = new Set(l.map((_, i) => `${at}-s${i}`)); setTasks(ts => [...ts, ...l.map((t, i) => ({ ...t, id: `${at}-s${i}` }))]); toastUndo(`${title}: ${plural(l.length, 'obaveza', 'obaveze', 'obaveza')}`, () => setTasks(ts => ts.filter(t => !ids.has(t.id)))); }} />}</Lazy>
      <Lazy open={!!habit}>{() => <NavikaSheet value={habit && (habits.find(h => h.id === habit.id) ?? null)} close={() => setHabit(null)} now={now} set={setHabits} plus={plus} pro={() => { setHabit(null); setWin('planovi'); }} />}</Lazy>
      <Lazy open={win === 'cilj'}>{() => <CiljSheet open={win === 'cilj'} close={() => setWin(null)} plus={plus} plans={() => setWin('planovi')} account={() => setWin('nalog')} busyDays={() => Array.from({ length: 14 }, (_, i) => dayKey(addDays(new Date(), i))).map(k => [k, agenda(allEvents, tasks, k, false).length] as const).filter(([, n]) => n > 1).map(([k, n]) => `${k}: ${n}`).join(', ')} add={l => { const at = Date.now(), ids = new Set(l.map((_, i) => `${at}-c${i}`)); setTasks(ts => [...ts, ...l.map((t, i) => ({ ...t, id: `${at}-c${i}` }))]); toastUndo(tr`Upisano: ${l.length}`, () => setTasks(ts => ts.filter(t => !ids.has(t.id)))); }} />}</Lazy>
      <Lazy open={win === 'izvestaj'}>{() => <IzvestajSheet open={win === 'izvestaj'} first={ago ?? 0} close={() => setWin(null)} history={past} habits={habits} now={now} plus={plus} plans={() => setWin('planovi')} aiAuto={settings.aiAuto} focus={fokus.focus} />}</Lazy>
      <Lazy open={!!spend}>{() => <SpendSheet value={spend} now={now} close={() => setSpend(null)} save={q => setSpends(l => l.map(v => (v.id === q.id ? q : v)))} remove={q => dropSpend(setSpends, q)} />}</Lazy>
      <Lazy open={win === 'limit'}>{() => <LimitSheet open={win === 'limit'} close={() => setWin(null)} value={settings} set={setSettings} cur={spends.at(-1)?.cur ?? homeCur()} />}</Lazy>
      <Lazy open={win === 'fokus'}>{() => <FokusSheet open={win === 'fokus'} close={() => setWin(null)} api={fokus} tasks={tasks} now={now} plus={plus} plans={() => setWin('planovi')} finish={t => { const mine = tasks.find(q => q.id === t.id && q.date === t.date); if (mine && !mine.done) { setTasks(ts => toggleTask(ts, mine, today)); toast(tr('Završeno')); } }} />}</Lazy>
      <Lazy open={win === 'dnevnik'}>{() => <DnevnikSheet first={diaryDay} open={win === 'dnevnik'} close={() => { setWin(null); setDiaryDay(undefined); }} journal={journal} set={setJournal} history={past} habits={habits} focus={fokus.focus} now={now} plus={plus} plans={() => setWin('planovi')} at={settings.dnevnikAt} setAt={dnevnikAt => setSettings(s => ({ ...s, dnevnikAt }))} />}</Lazy>
      <Lazy open={!!note}>{() => <ZapisSheet value={note} list={notes} close={() => setNote(null)} set={setNotes} task={title => { if (!add(title)) toast(tr('Od ovoga ne umem da napravim obavezu. Upiši je ručno.')); }} />}</Lazy>
      <Lazy open={win === 'voda'}>{() => <VodaSheet open={win === 'voda'} close={() => setWin(null)} water={water} set={setWater} now={now} />}</Lazy>
      <Lazy open={win === 'alati'}>{() => <AlatiSheet tried={tried.l} now={now} recent={recent} open={win === 'alati'} close={() => setWin(null)} go={tools} plus={plus} pins={pins} setPins={f => setPinned(v => ({ l: f(v.l) }))} />}</Lazy>
      <Lazy open={win === 'danas'}>{() => <DanasSheet open={win === 'danas'} close={() => setWin(null)} {...dan} />}</Lazy>
      <Lazy open={win === 'raspored'}>{() => <RasporedSheet open={win === 'raspored'} close={() => setWin(null)} now={now} events={allEvents} tasks={tasks} stored={stored} save={setTasks} edit={openTask} plus={plus} plans={() => setWin('planovi')} />}</Lazy>
      <Lazy open={win === 'energija'}>{() => <EnergijaSheet open={win === 'energija'} close={() => setWin(null)} now={now} energy={energy} set={setEnergy} tasks={tasks} stored={stored} events={allEvents} top={topOf(mine3, tasks, today).map(t => t.id)} bed={coffee.bed} setBed={bed => setCoffee(c => ({ ...c, bed }))} save={(next, n) => { const was = stored; setTasks(next); setWin(null); toastUndo(tr`Prebačeno: ${n}. Danas ti je lakše.`, () => setTasks(ts => undo(ts, was, next))); }} />}</Lazy>
      <Lazy open={win === 'kofein'}>{() => <KofeinSheet open={win === 'kofein'} close={() => setWin(null)} now={now} value={coffee} set={setCoffee} />}</Lazy>
      <Lazy open={win === 'lekovi'}>{() => <LekoviSheet open={win === 'lekovi'} close={() => setWin(null)} now={now} value={pills} set={setPills} />}</Lazy>
      <Lazy open={win === 'trening'}>{() => <TreningSheet open={win === 'trening'} close={() => setWin(null)} now={now} log={gym} set={setGym} plus={plus} plans={() => setWin('planovi')} />}</Lazy>
      <Lazy open={win === 'ciljevi'}>{() => <CiljeviSheet open={win === 'ciljevi'} close={() => setWin(null)} now={now} list={aims} set={setAims} plus={plus} plans={() => setWin('planovi')} />}</Lazy>
      <Lazy open={win === 'brojaci'}>{() => <BrojaciSheet open={win === 'brojaci'} close={() => setWin(null)} now={now} list={counters} set={setCounters} plus={plus} plans={() => setWin('planovi')} />}</Lazy>
      <Lazy open={win === 'igre'}>{() => <IgreSheet open={win === 'igre'} close={() => setWin(null)} best={best} set={setBest} />}</Lazy>
      <Lazy open={win === 'mapa'}>{() => <MapaSheet open={win === 'mapa'} close={() => setWin(null)} list={notes} pick={z => { setWin(null); setNote(z); }} />}</Lazy>
      <Lazy open={win === 'pomeri'}>{() => <PoMeriSheet open={win === 'pomeri'} close={() => setWin(null)} cur={spends.at(-1)?.cur ?? homeCur()} apply={l => { const at = Date.now(); for (const [i, o] of l.entries()) { if (o.do === 'voda') setWater(w => ({ ...w, goal: o.goal })); else if (o.do === 'fokus') setMine3(t => ({ ...t, goals: { ...t.goals, fokus: o.min } })); else if (o.do === 'navika') setHabits(h => (h.some(q => q.title === tr(o.title)) ? h : [...h, { id: `${at}-${i}`, title: tr(o.title), days: [], ...(o.goal && { goal: o.goal }) }])); else setAims(g => [...g, { ...o.goal, title: tr(o.goal.title), id: `${at}-${i}` }]); } toast(tr`Uključeno: ${l.length}`); }} />}</Lazy>
      <Lazy open={win === 'smene'}>{() => <SmeneSheet open={win === 'smene'} close={() => setWin(null)} now={now} value={shifts} set={setShifts} />}</Lazy>
      <Lazy open={win === 'casovi'}>{() => <CasoviSheet open={win === 'casovi'} close={() => setWin(null)} now={now} value={school} set={setSchool} />}</Lazy>
      <Lazy open={win === 'meni'}>{() => <MeniSheet open={win === 'meni'} close={() => setWin(null)} now={now} value={menu} set={setMenu} shop={items => { const was = shop; setShop(l => addItems(l, items, Date.now())); toastUndo(tr`Na spisku: ${plural(items.length, 'stavka', 'stavke', 'stavki')}.`, () => setShop(was)); }} />}</Lazy>
      <Lazy open={win === 'poslednji'}>{() => <PoslednjiSheet open={win === 'poslednji'} close={() => setWin(null)} now={now} value={things} set={setThings} task={(title, date) => push({ title, date, done: false })} />}</Lazy>
      <Lazy open={win === 'matrica'}>{() => <MatricaSheet open={win === 'matrica'} close={() => setWin(null)} now={now} tasks={tasks} top={topOf(mine3, tasks, today).map(t => t.id.split('@')[0])} value={matrix} set={setMatrix} finish={t => { const was = stored; setTasks(ts => toggleTask(ts, t, today)); toastUndo(tr('Završeno'), () => setTasks(ts => undo(ts, was, ts))); }} />}</Lazy>
      <Lazy open={win === 'dugovi'}>{() => <DugoviSheet open={win === 'dugovi'} close={() => setWin(null)} value={debts} set={setDebts} cur={spends.at(-1)?.cur ?? homeCur()} />}</Lazy>
      <Lazy open={win === 'pakovanje'}>{() => <PakSheet open={win === 'pakovanje'} close={() => setWin(null)} value={trips} set={setTrips} />}</Lazy>
      <Lazy open={win === 'auto'}>{() => <AutoSheet open={win === 'auto'} close={() => setWin(null)} now={now} value={car} set={setCar} cur={settings.limit.cur} task={(title, date) => push({ title, date, done: false })} />}</Lazy>
      <Lazy open={win === 'garancije'}>{() => <GarancijeSheet open={win === 'garancije'} close={() => setWin(null)} now={now} value={warranties} set={setWarranties} />}</Lazy>
      <Lazy open={win === 'disanje'}>{() => <DisanjeSheet open={win === 'disanje'} close={() => setWin(null)} now={now} value={breaths} set={setBreaths} />}</Lazy>
      <Lazy open={win === 'izazovi'}>{() => <IzazoviSheet open={win === 'izazovi'} close={() => setWin(null)} now={now} value={challenges} set={setChallenges} />}</Lazy>
      <Lazy open={win === 'tajmeri'}>{() => <TajmeriSheet open={win === 'tajmeri'} close={() => setWin(null)} value={timers} set={setTimers} />}</Lazy>
      <Lazy open={win === 'zelje'}>{() => <ZeljeSheet open={win === 'zelje'} close={() => setWin(null)} now={now} value={wishes} set={setWishes} cur={settings.limit.cur} buy={w => { const id = `${Date.now()}`; setSpends(l => addSpend(l, { id, title: w.title, amount: w.sum!, cur: w.cur!, date: today, cat: catOf(w.title) })); return () => setSpends(l => l.filter(q => q.id !== id)); }} />}</Lazy>
      <Lazy open={win === 'gledam'}>{() => <GledamSheet open={win === 'gledam'} close={() => setWin(null)} now={now} value={titles} set={setTitles} />}</Lazy>
      <Lazy open={win === 'nedelja'}>{() => <NedeljaSheet open={win === 'nedelja'} close={() => setWin(null)} now={now} events={allEvents} tasks={stored} value={weeks} set={setWeeks} plus={plus} plans={() => setWin('planovi')} move={(picks, n) => { const was = stored.filter(t => (picks[t.id] ?? KEEP) !== KEEP); setTasks(ts => settle(ts, picks)); toastUndo(tr`Sređeno: ${n}`, () => setTasks(ts => unsettle(ts, was))); }} add={(q, day) => { const t = parseTask(q, new Date(), day); if (!t) return false; push(t); toast(noted(t, new Date())); return true; }} someday={someday} plan={planSome} />}</Lazy>
      <Lazy open={win === 'vise'}>{() => <ViseSheet open={win === 'vise'} close={() => setWin(null)} now={now} tasks={stored} apply={(ids, a) => { const was = stored.filter(t => ids.includes(t.id)); setTasks(ts => applyTo(ts, ids, a)); toastUndo(tr`Sređeno: ${was.length}`, () => setTasks(ts => revert(ts, was))); }} later={ids => { const was = stored.filter(t => ids.includes(t.id)), old = someday; setTasks(ts => ts.filter(t => !ids.includes(t.id))); setSomeday(v => addSomeday(v, was.map(t => t.title).join('\n'), Date.now())); toastUndo(tr`Sređeno: ${was.length}`, () => { setTasks(ts => revert(ts, was)); setSomeday(() => old); }); }} />}</Lazy>
      <Lazy open={win === 'slobodan'}>{() => <SlobodanSheet open={win === 'slobodan'} close={() => setWin(null)} now={now} events={allEvents} tasks={tasks} />}</Lazy>
      <Lazy open={win === 'izvod'}>{() => <IzvodSheet open={win === 'izvod'} close={() => setWin(null)} now={now} spends={spends} home={spends.at(-1)?.cur ?? homeCur()} add={(out, inn) => { const id = `${Date.now()}-b`, mine = (q: { id: string }) => q.id.startsWith(id); setSpends(l => [...l, ...out.map((q, i) => ({ ...q, id: `${id}${i}` }))].sort((a, b) => a.date.localeCompare(b.date)).slice(-MOST)); if (inn.length) setIncomes(v => inn.reduce((a, q, i) => addIncome(a, { id: `${id}u${i}`, title: q.title, amount: q.amount, cur: q.cur, date: q.date }), v)); setWin(null); toastUndo(tr`Upisano: ${out.length + inn.length}`, () => { setSpends(l => l.filter(q => !mine(q))); setIncomes(v => ({ list: v.list.filter(q => !mine(q)) })); }); }} />}</Lazy>
      <Lazy open={win === 'novo'}>{() => <NovostiSheet open={win === 'novo'} close={() => setWin(null)} seen={settings.novo ?? 0} done={() => setSettings(s => ({ ...s, novo: LATEST }))} go={w => (w === 'sadrzaj' || w === 'podsetnici' ? setWin(w) : tools(w))} />}</Lazy>
      <Lazy open={win === 'napolju'}>{() => <NapoljuSheet open={win === 'napolju'} close={() => setWin(null)} now={now} weather={weather} place={settings.place.name} events={allEvents} tasks={tasks} write={t => { push(t); toast(noted(t, new Date())); }} />}</Lazy>
      <Lazy open={win === 'pametne'}>{() => <PametneSheet open={win === 'pametne'} close={() => setWin(null)} now={now} tasks={tasks} value={smarts} set={setSmarts} show={id => { setSmart(id); setWin(null); openList('obaveze'); }} />}</Lazy>
      <Lazy open={win === 'pozajmljeno'}>{() => <PozajmljenoSheet open={win === 'pozajmljeno'} close={() => setWin(null)} now={now} value={lents} set={setLents} debts={() => setWin('dugovi')} />}</Lazy>
      <Lazy open={win === 'krug'}>{() => <KrugSheet open={win === 'krug'} close={() => setWin(null)} now={now} value={circle} set={setCircle} />}</Lazy>
      <Lazy open={win === 'biljke'}>{() => <BiljkeSheet open={win === 'biljke'} close={() => setWin(null)} now={now} value={plants} set={setPlants} />}</Lazy>
      <Lazy open={win === 'bez'}>{() => <BezSheet open={win === 'bez'} close={() => setWin(null)} value={quits} set={setQuits} cur={settings.limit.cur} breathe={() => setWin('disanje')} />}</Lazy>
      <Lazy open={win === 'bilans'}>{() => <BilansSheet open={win === 'bilans'} close={() => setWin(null)} now={now} value={incomes} set={setIncomes} spends={spends} pay={wage} home={settings.limit.cur} plus={plus} plans={() => setWin('planovi')} edit={q => { setWin(null); setSpend(q); }} go={() => { setWin(null); openList('troskovi'); }} />}</Lazy>
      <Lazy open={win === 'uporedi'}>{() => <UporediSheet open={win === 'uporedi'} close={() => setWin(null)} cur={settings.limit.cur} />}</Lazy>
      <Lazy open={win === 'crkva'}>{() => <CrkvaSheet open={win === 'crkva'} close={() => setWin(null)} now={now} value={church} set={setChurch} add={d => { if (!dates.some(q => q.title === d.title)) addDate(d); }} />}</Lazy>
      <Lazy open={win === 'rodjendani'}>{() => <RodjendaniSheet open={win === 'rodjendani'} close={() => setWin(null)} dates={dates} add={l => { const at = Date.now(), made = l.map((d, i) => ({ ...d, id: `${at}${i}` })); setDates(q => [...q, ...made]); toastUndo(tr`Dodato datuma: ${made.length}`, () => setDates(q => q.filter(d => !made.some(m => m.id === d.id)))); }} />}</Lazy>
      <Lazy open={win === 'izvoz'}>{() => <IzvozSheet open={win === 'izvoz'} close={() => setWin(null)} now={now} all={{ tasks: stored, spends, bills, habits, notes, journal, work: hours, times, body, incomes }} />}</Lazy>
      <Lazy open={win === 'jednom'}>{() => <JednomSheet open={win === 'jednom'} close={() => setWin(null)} now={now} value={someday} set={setSomeday} plan={planSome} />}</Lazy>
      <Lazy open={win === 'putovanja'}>{() => <PutovanjaSheet open={win === 'putovanja'} close={() => setWin(null)} now={now} value={travels} set={setTravels} cur={settings.limit.cur} pack={() => setWin('pakovanje')} />}</Lazy>
      <Lazy open={win === 'pokloni'}>{() => <PokloniSheet open={win === 'pokloni'} close={() => setWin(null)} now={now} value={gifts} set={setGifts} dates={dates} cur={settings.limit.cur} goDates={() => { setWin(null); openList('datumi'); }} />}</Lazy>
      <Lazy open={win === 'merenja'}>{() => <MerenjaSheet open={win === 'merenja'} close={() => setWin(null)} now={now} value={readings} set={setReadings} />}</Lazy>
      <Lazy open={win === 'kucni'}>{() => <KucniSheet open={win === 'kucni'} close={() => setWin(null)} now={now} value={house} set={setHouse} />}</Lazy>
      <Lazy open={win === 'sad'}>{() => <SadSheet open={win === 'sad'} close={() => setWin(null)} now={now} from={{ tasks, home: house, habits, decks, titles }} finish={t => { const was = stored; setTasks(ts => toggleTask(ts, t, today)); toastUndo(tr`Gotovo: ${t.title}.`, () => setTasks(ts => undo(ts, was, toggleTask(was, t, today)))); }} go={tools} habits={() => { setWin(null); openList('navike'); }} focus={(name, min) => { void recordAll([{ kind: 'tajmer', t: { name, ms: min * 60e3 } }]).then(t => toast(t)); setWin('tajmeri'); }} />}</Lazy>
      <Lazy open={win === 'radno'}>{() => <RadnoSheet open={win === 'radno'} close={() => setWin(null)} value={hours} set={setHours} cur={settings.limit.cur} />}</Lazy>
      <Lazy open={win === 'stednja'}>{() => <StednjaSheet open={win === 'stednja'} close={() => setWin(null)} value={savers} set={setSavers} cur={settings.limit.cur} party={() => setParty(n => n + 1)} />}</Lazy>
      <Lazy open={win === 'plata'}>{() => <PlataSheet open={win === 'plata'} close={() => setWin(null)} now={now} value={wage} set={setWage} spends={spends} bills={bills} home={settings.limit.cur} go={w => { setWin(null); openList(w); }} />}</Lazy>
      <Lazy open={win === 'brojila'}>{() => <BrojilaSheet open={win === 'brojila'} close={() => setWin(null)} now={now} value={meters} set={setMeters} cur={settings.limit.cur} remind={title => { const d = new Date(), t: Omit<Task, 'id'> = { title, date: dayKey(d), done: false, every: [], rep: { u: 'm', n: 1 } }; push(t); toast(noted(t, d)); }} />}</Lazy>
      <Lazy open={win === 'projekti'}>{() => <ProjektiSheet open={win === 'projekti'} close={() => setWin(null)} value={times} set={setTimes} />}</Lazy>
      <Lazy open={win === 'telo'}>{() => <TeloSheet open={win === 'telo'} close={() => setWin(null)} now={now} value={body} set={setBody} />}</Lazy>
      <Lazy open={win === 'klub'}>{() => <KlubSheet open={win === 'klub'} close={() => setWin(null)} value={clubs} set={setClubs} />}</Lazy>
      <Lazy open={win === 'qr'}>{() => <QrSheet open={win === 'qr'} close={() => setWin(null)} value={codes} set={setCodes} />}</Lazy>
      <Lazy open={win === 'tabla'}>{() => <TablaSheet open={win === 'tabla'} close={() => setWin(null)} value={boards} set={setBoards} task={title => { push({ title, date: dayKey(new Date()), done: false }); toast(tr`Zapisano: ${title}, ${tr('danas')}.`); }} />}</Lazy>
      <Lazy open={win === 'proslava'}>{() => <ProslavaSheet open={win === 'proslava'} close={() => setWin(null)} now={now} value={parties} set={setParties} cur={homeCur()} push={l => { const at = Date.now(); setTasks(ts => [...ts, ...l.map((t, i) => ({ ...t, id: `${at}-g${i}` }))]); }} />}</Lazy>
      <Lazy open={win === 'odmor'}>{() => <OdmorSheet open={win === 'odmor'} close={() => setWin(null)} now={now} value={leave} set={setLeave} />}</Lazy>
      <Lazy open={win === 'dokumenta'}>{() => <DokumentaSheet open={win === 'dokumenta'} close={() => setWin(null)} now={now} value={papers} set={setPapers} />}</Lazy>
      <Lazy open={win === 'hitno'}>{() => <HitnoSheet open={win === 'hitno'} close={() => setWin(null)} value={urgent} set={setUrgent} />}</Lazy>
      <Lazy open={win === 'svet'}>{() => <SvetSheet open={win === 'svet'} close={() => setWin(null)} now={now} value={world} set={setWorld} />}</Lazy>
      <Lazy open={win === 'beba'}>{() => <BebaSheet open={win === 'beba'} close={() => setWin(null)} />}</Lazy>
      <Lazy open={win === 'ljubimci'}>{() => <LjubimciSheet open={win === 'ljubimci'} close={() => setWin(null)} now={now} value={pets} set={setPets} />}</Lazy>
      <Lazy open={win === 'kredit'}>{() => <KreditSheet open={win === 'kredit'} close={() => setWin(null)} value={loans} set={setLoans} cur={settings.limit.cur} now={now} />}</Lazy>
      <Lazy open={win === 'godina'}>{() => <GodinaSheet open={win === 'godina'} close={() => setWin(null)} now={now} all={whole} />}</Lazy>
      <Lazy open={win === 'znacke'}>{() => <ZnackeSheet open={win === 'znacke'} close={() => setWin(null)} all={whole} won={won} set={setWon} />}</Lazy>
      <Lazy open={win === 'pretplate'}>{() => <PretplateSheet open={win === 'pretplate'} close={() => setWin(null)} now={now} bills={bills} value={subs} set={setSubs} task={(title, date) => { const t = { title, date, done: false }; push(t); toast(noted(t, new Date())); }} add={() => { setWin(null); openList('racuni'); }} />}</Lazy>
      <Lazy open={win === 'selidba'}>{() => <SelidbaSheet open={win === 'selidba'} close={() => setWin(null)} tasks={tasks} notes={notes} add={(t, n) => { const at = Date.now(), id = `${at}-p`, mine = (q: { id: string }) => q.id.startsWith(id); setTasks(l => [...l, ...t.map((q, i) => ({ ...q, id: `${id}${i}` }))]); setNotes(l => [...n.map((text, i) => ({ id: `${id}${i}`, text, at })), ...l].slice(0, MOST_NOTES)); setWin(null); toastUndo(tr`Preneto: ${t.length + n.length}`, () => { setTasks(l => l.filter(q => !mine(q))); setNotes(l => l.filter(q => !mine(q))); }); }} />}</Lazy>
      <Lazy open={win === 'mere'}>{() => <MereSheet open={win === 'mere'} close={() => setWin(null)} />}</Lazy>
      <Lazy open={win === 'rutine'}>{() => <RutineSheet open={win === 'rutine'} close={() => setWin(null)} now={now} value={routines} set={setRoutines} />}</Lazy>
      <Lazy open={win === 'ostava'}>{() => <OstavaSheet open={win === 'ostava'} close={() => setWin(null)} now={now} value={pantry} set={setPantry} shop={title => { const was = shop; setShop(l => addItems(l, [title], Date.now())); return () => setShop(was); }} />}</Lazy>
      <Lazy open={win === 'ocene'}>{() => <OceneSheet open={win === 'ocene'} close={() => setWin(null)} now={now} value={grades} set={setGrades} study={(title, days) => { const at = `${Date.now()}-o`; setTasks(l => [...l, ...days.map((date, i) => ({ id: `${at}${i}`, title: tr`Učenje: ${title}`, date, done: false }))]); return () => setTasks(l => l.filter(t => !t.id.startsWith(at))); }} />}</Lazy>
      <Lazy open={win === 'pismo'}>{() => <PismoSheet open={win === 'pismo'} close={() => setWin(null)} now={now} value={letters} set={setLetters} />}</Lazy>
      <Lazy open={win === 'odluka'}>{() => <OdlukaSheet open={win === 'odluka'} close={() => setWin(null)} value={wheels} set={setWheels} add={title => { const t = { title, date: today, done: false }; push(t); toast(noted(t, new Date())); }} />}</Lazy>
      <Lazy open={win === 'mesec'}>{() => <MesecSheet open={win === 'mesec'} close={() => setWin(null)} now={now} src={monthly} cur={settings.limit.cur} add={(q, day) => { const t = parseTask(q, new Date(), day); if (!t) return false; push(t); toast(noted(t, new Date())); return true; }} toggle={t => toggle({ id: t.id, title: t.title, at: 0, task: t })} edit={t => { setWin(null); edit({ id: t.id, title: t.title, at: 0, task: t }); }} />}</Lazy>
      <Lazy open={win === 'uradjeno'}>{() => <UradjenoSheet open={win === 'uradjeno'} close={() => setWin(null)} now={now} history={past} />}</Lazy>
      <Lazy open={win === 'kartice'}>{() => <KarticeSheet open={win === 'kartice'} close={() => setWin(null)} now={now} value={decks} set={setDecks} plus={plus} plans={() => setWin('planovi')} />}</Lazy>
      <Lazy open={win === 'post'}>{() => <PostSheet open={win === 'post'} close={() => setWin(null)} now={now} value={fasts} set={setFasts} />}</Lazy>
      <Lazy open={win === 'horoskop'}>{() => <HoroskopSheet open={win === 'horoskop'} close={() => setWin(null)} now={now} value={star} set={setStar} />}</Lazy>
      <Lazy open={win === 'ciklus'}>{() => <CiklusSheet open={win === 'ciklus'} close={() => setWin(null)} now={now} value={cycle} set={setCycle} />}</Lazy>
      <Lazy open={win === 'hrana'}>{() => <HranaSheet open={win === 'hrana'} close={() => setWin(null)} now={now} value={food} set={setFood} account={() => setWin('nalog')} />}</Lazy>
      <Lazy open={win === 'trka'}>{() => <TrkaSheet open={win === 'trka'} close={() => setWin(null)} now={now} log={gym} set={setGym} />}</Lazy>
      <Lazy open={win === 'spremnost'}>{() => <SpremnostSheet open={win === 'spremnost'} close={() => setWin(null)} now={now} api={health} goal={mine3.goals.san} plus={plus} plans={() => setWin('planovi')} lighter={() => setWin('energija')} connect={() => setWin('zdravlje')} />}</Lazy>
      <Lazy open={win === 'trazi'}>{() => <TraziSheet open={win === 'trazi'} close={() => setWin(null)} pile={pile} pick={openHit} />}</Lazy>
      <Lazy open={win === 'niz'}>{() => <NizSheet open={win === 'niz'} close={() => setWin(null)} {...niz} />}</Lazy>
      <Lazy open={cheer}>{() => <Proslava open={cheer} close={() => setScore(v => ({ ...v, saw: today }))} score={score} now={now} />}</Lazy>
      <Lazy open={win === 'planovi'}>{() => <PlansSheet open={win === 'planovi'} close={() => setWin(null)} account={() => setWin('nalog')} terms={() => read('uslovi', 'planovi')} />}</Lazy>
      <Lazy open={win === 'privatnost'}>{() => <PrivacySheet open={win === 'privatnost'} close={unread} value={settings} set={setSettings} terms={() => read('uslovi', 'privatnost')} />}</Lazy>
      <Lazy open={win === 'uslovi'}>{() => <UsloviSheet open={win === 'uslovi'} close={unread} />}</Lazy>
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
