// Trčanje uz GPS: vreme, put i tempo dok traje, a posle crtež puta. Bez mape, da put ne bi išao ničijem serveru.
import { useEffect, useState } from 'react';
import { Linking, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { dayKey } from './brief';
import { dayMonth } from './dates';
import { BEHIND, gpsRuns, startGps, stopGps } from './gps';
import { tr } from './i18n';
import { Icon } from './icons';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { begin, draw, finish, type Live, pack, paceNow, pause, resume, sayTime, seconds, splits, TRKA, unpack } from './ruta';
import { useStored } from './store';
import { C, F, sheet } from './theme';
import { toast } from './toast';
import { addRun, dropRun, type Log, type Run, sayTempo, tempo, weekKm } from './trening';
import { Card, Heading, Lime, s } from './ui';

const km = (n: number) => n.toFixed(2).replace('.', ',');
/** Crtež puta: zelena tačka je početak, a naglašena kraj. */
export function Put({ path, w, h, thin }: { path: number[][][]; w: number; h: number; thin?: boolean }) { const d = w ? draw(path, w, h, thin ? 6 : 18) : null; return d ? <Svg width={w} height={h}><Path d={d.d} stroke={C.accent} strokeWidth={thin ? 2.5 : 5} fill="none" strokeLinejoin="round" strokeLinecap="round" />{!thin && <><Circle cx={d.from[0]} cy={d.from[1]} r={7} fill="#5FCFA2" /><Circle cx={d.to[0]} cy={d.to[1]} r={8} fill={C.text} stroke={C.accent} strokeWidth={3} /></>}</Svg> : null; }
function Facts({ rows }: { rows: [string, string][] }) { return <View style={x.facts}>{rows.map(([v, l]) => <View key={l} style={{ flex: 1 }}><Text style={x.fact} numberOfLines={1} adjustsFontSizeToFit>{v}</Text><Text style={s.sub}>{l}</Text></View>)}</View>; }
function Parts({ list }: { list: number[] }) { const best = Math.min(...list); return <>{list.map((n, i) => <View key={i} style={x.part}><Text style={x.no}>{i + 1}</Text><View style={x.track}><View style={[x.fill, { width: `${Math.max(12, (best / n) * 100)}%`, backgroundColor: n === best ? C.accent : C.soft }]} /></View><Text style={x.time}>{sayTime(n)}</Text></View>)}</>; }

export function TrkaSheet({ open, close, now, log, set }: { open: boolean; close: () => void; now: Date; log: Log; set: (f: (l: Log) => Log) => void }) {
  const [live, setLive, ready] = useStored<Live | null>(TRKA, null), [tick, setTick] = useState(Date.now()), [w, setW] = useState(0), [note, setNote] = useState<'' | 'ne' | 'gruba' | 'greska'>(''), [pick, setPick] = useState<Run | null>(null), [busy, setBusy] = useState(false), [sure, setSure] = useState(false);
  const going = !!live && live.stop === null, runs = [...(log.runs ?? [])].reverse(), shown = pick && log.runs?.find(r => r.id === pick.id);
  useEffect(() => { if (!open || !going) return; setTick(Date.now()); const t = setInterval(() => setTick(Date.now()), 1000); return () => clearInterval(t); }, [open, going]);
  // Ako je telefon ugasio praćenje dok je trčanje trajalo, pokreni ga ponovo kad se ekran otvori.
  useEffect(() => { if (open && ready && going) void gpsRuns().then(on => { if (!on) return startGps(); }).catch(e => console.warn('gps', e)); }, [open, ready]);
  const turn = async (f: () => void) => { if (busy) return; setBusy(true); setNote(''); try { const a = await startGps(); if (a !== 'da') return setNote(a); f(); } catch (e) { console.warn('gps', e instanceof Error ? e.message : e); setNote('greska'); } finally { setBusy(false); } };
  const go = () => turn(() => { setPick(null); setLive(begin(Date.now())); setTick(Date.now()); });
  const end = () => { if (!live) return; const t = Date.now(), r = finish(live, t, dayKey(new Date(live.at))); if (!r && !sure) { setSure(true); return; } setSure(false); void stopGps().catch(e => console.warn('gps', e)); setLive(null); if (r) { set(l => addRun(l, r)); setPick(r); } else toast(tr('Kratko trčanje nije sačuvano.')); };
  const sec = live ? seconds(live, tick) : 0, pace = live ? paceNow(live) : null, avg = live && live.km >= 0.05 ? Math.round(sec / live.km) : null;
  return (
    <Page open={open} close={close} title={tr('Trčanje')}>
      {live ? <View key="uzivo"><Card><Text style={x.huge} accessibilityLabel={`${km(live.km)} km`}>{km(live.km)}<Text style={x.unit}> km</Text></Text><Facts rows={[[sayTime(sec), tr('vreme')], [pace ? sayTempo(Math.round(pace * 60)) : '–', tr('sada')], [avg ? sayTempo(avg) : '–', tr('prosek')]]} />
          <View style={x.map} onLayout={e => setW(e.nativeEvent.layout.width)}>{live.dots.length > 1 ? <Put path={unpack(pack(live))} w={w} h={220} /> : <Text style={s.text}>{live.stop !== null ? tr('Pauza') : tr('Tražim signal. Izađi na otvoreno.')}</Text>}</View>
          <View style={f.row}>{going ? <Lime label={tr('Pauza#dugme')} onPress={() => { const t = Date.now(); setLive(v => v && pause(v, t)); setTick(t); void stopGps().catch(e => console.warn('gps', e)); }} /> : <Lime label={tr('Nastavi')} onPress={() => { void turn(() => { const t = Date.now(); setLive(v => v && resume(v, t)); }); }} />}<Btn inset red={sure} label={sure ? tr('Prekratko je, odbaci') : tr('Završi')} onPress={end} /></View></Card>
          {splits(live).length > 0 && <Card><Text style={s.title}>{tr('Po kilometru')}</Text><Parts list={splits(live)} /></Card>}
          <Text style={f.note}>{BEHIND ? tr('Možeš da zaključaš telefon i staviš ga u džep. Put se beleži dok stoji obaveštenje.') : tr('Ostavi ekran uključen, jer se put beleži samo dok je aplikacija otvorena.')}</Text></View>
      : shown ? <Card key="gotovo"><View style={x.top}><View style={{ flex: 1 }}><Text style={s.title}>{dayMonth(shown.d)}</Text></View><Pressable onPress={() => setPick(null)} style={s.hit} accessibilityRole="button" accessibilityLabel={tr('Zatvori')}><Icon name="zatvori" size={18} color={C.soft} /></Pressable></View><Facts rows={[[`${km(shown.km)} km`, tr('put')], [sayTime(Math.round(shown.min * 60)), tr('vreme')], [sayTempo(tempo(shown)), tr('tempo')]]} />
          {shown.path && <View style={x.map} onLayout={e => setW(e.nativeEvent.layout.width)}><Put path={unpack(shown.path)} w={w} h={220} /></View>}{!!shown.parts?.length && <><Text style={[s.title, { marginTop: 14 }]}>{tr('Po kilometru')}</Text><Parts list={shown.parts} /></>}<View style={f.row}><Btn inset red label={tr('Obriši')} onPress={() => { set(l => dropRun(l, shown.id)); setPick(null); }} /></View></Card>
      : <Card key="kreni"><Text style={x.huge}>{`${weekKm(log, now)}`.replace('.', ',')}<Text style={x.unit}> km</Text></Text><Text style={s.text}>{tr('ove nedelje')}</Text><View style={{ marginTop: 16 }}><Lime wide label={busy ? tr('Sačekaj') : tr('Kreni')} onPress={() => { void go(); }} /></View></Card>}
      {!!note && <View key="greska"><Text style={f.bad}>{note === 'greska' ? tr('GPS nije krenuo. Proveri da li je lokacija uključena.') : note === 'gruba' ? tr('Za put treba tačna lokacija. Uključi „Koristi tačnu lokaciju” za Pregled.') : tr('Lokacija nije dozvoljena.')}</Text>{note !== 'greska' && <View style={f.row}><Btn label={tr('Otvori podešavanja')} onPress={() => { void Linking.openSettings(); }} /></View>}</View>}
      {!live && <View key="ranije"><Heading title={tr('Prethodna')} /><Card>{runs.slice(0, 20).map(r => <Pressable key={r.id} onPress={() => setPick(r)} style={x.run} accessibilityRole="button" accessibilityLabel={`${dayMonth(r.d)}, ${r.km} km`}><View style={x.mini}>{r.path ? <Put path={unpack(r.path)} w={56} h={56} thin /> : <Icon name="koraci" color={C.soft} />}</View><View style={{ flex: 1 }}><Text style={s.itemText}>{`${`${r.km}`.replace('.', ',')} km, ${Math.round(r.min)} min`}</Text><Text style={s.sub}>{`${dayMonth(r.d)}, ${sayTempo(tempo(r))}`}</Text></View><Icon name="strelica" size={16} color={C.soft} /></Pressable>)}{!runs.length && <Text style={s.note}>{tr('Kreni, pa će se ovde videti put.')}</Text>}</Card></View>}
      <Text key="nota" style={f.note}>{tr('Put ostaje na telefonu. Ne ide na server, AI ga ne vidi, a crta se bez mape da ne bi išao ni njoj.')}</Text>
    </Page>);
}
const x = sheet(() => ({
  huge: { color: C.text, fontFamily: F.head, fontSize: 72, lineHeight: 80 }, unit: { color: C.soft, fontFamily: F.head, fontSize: 26 }, facts: { flexDirection: 'row', gap: 12, marginTop: 10 }, fact: { color: C.text, fontFamily: F.head, fontSize: 22 }, map: { minHeight: 220, borderRadius: 20, backgroundColor: C.high, marginTop: 14, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }, top: { flexDirection: 'row', alignItems: 'center' },
  part: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 34 }, no: { width: 20, color: C.soft, fontFamily: F.head, fontSize: 15 }, track: { flex: 1, height: 12, borderRadius: 6, backgroundColor: C.high, overflow: 'hidden' }, fill: { height: 12, borderRadius: 6 }, time: { color: C.text, fontFamily: F.strong, fontSize: 15, width: 52, textAlign: 'right' }, run: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 72 }, mini: { width: 56, height: 56, borderRadius: 16, backgroundColor: C.high, alignItems: 'center', justifyContent: 'center' },
}));
