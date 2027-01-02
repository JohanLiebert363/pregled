// Telo: jedan broj dnevno, kretanje umesto skokova.
import { useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Polyline } from 'react-native-svg';
import { dayKey } from './brief';
import { dayMonth } from './dates';
import { tr } from './i18n';
import { Icon } from './icons';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { addBody, type Body, n1, ofPart, type Part, partOf, PARTS, plot, readBody, shift, signed, trend } from './telo';
import { C, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Chip, Heading, s } from './ui';

export function TeloSheet({ open, close, now, value, set }: { open: boolean; close: () => void; now: Date; value: Body; set: (f: (v: Body) => Body) => void }) {
  const [k, setK] = useState<Part>('tezina'), [all, setAll] = useState(false), [w, setW] = useState(0), unit = partOf(k)[2], list = [...ofPart(value, k)].reverse(), last = trend(value, k).at(-1), dots = plot(value, k, now), H = 130;
  const moves = ([[7, tr('7 dana')], [30, tr('30 dana')], [90, tr('90 dana')]] as [number, string][]).map(([n, l]) => ({ l, v: shift(value, k, n, now) })).filter(q => q.v !== null);
  const add = (q: string) => { const n = readBody(q, k); if (n === null) { toast(unit === 'kg' ? tr('Upiši broj u kilogramima, na primer 72,4.') : tr('Upiši broj u centimetrima, na primer 84.')); return false; } set(v => addBody(v, k, dayKey(new Date()), n)); return true; };
  return (
    <Page open={open} close={close} title={tr('Težina i obimi')}>
      <View key="vrste" style={x.wrap}>{PARTS.map(([q, l]) => <Chip key={q} label={tr(l)} on={k === q} onPress={() => { setK(q); setAll(false); }} />)}</View>
      <View key="upis" style={{ marginTop: 14 }}><AddBar key={k} label={tr('Danas')} hint={unit === 'kg' ? '72,4 kg' : '84 cm'} onAdd={add} /></View>
      {last ? <Card key="sada"><Text style={s.sub}>{list.length > 2 ? tr('Kretanje') : dayMonth(last.d)}</Text><Text style={f.big}>{n1(list.length > 2 ? last.t : last.v)} <Text style={s.sub}>{unit}</Text></Text>{list.length > 2 && <Text style={s.sub}>{tr`Poslednje merenje: ${n1(last.v)} ${unit}, ${dayMonth(last.d)}`}</Text>}
        {dots.length > 1 && <View style={{ height: H, marginTop: 14 }} onLayout={e => setW(e.nativeEvent.layout.width)} accessible accessibilityLabel={tr`Crtež od ${dots.length} merenja`}>{w > 0 && <Svg width={w} height={H}>{dots.map((q, i) => <Circle key={i} cx={6 + q.x * (w - 12)} cy={6 + q.y * (H - 12)} r={3} fill={C.soft} />)}<Polyline points={dots.map(q => `${6 + q.x * (w - 12)},${6 + q.t * (H - 12)}`).join(' ')} fill="none" stroke={C.accent} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" /></Svg>}</View>}</Card>
        : <Card key="prazno"><Text style={s.text}>{tr('Dnevni broj skače zbog vode i hrane. Posle nekoliko merenja linija pokazuje šta se stvarno menja.')}</Text></Card>}
      {moves.length > 0 && <View key="promena" style={x.pair}>{moves.map(q => <View key={q.l} style={{ flex: 1 }}><Card><Text style={s.sub}>{q.l}</Text><Text style={s.title}>{signed(q.v!)}</Text></Card></View>)}</View>}
      {list.length > 0 && <View key="lista"><Heading title={tr('Sva merenja')} /><Card>{list.slice(0, all ? 400 : 7).map(r => <View key={r.d} style={x.row}><Text style={[s.itemText, { flex: 1 }]}>{`${n1(r.v)} ${unit}`}</Text><Text style={s.sub}>{dayMonth(r.d)}</Text>
        <Pressable hitSlop={10} onPress={() => { set(v => ({ list: v.list.filter(q => q.k !== k || q.d !== r.d) })); toastUndo(tr`Obrisano: ${n1(r.v)} ${unit}`, () => set(v => addBody(v, k, r.d, r.v))); }} accessibilityRole="button" accessibilityLabel={tr`Obriši ${n1(r.v)} ${unit}, ${dayMonth(r.d)}`}><Icon name="zatvori" size={18} color={C.soft} /></Pressable></View>)}</Card>
        {list.length > 7 && !all && <View style={f.row}><Btn label={tr('Prikaži sve')} onPress={() => setAll(true)} /></View>}</View>}
      <Text key="nota" style={f.note}>{tr('Ostaje na telefonu. Ne ide na server ni AI-ju. Može i lb ili in, pretvara se samo.')}</Text>
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, pair: { flexDirection: 'row', gap: 10 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 } }));
