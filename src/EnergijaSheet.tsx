// Energija: baterija koju sam podesiš, dan skrojen prema njoj, tri mirna minuta i kad je vreme za krevet.
import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import { addDays, type CalEvent, dayKey, dayName, hhmm, shortDay, type Task } from './brief';
import { type Energy, energyOn, LEVEL, levelOf, lighten, type Lighter, night, setEnergy, shiftDays } from './energija';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Klizac } from './Klizac';
import { Fill, moves } from './motion';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { Card, Check, Heading, Lime, s } from './ui';

const TONE = { malo: '#8E7BFF', pola: '#FF9A62', puno: '#5BD0A0' } as const, REST = 180;
export const sleepFor = (min: number) => `${Math.floor(min / 60)} h ${min % 60} min`;
export const bedClock = (min: number) => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

export function EnergijaSheet({ open, close, now, energy, set, tasks, stored, events, top, save, bed, setBed }: { open: boolean; close: () => void; now: Date; energy: Energy; set: (f: (e: Energy) => Energy) => void; tasks: Task[]; stored: Task[]; events: CalEvent[]; top: string[]; /** Posle pomeranja. */ save: (next: Task[], n: number) => void; bed: number; setBed: (n: number) => void }) {
  const mine = energyOn(energy, now), [n, setN] = useState(mine ?? 70), [off, setOff] = useState<string[]>([]), [rest, setRest] = useState(false);
  useEffect(() => { if (open) { setN(energyOn(energy, new Date()) ?? 70); setOff([]); setRest(false); } }, [open]);
  const level = levelOf(n), plan = useMemo<Lighter>(() => lighten(stored, n, top, now), [stored, n, top, dayKey(now)]), go = plan.move.filter(m => !off.includes(m.task.id)), sleep = night(tasks, events, bed, now), week = Array.from({ length: 7 }, (_, i) => dayKey(addDays(now, i - 6)));
  return (
    <Page open={open} close={close} title={tr('Energija')}>
      <Card><View style={x.head}><Text style={[x.big, { color: C.text }]}>{n}<Text style={x.pct}>%</Text></Text><View style={[x.mark, { backgroundColor: TONE[level] }]}><Icon name="baterija" color="#101102" /></View></View>
        <Klizac tall value={n} to={100} set={setN} done={v => set(e => setEnergy(e, v, new Date()))} label={tr('Koliko energije imaš danas')} text={`${n}%`} color={TONE[level]} />
        <Text style={[s.title, { marginTop: 12 }]}>{tr(LEVEL[level])}</Text><Text style={s.text}>{tr('Prevuci bateriju. Možeš i da upišeš „umoran sam” kao obavezu.')}</Text></Card>
      {plan.move.length > 0 && <View key="plan"><Heading title={tr('Lakši plan za danas')} /><Card>
        <Text key="ostaje" style={s.text}>{plan.keep.length ? tr`Ostaje: ${plan.keep.map(t => t.title).join(', ')}` : tr('Za danas ne ostaje ništa.')}</Text>
        {plan.move.map(m => { const on = !off.includes(m.task.id); return <Pressable key={m.task.id} onPress={() => setOff(l => (on ? [...l, m.task.id] : l.filter(q => q !== m.task.id)))} style={x.row} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={m.task.title}><View style={{ flex: 1 }}><Text style={s.itemText} numberOfLines={2}>{m.task.title}</Text><Text style={s.sub}>{on ? dayName(m.to) : tr('Ostaje danas')}</Text></View><Check on={on} /></Pressable>; })}
        {go.length > 0 && <View key="dugme" style={{ marginTop: 10 }}><Lime wide label={tr`Prebaci (${go.length})`} onPress={() => { set(e => setEnergy(e, n, new Date())); save(shiftDays(stored, go), go.length); }} /></View>}</Card>
        <Text style={f.note}>{tr('Zakazano, ponavljano i tvoje tri najvažnije stvari se ne diraju.')}</Text></View>}
      <Heading title={tr('Odmor')} />
      <Card>{rest ? <Calm stop={() => setRest(false)} /> : <View style={x.line}><View style={{ flex: 1 }}><Text style={s.title}>{tr('Tri mirna minuta')}</Text><Text style={s.text}>{tr('Prati krug: udahni dok raste, izdahni dok se smanjuje.')}</Text></View><Lime label={tr('Počni')} onPress={() => setRest(true)} /></View>}</Card>
      <Heading title={tr('Večeras')} />
      <Card><View style={x.line}><View style={{ flex: 1 }}><Text style={s.sub}>{tr('Ležeš u')}</Text><Text style={x.num}>{bedClock(bed)}</Text></View><View style={{ flex: 1 }}><Text style={s.sub}>{tr('Spavaš oko')}</Text><Text style={x.num}>{sleepFor(sleep.sleep)}</Text></View></View>
        <Klizac value={bed} from={20 * 60} to={27 * 60} step={15} set={setBed} label={tr('Kad ležeš')} text={bedClock(bed)} />
        <Text style={s.text}>{sleep.first === null ? tr`Sutra nemaš ništa zakazano, pa računam buđenje u ${hhmm(sleep.wake)}.` : tr`Buđenje u ${hhmm(sleep.wake)}, a prva obaveza je u ${hhmm(sleep.first)}.`}</Text></Card>
      {week.some(k => energy.days[k] !== undefined) && <View key="nedelja"><Heading title={tr('Poslednjih 7 dana')} /><Card><View style={x.chart} accessible accessibilityLabel={week.map(k => `${shortDay(k)}: ${energy.days[k] ?? '–'}`).join(', ')}>{week.map(k => { const v = energy.days[k]; return <View key={k} style={x.col}><Text style={x.n}>{v ?? ''}</Text><Fill tall={80} part={Math.max(0.03, (v ?? 0) / 100)} style={[x.bar, { backgroundColor: v === undefined ? C.line : TONE[levelOf(v)] }]} /><Text style={s.sub}>{shortDay(k)}</Text></View>; })}</View></Card></View>}
      <Text style={f.note}>{tr('Ovo ostaje na telefonu i AI ga ne vidi.')}</Text>
    </Page>);
}
/** Krug diše: četiri sekunde udah, šest izdah. */
function Calm({ stop }: { stop: () => void }) {
  const [v] = useState(() => new Animated.Value(0)), [left, setLeft] = useState(REST), [end] = useState(() => Date.now() + REST * 1000), into = (REST - left) % 10;
  useEffect(() => { const t = setInterval(() => setLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000))), 250); return () => clearInterval(t); }, []);
  useEffect(() => { if (!moves()) return v.setValue(0.5); const go = Animated.loop(Animated.sequence([Animated.timing(v, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.quad), useNativeDriver: true }), Animated.timing(v, { toValue: 0, duration: 6000, easing: Easing.inOut(Easing.quad), useNativeDriver: true })])); go.start(); return () => go.stop(); }, []);
  return <View style={x.calm}><View style={x.stage}><Animated.View style={[x.air, { transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }]} /><Text style={x.breath} accessibilityLiveRegion="polite">{!left ? plural(3, 'minut', 'minuta', 'minuta') : into < 4 ? tr('Udahni') : tr('Izdahni')}</Text></View>
    <Text style={s.text}>{left ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : tr('Gotovo. Polako dalje.')}</Text><View style={f.row}><Btn inset label={left ? tr('Prekini') : tr('Zatvori')} onPress={stop} /></View></View>;
}
const x = sheet(() => ({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }, big: { fontFamily: F.head, fontSize: 72, lineHeight: 80 }, pct: { fontFamily: F.head, fontSize: 30, color: C.soft }, mark: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58 }, line: { flexDirection: 'row', alignItems: 'center', gap: 12 }, num: { color: C.text, fontFamily: F.head, fontSize: 28 },
  calm: { alignItems: 'center' }, stage: { width: 210, height: 210, alignItems: 'center', justifyContent: 'center' }, air: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: '#8E7BFF', opacity: 0.45 }, breath: { color: C.text, fontFamily: F.head, fontSize: 24 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 130 }, col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' }, bar: { width: 18, borderTopLeftRadius: 4, borderTopRightRadius: 4 }, n: { color: C.text, fontFamily: F.strong, fontSize: 13, marginBottom: 4 },
}));
