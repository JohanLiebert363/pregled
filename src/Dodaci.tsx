// Kartice po uzoru na Now Brief koje nisu obaveze: upozorenja, put, gužva, parking, ljudi, vreme uz ekran, baterije, sećanja, muzika, video i ideja za sliku.
import * as Clipboard from 'expo-clipboard';
import * as Location from 'expo-location';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Image, Linking, PermissionsAndroid, Platform, ScrollView, Text, View } from 'react-native';
import { type CalEvent, type Day, dayKey, type ExtraId, type Task, type Weather, word } from './brief';
import { fetchWeather, get, searchPlace } from './data';
import { daysTo, inDays } from './dates';
import { Icon } from './icons';
import type { UI } from './glyphs';
import { hhmm } from './brief';
import { openMap } from './PorukeSheet';
import { Pressable } from './press';
import { notifyAllowed } from './notify';
import { mapsUrl, MODE, type Mode } from './put';
import { type Battery, type Channel, findTrip, heardFrom, imageIdea, lowOnes, music, pack, parseVideos, type Person, quiet, readChannel, silence, span, spotify, type Spot, type Travel, type Usage, usageText, type Video, walkTo, warnings, youtube } from './sadrzaj';
import { change, type Settings, useStored } from './store';
import { batteries, deviceSupported, launch, memories, type Memory, notesPeople, notesSupported, reminderState, screenUse } from './telefon';
import { C, F, sheet, type Slot } from './theme';
import { toast, toastUndo } from './toast';
import { Card, Chip, Heading, Lime, s } from './ui';
import { low, tr } from './i18n';

export type Places = { kuca: string; posao: string };
export const PEOPLE = 'ljudi', CHANNELS = 'kanali', PLACES = 'mesta', PARKED = 'parking', NONE: Places = { kuca: '', posao: '' };
const web = (url: string) => { if (/^https:\/\/(?:open\.spotify\.com|www\.youtube\.com|gemini\.google\.com|play\.google\.com)\//.test(url)) Linking.openURL(url).catch(() => toast(tr('Link nije otvoren.'))); };

/** Kanal po linku ili @imenu. Kad se ne pronađe, ostaje kao pretraga na YouTube-u. */
export async function findChannel(input: string): Promise<Channel | null> {
  const c = readChannel(input); if (!c) return null;
  let id = c.id;
  if (!id && c.page) id = (await get(c.page).catch(() => '')).match(/(?:"externalId":"|youtube\.com\/channel\/)(UC[\w-]{22})/)?.[1];
  if (!id) return { id: c.name.toLowerCase(), name: c.name };
  const feed = await get(FEED(id)).then(parseVideos).catch(() => null);
  return { id, feed: id, name: (feed?.name || c.name).slice(0, 60) };
}
const FEED = (id: string) => `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(id)}`;

/** Pamti gde je auto. Tačna lokacija se traži samo ovde i ostaje na telefonu. */
export async function park(): Promise<boolean> {
  try {
    if (Platform.OS === 'android' && deviceSupported) { const r = await PermissionsAndroid.requestMultiple(['android.permission.ACCESS_FINE_LOCATION', 'android.permission.ACCESS_COARSE_LOCATION']); if (r['android.permission.ACCESS_FINE_LOCATION'] !== 'granted') { toast(tr('Za parking treba tačna lokacija. Izaberi „Tačna“ kad telefon pita.')); return false; } }
    else if (!(await Location.requestForegroundPermissionsAsync()).granted) { toast(tr('Lokacija nije dozvoljena.')); return false; }
    const p = await Promise.race([Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }), new Promise<never>((_, no) => setTimeout(() => no(new Error('sporo')), 20e3))]);
    await change<Spot | null>(PARKED, null, () => ({ lat: p.coords.latitude, lon: p.coords.longitude, at: Date.now(), near: Math.round(p.coords.accuracy ?? 0) }));
    toast(tr('Zapamćeno gde je auto.')); return true;
  } catch { toast(tr('Lokacija nije pronađena. Izađi na otvoreno i probaj ponovo.')); return false; }
}

/** Čita kad se aplikacija otvori i kad se u nju vrati, ali ne češće od `min` minuta. */
function usePull<T>(on: boolean, min: number, read: () => Promise<T>, empty: T): T {
  const [v, setV] = useState(empty), at = useRef(0), job = useRef(read); job.current = read;
  useEffect(() => {
    if (!on) { at.current = 0; return; } let live = true;
    const go = () => { if (Date.now() - at.current < min * 60e3) return; at.current = Date.now(); job.current().then(r => { if (live) setV(r); }, e => console.warn('Dodatak', e instanceof Error ? e.message : e)); };
    go(); const sub = AppState.addEventListener('change', st => { if (st === 'active') go(); }); return () => { live = false; sub.remove(); };
  }, [on, min]);
  return on ? v : empty;
}
function Row({ icon, title, text, children, onPress }: { icon: keyof typeof UI; title: string; text?: string; children?: ReactNode; onPress?: () => void }) {
  const body = <><View style={x.dot}><Icon name={icon} color={C.ink} size={22} /></View><View style={{ flex: 1 }}><Text style={s.title}>{title}</Text>{!!text && <Text style={s.text}>{text}</Text>}</View></>;
  return <Card>{onPress ? <Pressable onPress={onPress} style={x.line} accessibilityRole="button">{body}<Icon name="strelica" size={18} /></Pressable> : <View style={x.line}>{body}</View>}{children && <View style={x.buttons}>{children}</View>}</Card>;
}
const More = ({ label, onPress }: { label: string; onPress: () => void }) => <Pressable onPress={onPress} style={x.more} accessibilityRole="button"><Text style={s.link}>{label}</Text></Pressable>;

type Props = { settings: Settings; weather: Weather | null; events: CalEvent[]; tasks: Task[]; slot: Slot; now: Date; day?: Day; demo: boolean; open: () => void; check: () => void };
/** Ono što ne sme da se propusti: iznad obaveza. */
export function Vazno({ settings, weather, events, tasks, now, demo, open, check }: Props) {
  const on = settings.cards, bad = on.upozorenje ? warnings(weather, now) : [], trip = on.put ? findTrip(events, tasks, now) : null;
  const [spot, setSpot] = useStored<Spot | null>(PARKED, null), [offered, setOffered, known] = useStored<boolean>('ponuda-delova', false);
  const some = settings.poruke || on.ekran || on.baterije || on.secanja;
  return (<>
    {settings.notify && !demo && <Cutanje check={check} />}
    {bad.map(b => <Row key={b.id} icon="opasnost" title={b.title} text={b.text} />)}
    {known && !offered && !some && deviceSupported && !demo && <Row icon="iskra" title={tr('Poveži i ostalo')} text={tr('Poruke, vreme uz ekran, baterije slušalica i sećanja. Biraš šta želiš.')}><Lime label={tr('Izaberi')} onPress={() => { setOffered(true); open(); }} /><More label={tr('Ne sada')} onPress={() => setOffered(true)} /></Row>}
    {on.parking && spot && now.getTime() - spot.at < 7 * 86400e3 && <Row icon="auto" title={tr('Auto je parkiran')} text={`${dayKey(new Date(spot.at)) === dayKey(now) ? tr`Danas u ${hhmm(spot.at)}` : `${new Date(spot.at).getDate()}.${new Date(spot.at).getMonth() + 1}. ${hhmm(spot.at)}`}${spot.near > 30 ? `, ± ${spot.near} m` : ''}`}><Lime label={tr('Vodi me do auta')} onPress={() => openMap(walkTo(spot))} /><More label={tr('Skloni')} onPress={() => { setSpot(null); toastUndo(tr('Parking je sklonjen.'), () => setSpot(spot)); }} /></Row>}
    {trip && <Put key={trip.id + trip.date} trip={trip} now={now} />}
  </>);
}
/** Podsetnici ne smeju da prestanu bez reči. */
function Cutanje({ check }: { check: () => void }) {
  const [bad, setBad] = useState<'' | 'nema' | 'kasne'>(''), [skip, setSkip, known] = useStored<boolean>('kasne-ne-pitaj', false);
  useEffect(() => { const look = () => { notifyAllowed().then(ok => setBad(!ok ? 'nema' : reminderState()?.exact === false ? 'kasne' : ''), () => {}); }; look(); const sub = AppState.addEventListener('change', st => { if (st === 'active') look(); }); return () => sub.remove(); }, []);
  if (!bad || !known || (bad === 'kasne' && skip) || Platform.OS === 'web') return null;
  return <Row icon="opasnost" title={bad === 'nema' ? tr('Podsetnici ne stižu') : tr('Podsetnici mogu da kasne')} text={bad === 'nema' ? tr('Telefon je isključio obaveštenja za Pregled.') : tr('Telefon sme da ih pomeri za više minuta.')}><Lime label={tr('Popravi')} onPress={check} />{bad === 'kasne' && <More label={tr('Ne sada')} onPress={() => setSkip(true)} />}</Row>;
}
function Put({ trip, now }: { trip: Travel; now: Date }) {
  const [day, setDay] = useState<Day | null>(null), [name, setName] = useState(trip.to);
  useEffect(() => { let on = true; void (async () => { try { const [p] = await searchPlace(trip.to); if (!p) return; const w = await fetchWeather(p); if (on) { setName(p.name); setDay(w.days.find(d => d.key === trip.date) ?? null); } } catch { /* bez prognoze kartica i dalje vredi */ } })(); return () => { on = false; }; }, [trip.to, trip.date]);
  return <Row icon="avion" title={`${name}, ${low(inDays(daysTo(trip.date, now)))}`} text={[trip.title, day ? `${word(day.code)}, ${Math.round(day.min)} / ${Math.round(day.max)}°` : '', day ? tr`Ponesi: ${pack(day).join(', ')}.` : ''].filter(Boolean).join('\n')}><Lime label={tr('Otvori mapu')} onPress={() => openMap(mapsUrl(trip.to, 'kola'))} /></Row>;
}

/** Ostalo: ispod obaveza. */
export function Dodaci({ settings, weather, slot, now, day, demo, open }: Props) {
  const on = settings.cards, mine = deviceSupported && !demo;
  const [people, setPeople] = useStored<Person[]>(PEOPLE, []), [channels] = useStored<Channel[]>(CHANNELS, []), [places] = useStored<Places>(PLACES, NONE);
  const use = usePull<Usage | null>(mine && on.ekran, 5, screenUse, null), power = usePull<Battery[]>(mine && on.baterije, 2, batteries, []), old = usePull<Memory[]>(mine && on.secanja, 60, memories, []);
  const feeds = channels.flatMap(c => c.feed ?? []).join(' ');
  const pullVideos = useCallback(async () => (await Promise.all(feeds.split(' ').filter(Boolean).slice(0, 12).map(id => get(FEED(id)).then(t => parseVideos(t).list, () => [] as Video[])))).flat().sort((a, b) => b.at - a.at).slice(0, 4), [feeds]);
  const videos = usePull<Video[]>(on.video && !!feeds && !demo, 30, pullVideos, []);
  const names = people.map(p => p.name).join('\n');
  useEffect(() => { if (!notesSupported || !names) return; const look = () => { const seen = notesPeople(names.split('\n')); setPeople(l => { const n = heardFrom(l, seen); return n.some((p, i) => p.last !== l[i].last) ? n : l; }); }; look(); const sub = AppState.addEventListener('change', st => { if (st === 'active') look(); }); return () => sub.remove(); }, [names]);
  const calls = on.ljudi ? quiet(people, now).slice(0, 2) : [], to = slot === 'vece' ? places.kuca : slot === 'jutro' ? places.posao : '', idea = imageIdea(now, settings.place.name, low(word(day?.code ?? 2))), tunes = music(slot, day?.code ?? 0, day?.max ?? 15), weekend = [0, 6].includes(now.getDay());
  const show = (k: ExtraId) => on[k], [mode] = useStored<Mode>(MODE, 'kola');
  return (<>
    {show('saobracaj') && !!to && !(slot === 'jutro' && weekend) && <Row icon="auto" title={slot === 'vece' ? tr('Put do kuće') : tr('Put do posla')} text={to}><Lime label={mode === 'kola' ? tr('Vidi gužvu') : tr('Otvori put')} onPress={() => openMap(mapsUrl(to, mode))} /></Row>}
    {calls.map(p => <Row key={p.id} icon="telefon" title={p.name} text={`${silence(p, now)}.`}><Lime label={tr('Čuli smo se')} onPress={() => { setPeople(l => l.map(q => (q.id === p.id ? { ...q, last: Date.now() } : q))); toastUndo(tr('Zapamćeno.'), () => setPeople(l => l.map(q => (q.id === p.id ? p : q)))); }} /></Row>)}
    {use && use.total > 0 && <View><Heading title={tr('Vreme uz ekran')} /><Card><Text style={x.big}>{span(use.total)}</Text><Text style={s.text}>{usageText(use)}</Text>
      {use.top.map(a => <View key={a.name} style={x.app}><Text style={[s.itemText, { flex: 1 }]} numberOfLines={1}>{a.name}</Text><View style={x.track}><View style={[x.fill, { width: `${Math.max(4, Math.round((a.ms / use.top[0].ms) * 100))}%` }]} /></View><Text style={x.span}>{span(a.ms)}</Text></View>)}</Card></View>}
    {power.length > 0 && <View><Heading title={tr('Baterije')} /><Card>{power.map((b, i) => <View key={i} style={x.app}><Text style={[s.itemText, { flex: 1 }]} numberOfLines={1}>{b.phone ? tr('Ovaj telefon') : b.name}</Text><View style={x.track}><View style={[x.fill, { width: `${b.level}%` }, b.level <= 20 && { backgroundColor: C.red }]} /></View><Text style={x.span}>{b.level}%</Text></View>)}{lowOnes(power).length > 0 && <Text style={s.note}>{tr`Uskoro napuni: ${lowOnes(power).map(b => (b.phone ? tr('telefon') : b.name)).join(', ')}.`}</Text>}</Card></View>}
    {old.length > 0 && <View><Heading title={tr('Na današnji dan')} /><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingTop: 12 }}>{old.map(m => <View key={m.uri}><Image source={{ uri: m.uri }} style={x.photo} accessibilityLabel={tr`Fotografija iz ${m.year}.`} /><Text style={x.year}>{m.year}</Text></View>)}</ScrollView></View>}
    {show('kuca') && <Row icon="kuca" title={tr('Pametan dom')} text={tr('Otvori SmartThings da upravljaš uređajima.')} onPress={() => { if (!launch('kuca')) web('https://play.google.com/store/apps/details?id=com.samsung.android.oneconnect'); }} />}
    {show('muzika') && <View><Heading title={tr('Muzika za sada')} /><View style={x.chips}>{tunes.map(m => <Chip key={m.q} raised label={m.label} on={false} onPress={() => web(spotify(m.q))} />)}</View></View>}
    {show('video') && channels.length > 0 && <View><Heading title="YouTube" link={tr('Kanali')} onLink={open} /><Card>{videos.map(v => <Pressable key={v.id} style={x.video} accessibilityRole="button" onPress={() => web(`https://www.youtube.com/watch?v=${v.id}`)}><Image source={{ uri: `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg` }} style={x.thumb} /><View style={{ flex: 1 }}><Text style={s.itemText} numberOfLines={2}>{v.title}</Text><Text style={s.sub}>{v.channel}</Text></View></Pressable>)}
      {channels.filter(c => !c.feed).slice(0, 4).map(c => <Pressable key={c.id} style={x.app} accessibilityRole="button" onPress={() => web(youtube(c.name))}><Text style={[s.itemText, { flex: 1 }]}>{c.name}</Text><Icon name="strelica" size={18} /></Pressable>)}
      {!videos.length && !!feeds && <Text style={s.note}>{tr('Novi snimci se učitavaju kad ima interneta.')}</Text>}</Card></View>}
    {show('ideja') && <Row icon="slika" title={idea.title} text={idea.prompt}><Lime label={tr('Napravi u Gemini-ju')} onPress={() => { void Clipboard.setStringAsync(idea.prompt).then(() => { toast(tr('Opis je kopiran. Nalepi ga u Gemini.')); if (!launch('gemini')) web('https://gemini.google.com/app'); }); }} /></Row>}
  </>);
}

const x = sheet(() => ({
  line: { flexDirection: 'row', alignItems: 'center', gap: 14 }, dot: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center' },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 12 }, more: { height: 46, paddingHorizontal: 16, justifyContent: 'center' }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  big: { color: C.accent, fontFamily: F.head, fontSize: 30 }, app: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 }, track: { width: 90, height: 8, borderRadius: 4, backgroundColor: C.high, overflow: 'hidden' }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent }, span: { minWidth: 72, textAlign: 'right', color: C.soft, fontFamily: F.strong, fontSize: 14 },
  photo: { width: 150, height: 200, borderRadius: 22, backgroundColor: C.raised }, year: { position: 'absolute', left: 12, bottom: 10, color: C.photo, fontFamily: F.head, fontSize: 18, textShadowColor: 'rgba(0,0,0,0.7)', textShadowRadius: 6 },
  video: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 76 }, thumb: { width: 104, height: 60, borderRadius: 12, backgroundColor: C.high },
}));
