// Horoskop za zabavu i mesečeve mene.
import { useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { dayKey } from './brief';
import { dayMonth } from './dates';
import { moon, nameOfSign, NO_SIGN, rangeOf, reading, type Sign, SIGNS } from './horoskop';
import { tr } from './i18n';
import { f, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { Card, Chip, Heading, s } from './ui';

/** Crteži znakova, u okviru 24 puta 24. */
const DRAW: Record<Sign, string> = {
  ovan: 'M12 20V9M12 9C12 5 9.500 4 7.500 4S4 5.500 4 7.500 5.500 10.500 7 10.500M12 9c0-4 2.500-5 4.500-5S20 5.500 20 7.500 18.500 10.500 17 10.500', bik: 'M5 4c1 3.500 3.500 5 7 5s6-1.500 7-5M12 9a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11z', blizanci: 'M5 4c4.500 2 9.500 2 14 0M5 20c4.500-2 9.500-2 14 0M9 5.500v13M15 5.500v13', rak: 'M20 8C16 4.500 8 4.500 4 8M4 16c4 3.500 12 3.500 16 0M7 7a2.700 2.700 0 1 0 0 5.400A2.700 2.700 0 0 0 7 7zM17 11.600a2.700 2.700 0 1 0 0 5.400 2.700 2.700 0 0 0 0-5.400z',
  lav: 'M8 11a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM10 12C7.500 8 9 4 12.500 4S18 7.500 16 11.500s-2.500 8 .5 8c1.500 0 2.500-1 2.500-2.500', devica: 'M4 5c1.500 0 2 1 2 2v11M6 8c0-4 4-4 4 0v10M10 8c0-4 4-4 4 0v9c0 2 1.500 3.500 4 4M14 10c3-3 6-1 5 2.500S15 19 12 20', vaga: 'M4 20h16M4 16h5.500C6 13.500 7 7 12 7s6 6.500 2.500 9H20', skorpija: 'M3.500 5c1.500 0 2 1 2 2v11M5.500 8c0-4 4-4 4 0v10M9.500 8c0-4 4-4 4 0v9c0 2.500 3 3 6.500 2M18 16.500l2.500 2.300-1.800 2.700',
  strelac: 'M5 19 19 5M11 5h8v8M7 11l6 6', jarac: 'M4 5c2 0 3 1.500 3 4v8M7 9c0-5 6-5 6 0v7c0 2.500-1.500 4.500-4 4.500M13 15a3.300 3.300 0 1 1 3.300 3.300C14.500 18.300 13 17 13 15z', vodolija: 'M3.500 10l3.500-3 3 3 3.500-3 3 3L20.500 7M3.500 17l3.500-3 3 3 3.500-3 3 3 4-3', ribe: 'M6 4c4 5 4 11 0 16M18 4c-4 5-4 11 0 16M5 12h14' };
const Znak = ({ sign, size, color }: { sign: Sign; size: number; color: string }) => <Svg width={size} height={size} viewBox="0 0 24 24"><Path d={DRAW[sign]} stroke={color} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>;
const Stars = ({ n, label }: { n: number; label: string }) => <View style={{ flexDirection: 'row', gap: 4 }} accessible accessibilityLabel={`${label}: ${n} / 5`}>{[1, 2, 3, 4, 5].map(i => <View key={i} style={[x.star, { backgroundColor: i <= n ? C.accent : C.high }]} />)}</View>;
/** Osvetljeni deo meseca. Dok raste, svetla je desna strana. */
function Mesec({ part, size }: { part: number; size: number }) { const r = size / 2 - 1, c = size / 2, up = part < 0.5, b = Math.cos(part * 2 * Math.PI) * r, side = up ? 1 : 0, bulge = up ? (b > 0 ? 0 : 1) : b > 0 ? 1 : 0; return <Svg width={size} height={size}><Circle cx={c} cy={c} r={r} fill="#3A4050" /><Path d={`M${c} ${c - r}A${r} ${r} 0 0 ${side} ${c} ${c + r}A${Math.max(0.01, Math.abs(b))} ${r} 0 0 ${bulge} ${c} ${c - r}Z`} fill="#F3E9C6" /></Svg>; }

export function HoroskopSheet({ open, close, now, value, set }: { open: boolean; close: () => void; now: Date; value: typeof NO_SIGN; set: (v: typeof NO_SIGN) => void }) {
  const [day, setDay] = useState(0), sign = value.sign, m = moon(now), at = new Date(now); at.setDate(at.getDate() + day); const r = sign ? reading(sign, dayKey(at)) : null, when = (d: string) => dayMonth(`2025-${d}`);
  return (
    <Page open={open} close={close} title={tr('Horoskop')}>
      {sign && r ? <View key="znak">
        <View style={x.wrap} accessibilityRole="tablist"><Chip label={tr('Danas')} on={day === 0} onPress={() => setDay(0)} /><Chip label={tr('Sutra')} on={day === 1} onPress={() => setDay(1)} /></View>
        <Card again={day}><View style={x.head}><View style={x.seal}><Znak sign={sign} size={34} color={C.ink} /></View><View style={{ flex: 1 }}><Text style={x.name}>{tr(nameOfSign(sign))}</Text><Text style={s.sub}>{rangeOf(sign).map(when).join(' – ')}</Text></View></View><Text style={x.say}>{tr(r.day)}</Text></Card>
        <Card again={day}>{([['Ljubav', r.love], ['Posao#život', r.work], ['Telo', r.body]] as const).map(([l, v]) => <View key={l} style={x.part}><View style={x.line}><Text style={s.title}>{tr(l)}</Text><Stars n={v.stars} label={tr(l)} /></View><Text style={s.text}>{tr(v.text)}</Text></View>)}<Text style={s.sub}>{tr`Srećan broj: ${r.number}`}</Text></Card>
      </View> : <Text key="uvod" style={f.text}>{tr('Izaberi svoj znak.')}</Text>}
      <View key="mene"><Heading title={tr('Mesec#nebo')} /><Card><View style={x.head}><Mesec part={m.part} size={72} /><View style={{ flex: 1 }}><Text style={x.name}>{tr(m.name)}</Text><Text style={s.text}>{tr`Osvetljeno ${Math.round(m.light * 100)}%`}</Text></View></View><Text style={s.text}>{tr`Pun mesec: oko ${dayMonth(m.full)}`}</Text><Text style={s.text}>{tr`Mlad mesec: oko ${dayMonth(m.fresh)}`}</Text></Card></View>
      <View key="znakovi"><Heading title={tr(sign ? 'Drugi znak' : 'Znakovi')} /><View style={x.grid}>{SIGNS.map(([k, n]) => <Pressable key={k} onPress={() => set({ sign: k })} style={[x.cell, k === sign && { backgroundColor: C.lime }]} accessibilityRole="button" accessibilityState={{ selected: k === sign }} accessibilityLabel={`${tr(n)}, ${rangeOf(k).map(when).join(' – ')}`}><Znak sign={k} size={26} color={k === sign ? C.ink : C.accent} /><Text style={[x.cellText, k === sign && { color: C.ink }]} numberOfLines={1}>{tr(n)}</Text></Pressable>)}</View></View>
      <Text style={f.note}>{tr('Horoskop je za zabavu: tekst se bira po znaku i danu, na telefonu, bez AI-ja. Mesečeve mene se zaista računaju.')}</Text>
    </Page>);
}
const x = sheet(() => ({
  wrap: { flexDirection: 'row', gap: 8 }, head: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 8 }, seal: { width: 64, height: 64, borderRadius: 32, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center' }, name: { color: C.text, fontFamily: F.head, fontSize: 24 }, say: { color: C.text, fontFamily: F.strong, fontSize: 20, lineHeight: 28, marginTop: 6 },
  part: { marginBottom: 14 }, line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }, star: { width: 14, height: 14, borderRadius: 7 }, grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 }, cell: { flexGrow: 1, flexBasis: '30%', minHeight: 82, borderRadius: 22, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center', gap: 6 }, cellText: { color: C.text, fontFamily: F.strong, fontSize: 14 },
}));
