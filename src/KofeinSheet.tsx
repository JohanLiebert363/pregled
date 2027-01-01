// Kofein: šta je popijeno i koliko ga ostaje kad se legne.
import { useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { hhmm } from './brief';
import { bedClock } from './EnergijaSheet';
import { tr } from './i18n';
import { Icon } from './icons';
import { Klizac } from './Klizac';
import { addCup, bedAt, CALM, type Coffee, cupsOn, curve, DRINKS, type DrinkId, dropCup, inBody, lastCup } from './kofein';
import { f, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { Card, Chip, Heading, s } from './ui';

const H = 150, AGO = [0, 30, 60, 120, 240];
export function KofeinSheet({ open, close, now, value, set }: { open: boolean; close: () => void; now: Date; value: Coffee; set: (f: (c: Coffee) => Coffee) => void }) {
  const [ago, setAgo] = useState(0), [w, setW] = useState(0), bed = bedAt(value, now), left = Math.round(inBody(value.list, bed)), line = curve(value, now), top = Math.max(120, ...line.map(p => p.mg)), from = line[0].t, to = line.at(-1)!.t, cups = cupsOn(value, now), last = lastCup(value, now), calm = left <= CALM;
  const X = (t: number) => ((t - from) / (to - from)) * w, Y = (mg: number) => H - 22 - (mg / top) * (H - 40), d = line.map((p, i) => `${i ? 'L' : 'M'}${X(p.t).toFixed(1)} ${Y(p.mg).toFixed(1)}`).join('');
  return (
    <Page open={open} close={close} title={tr('Kofein')}>
      <Card><Text style={x.big}>{left}<Text style={x.unit}> mg</Text></Text><Text style={s.title}>{tr`još je u telu kad legneš u ${bedClock(value.bed)}`}</Text><Text style={[s.text, !calm && { color: C.red }]}>{!value.list.length ? tr('Dodirni piće i vidi kako se troši.') : calm ? tr('Ne bi trebalo da smeta snu.') : tr('Može da odloži san.')}</Text>
        <View style={{ height: H, marginTop: 10 }} onLayout={e => setW(e.nativeEvent.layout.width)} accessible accessibilityLabel={tr`Kofein u telu, kad legneš: ${left} mg`}>{w > 0 && <Svg width={w} height={H}><Path d={`${d}L${X(to).toFixed(1)} ${H - 22}L0 ${H - 22}Z`} fill={C.accent} opacity={0.18} /><Path d={d} stroke={C.accent} strokeWidth={3} fill="none" strokeLinejoin="round" /><Line x1={X(bed)} x2={X(bed)} y1={8} y2={H - 22} stroke={C.soft} strokeWidth={2} strokeDasharray="5 5" />{cups.map(c => <Circle key={c.t} cx={X(c.t)} cy={Y(inBody(value.list, c.t))} r={5} fill={C.text} />)}{now.getTime() > from && now.getTime() < to && <Circle cx={X(now.getTime())} cy={Y(inBody(value.list, now.getTime()))} r={6} fill={C.accent} />}</Svg>}
          <View style={x.hours}>{[0, 0.33, 0.66].map(p => <Text key={p} style={[x.hour, { left: `${p * 100}%` }]}>{hhmm(from + Math.round(((to - from) * p) / 36e5) * 36e5)}</Text>)}{w > 0 && <Text style={[x.hour, { left: Math.min(w - 44, X(bed) - 18), color: C.text }]}>{tr('krevet')}</Text>}</View></View></Card>
      <View style={x.drinks}>{(Object.keys(DRINKS) as DrinkId[]).map(k => <Pressable key={k} onPress={() => { set(c => addCup(c, k, Date.now() - ago * 60e3)); setAgo(0); }} style={x.drink} accessibilityRole="button" accessibilityLabel={`${tr('Dodaj')}: ${tr(DRINKS[k][0])}`}><Icon name={k === 'energetsko' || k === 'kola' ? 'kap' : 'solja'} color={C.accent} /><Text style={x.name} numberOfLines={1}>{tr(DRINKS[k][0])}</Text><Text style={s.sub}>{`+${DRINKS[k][1]} mg`}</Text></Pressable>)}</View>
      <Text style={f.label}>{tr('Kada')}</Text><View style={x.wrap} accessibilityRole="tablist">{AGO.map(m => <Chip key={m} label={m ? (m < 60 ? tr`pre ${m} min` : tr`pre ${m / 60} h`) : tr('Sada')} on={ago === m} onPress={() => setAgo(m)} />)}</View>
      <Heading title={tr('Danas')} />
      <Card>{cups.map(c => <View key={c.t} style={x.row}><Text style={s.time}>{hhmm(c.t)}</Text><Text style={[s.itemText, { flex: 1 }]}>{tr(DRINKS[c.k][0])}</Text><Pressable onPress={() => set(v => dropCup(v, c.t))} style={s.hit} accessibilityRole="button" accessibilityLabel={`${tr('Obriši')}: ${tr(DRINKS[c.k][0])}`}><Icon name="zatvori" size={16} color={C.soft} /></Pressable></View>)}{!cups.length && <Text key="prazno" style={s.note}>{tr('Danas još ništa.')}</Text>}</Card>
      <Text style={f.note}>{last === null ? tr('Za danas je dosta, ako hoćeš da zaspiš na vreme.') : tr`Poslednja kafa koja ne bi trebalo da smeta: do ${hhmm(last)}.`}</Text>
      <Text style={f.label}>{tr('Kad ležeš')}</Text><Klizac value={value.bed} from={20 * 60} to={27 * 60} step={15} set={n => set(c => ({ ...c, bed: n }))} label={tr('Kad ležeš')} text={bedClock(value.bed)} />
      <Text style={f.note}>{tr('Procena: polovina kofeina nestane za oko pet sati, a to se razlikuje od osobe do osobe. Nije medicinski savet. Ostaje na telefonu i AI ga ne vidi.')}</Text>
    </Page>);
}
const x = sheet(() => ({
  big: { color: C.text, fontFamily: F.head, fontSize: 60, lineHeight: 68 }, unit: { color: C.soft, fontFamily: F.head, fontSize: 24 }, hours: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 18 }, hour: { position: 'absolute', color: C.soft, fontFamily: F.body, fontSize: 12 },
  drinks: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 }, drink: { flexGrow: 1, flexBasis: '30%', minHeight: 92, borderRadius: 22, backgroundColor: C.raised, padding: 14, gap: 4 }, name: { color: C.text, fontFamily: F.strong, fontSize: 15 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, row: { flexDirection: 'row', alignItems: 'center', minHeight: 52 },
}));
