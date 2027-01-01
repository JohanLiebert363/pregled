// Ciklus: krug sa danom ciklusa, kalendar i kako se osećaš. Ništa ne napušta telefon.
import { useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { dayKey, weekdayName } from './brief';
import { type Cycle, FELT, look, markOf, NO_CYCLE, often, PHASE, starts, type Symptom, toggleDay, toggleFelt } from './ciklus';
import { dayMonth, MONTHS } from './dates';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { WEEK } from './repeat';
import { C, F, sheet } from './theme';
import { Card, Chip, Heading, Lime, s } from './ui';

const KRV = '#FF6B7D', PLOD = '#5FCFA2', SIZE = 210, R = 88;
const at = (p: number) => { const a = p * 2 * Math.PI - Math.PI / 2; return [SIZE / 2 + R * Math.cos(a), SIZE / 2 + R * Math.sin(a)]; };
const arc = (a: number, b: number) => { const [x1, y1] = at(a), [x2, y2] = at(Math.min(b, a + 0.9999)); return `M${x1} ${y1}A${R} ${R} 0 ${b - a > 0.5 ? 1 : 0} 1 ${x2} ${y2}`; };
const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
export function CiklusSheet({ open, close, now, value, set }: { open: boolean; close: () => void; now: Date; value: Cycle; set: (f: (c: Cycle) => Cycle) => void }) {
  const today = dayKey(now), v = look(value, today), [back, setBack] = useState(0), [day, setDay] = useState(today), [sure, setSure] = useState(false), first = new Date(now.getFullYear(), now.getMonth() + back, 1), lead = (first.getDay() + 6) % 7, count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), usual = often(value);
  const cells = [...Array<null>(lead).fill(null), ...Array.from({ length: count }, (_, i) => dayKey(new Date(first.getFullYear(), first.getMonth(), i + 1)))]; while (cells.length % 7) cells.push(null);
  const eggAt = v ? v.length - 14 : 0, on = value.days.includes(today), pick = day > today ? today : day, felt = value.felt[pick] ?? [];
  return (
    <Page open={open} close={close} title={tr('Ciklus')}>
      <Card key="krug">{v ? <View style={{ alignItems: 'center' }}><View style={{ width: SIZE, height: SIZE }} accessible accessibilityLabel={`${tr`${v.day}. dan ciklusa`}, ${tr(PHASE[v.phase])}`}><Svg width={SIZE} height={SIZE}><Circle cx={SIZE / 2} cy={SIZE / 2} r={R} stroke={C.high} strokeWidth={18} fill="none" /><Path d={arc(0, v.bleed / v.length)} stroke={KRV} strokeWidth={18} strokeLinecap="round" fill="none" /><Path d={arc((eggAt - 5) / v.length, (eggAt + 2) / v.length)} stroke={PLOD} strokeWidth={18} strokeLinecap="round" fill="none" />{(() => { const [cx, cy] = at(Math.min(1, (v.day - 0.5) / v.length)); return <Circle cx={cx} cy={cy} r={13} fill={C.text} stroke={C.raised} strokeWidth={4} />; })()}</Svg>
          <View style={x.mid} pointerEvents="none"><Text style={x.num}>{v.day}</Text><Text style={s.sub}>{tr('dan ciklusa')}</Text></View></View>
          <Text style={x.phase}>{tr(PHASE[v.phase])}</Text><Text style={[s.text, { textAlign: 'center' }]}>{v.left > 0 ? tr`Naredna za ${plural(v.left, 'dan', 'dana', 'dana')}, oko ${dayMonth(v.next)}` : v.left === 0 ? tr('Naredna se očekuje danas.') : tr`Kasni ${plural(-v.left, 'dan', 'dana', 'dana')}.`}</Text></View>
        : <><Text style={s.title}>{tr('Kad je počela poslednja?')}</Text><Text style={s.text}>{tr('Obeleži dane u kalendaru, pa ćeš videti kad se očekuje naredna.')}</Text></>}
        <View style={{ marginTop: 16 }}><Lime wide label={on ? tr('Skini današnji dan') : v && v.day <= v.bleed + 2 ? tr('Traje i danas') : tr('Počela je danas')} onPress={() => set(c => toggleDay(c, today))} /></View></Card>
      <Card key="kalendar"><View style={x.top}><Pressable style={x.arrow} onPress={() => setBack(b => Math.max(-24, b - 1))} accessibilityRole="button" accessibilityLabel={tr('Prethodni mesec')}><View style={{ transform: [{ rotate: '180deg' }] }}><Icon name="strelica" size={18} /></View></Pressable><Text style={s.title}>{cap(tr(MONTHS[first.getMonth()]))} {first.getFullYear()}</Text><Pressable style={x.arrow} onPress={() => setBack(b => Math.min(3, b + 1))} accessibilityRole="button" accessibilityLabel={tr('Sledeći mesec')}><Icon name="strelica" size={18} /></Pressable></View>
        <View style={x.week}>{WEEK.map(d => <Text key={d} style={x.wd}>{weekdayName(d)[0]}</Text>)}</View>
        {Array.from({ length: cells.length / 7 }, (_, w) => <View key={w} style={x.week}>{cells.slice(w * 7, w * 7 + 7).map((k, i) => { if (!k) return <View key={i} style={x.day} />; const m = markOf(value, v, k, today); return <Pressable key={k} disabled={k > today} onPress={() => { setDay(k); set(c => toggleDay(c, k)); }} style={x.day} accessibilityRole="button" accessibilityState={{ selected: m === 'krv', disabled: k > today }} accessibilityLabel={`${dayMonth(k)}${m ? `, ${tr(m === 'plodno' ? 'Plodni dani' : m === 'krv' ? 'Upisano' : 'Očekivano')}` : ''}`}><View style={[x.dot, m === 'krv' && { backgroundColor: KRV }, m === 'ocekivano' && { borderWidth: 2, borderStyle: 'dashed', borderColor: KRV }, m === 'plodno' && { borderWidth: 2, borderColor: PLOD }, k === today && !m && { backgroundColor: C.high }]}><Text style={[x.dayText, m === 'krv' && { color: '#1A0B0D' }, k === today && m !== 'krv' && { color: C.accent }]}>{+k.slice(8)}</Text></View></Pressable>; })}</View>)}
        <View style={x.legend}>{([[KRV, 'Upisano', true], [KRV, 'Očekivano', false], [PLOD, 'Plodni dani', false]] as const).map(([c, l, full]) => <View key={l} style={x.key}><View style={[x.keyDot, full ? { backgroundColor: c } : { borderWidth: 2, borderColor: c }]} /><Text style={s.sub}>{tr(l)}</Text></View>)}</View></Card>
      <View key="oseti"><Heading title={pick === today ? tr('Kako je danas') : tr`Kako je bilo, ${dayMonth(pick)}`} /><View style={x.wrap}>{(Object.keys(FELT) as Symptom[]).map(k => <Chip key={k} label={tr(FELT[k])} on={felt.includes(k)} onPress={() => set(c => toggleFelt(c, pick, k))} />)}</View>{usual.length > 0 && <Text style={f.note}>{tr`Najčešće: ${usual.map(k => tr(FELT[k]).toLowerCase()).join(', ')}.`}</Text>}</View>
      {v && <View key="brojke" style={x.facts}>{[[plural(v.length, 'dan', 'dana', 'dana'), tr('ciklus')], [plural(v.bleed, 'dan', 'dana', 'dana'), tr('krvarenje')], [`${starts(value).length}`, tr('upisano')]].map(([a, b]) => <View key={b} style={x.fact}><Text style={x.factV} numberOfLines={1} adjustsFontSizeToFit>{a}</Text><Text style={s.sub}>{b}</Text></View>)}</View>}
      <Text key="nota" style={f.note}>{v?.guess ? tr('Dok ne upišeš dva ciklusa, računa se sa 28 dana.') + ' ' : v ? `${tr`Može da odstupi oko ${plural(v.off, 'dan', 'dana', 'dana')}.`} ` : ''}{tr('Ovo je procena po prethodnim ciklusima. Nije zaštita od trudnoće ni medicinski savet. Ako kasni, jako boli ili se naglo promeni, javi se lekaru.')}</Text>
      <Text key="privatno" style={f.note}>{tr('Ciklus ostaje samo na ovom telefonu. Ne ide na server, ne usklađuje se i AI ga ne vidi. Ulazi u rezervnu kopiju koju sam napraviš.')}</Text>
      {value.days.length > 0 && <View key="brisi" style={f.row}><Btn red label={sure ? tr('Dodirni još jednom da obrišeš sve') : tr('Obriši sve o ciklusu')} onPress={() => { if (!sure) return setSure(true); set(() => NO_CYCLE); setSure(false); }} /></View>}
    </Page>);
}
const x = sheet(() => ({
  mid: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }, num: { color: C.text, fontFamily: F.head, fontSize: 60, lineHeight: 66 }, phase: { color: C.text, fontFamily: F.head, fontSize: 22, marginTop: 10 }, top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  week: { flexDirection: 'row' }, wd: { flex: 1, textAlign: 'center', color: C.soft, fontFamily: F.body, fontSize: 13, paddingVertical: 4 }, day: { flex: 1, height: 46, alignItems: 'center', justifyContent: 'center' }, dot: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' }, dayText: { color: C.text, fontFamily: F.strong, fontSize: 15 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 10 }, key: { flexDirection: 'row', alignItems: 'center', gap: 6 }, keyDot: { width: 12, height: 12, borderRadius: 6 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }, facts: { flexDirection: 'row', gap: 10, marginTop: 20 }, fact: { flex: 1, backgroundColor: C.raised, borderRadius: 24, paddingVertical: 16, paddingHorizontal: 14 }, factV: { color: C.text, fontFamily: F.head, fontSize: 19 },
}));
