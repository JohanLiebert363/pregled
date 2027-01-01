// Odluka: točak, novčić i kocka.
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { tap } from './etcode/components/haptics';
import { tr } from './i18n';
import { Icon } from './icons';
import { moves } from './motion';
import { HUES, parseWheel, slice, spinTo, type Wheel, type Wheels } from './odluka';
import { f, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { toastUndo } from './toast';
import { AddBar, Card, Chip, Heading, Lime, s } from './ui';

const SIZE = 250;
export function OdlukaSheet({ open, close, value, set, add }: { open: boolean; close: () => void; value: Wheels; set: (f: (v: Wheels) => Wheels) => void; /** Izabrano ide u obaveze za danas. */ add: (title: string) => void }) {
  const [id, setId] = useState<string | null>(null), [won, setWon] = useState<number | null>(null), [busy, setBusy] = useState(false), [quick, setQuick] = useState(''), turn = useRef(new Animated.Value(0)).current, deg = useRef(0), one: Wheel | undefined = value.list.find(w => w.id === id) ?? value.list.at(-1), n = one?.of.length ?? 0;
  useEffect(() => { setWon(null); }, [one?.id]); useEffect(() => { if (!open) { setQuick(''); setWon(null); } }, [open]);
  const pick = () => Math.floor(Math.random() * n), spin = () => { if (!one || busy) return; const i = pick(), to = spinTo(deg.current, i, n, Math.random()); deg.current = to; setWon(null); void tap(); if (!moves()) { turn.setValue(to); setWon(i); return; } setBusy(true); Animated.timing(turn, { toValue: to, duration: 3200, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(() => { setBusy(false); setWon(i); void tap(); }); };
  const remove = (w: Wheel) => { const was = value; set(v => ({ list: v.list.filter(q => q.id !== w.id) })); setId(null); toastUndo(tr`Obrisano: ${w.name}`, () => set(() => was)); };
  return (
    <Page open={open} close={close} title={tr('Odluka')}>
      <AddBar key="dodaj" label={tr('Nov izbor')} hint={tr('Dodaj: pica, riba ili salata')} tip={tr('Upiši bar dve mogućnosti, sa zarezom između.')} onAdd={q => { const w = parseWheel(q); if (!w) return false; const k = `${Date.now()}`; set(v => ({ list: [...v.list, { ...w, id: k }].slice(-40) })); setId(k); return true; }} />
      {one ? <Card key="tocak"><View style={x.box}><View style={x.pin} /><Animated.View style={{ transform: [{ rotate: turn.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] }) }] }}><Svg width={SIZE} height={SIZE}>{one.of.map((_, i) => <Path key={i} d={slice(i, n, SIZE / 2)} fill={HUES[i]} stroke={C.raised} strokeWidth={2} />)}</Svg></Animated.View><View style={x.hub} /></View>
        <Text style={x.won} accessibilityLiveRegion="polite">{won === null ? (busy ? tr('Bira se') : one.name) : one.of[won]}</Text>
        <View style={{ marginTop: 16 }}><Lime wide label={won === null ? tr('Okreni') : tr('Okreni opet')} onPress={spin} /></View>
        {won !== null && <View style={{ alignItems: 'center' }}><Pressable onPress={() => add(one.of[won])} style={[f.link, { alignSelf: 'center' }]} accessibilityRole="button"><Text style={f.btnText}>{tr('Dodaj u obaveze')}</Text></Pressable></View>}
        <View style={x.names}>{one.of.map((o, i) => <View key={o} style={x.name}><View style={[x.dot, { backgroundColor: HUES[i] }]} /><Text style={[s.sub, i === won && { color: C.text, fontFamily: F.strong }]}>{o}</Text></View>)}</View></Card>
      : <Card key="prazno"><Text style={s.text}>{tr('Ne znaš šta ćeš? Upiši mogućnosti i pusti točak da izabere. Kad stane, odmah znaš i da li ti je žao.')}</Text></Card>}
      {value.list.length > 1 && <View key="izbor"><Heading title={tr('Tvoji izbori')} /><Card>{[...value.list].reverse().map(w => <View key={w.id} style={x.row}><Pressable onPress={() => setId(w.id)} style={{ flex: 1, minHeight: 56, justifyContent: 'center' }} accessibilityRole="button" accessibilityState={{ selected: w.id === one?.id }}><Text style={[s.itemText, w.id === one?.id && { color: C.accent }]}>{w.name}</Text></Pressable><Pressable onPress={() => remove(w)} style={s.hit} accessibilityRole="button" accessibilityLabel={`${tr('Obriši')}: ${w.name}`}><Icon name="zatvori" size={16} color={C.soft} /></Pressable></View>)}</Card></View>}
      <View key="brzo"><Heading title={tr('Na brzinu')} /><Card><Text style={[x.won, { marginTop: 0 }]} accessibilityLiveRegion="polite">{quick || tr('Dodirni pa vidi')}</Text><View style={[x.wrap, { marginTop: 14 }]}><Chip raised label={tr('Novčić')} on={false} onPress={() => { void tap(); setQuick(Math.random() < 0.5 ? tr('Pismo#novcic') : tr('Glava#novcic')); }} /><Chip raised label={tr('Kocka')} on={false} onPress={() => { void tap(); setQuick(`${1 + Math.floor(Math.random() * 6)}`); }} /><Chip raised label={tr('Da ili ne')} on={false} onPress={() => { void tap(); setQuick(Math.random() < 0.5 ? tr('Da') : tr('Ne')); }} /></View></Card></View>
    </Page>);
}
const x = sheet(() => ({ box: { alignItems: 'center', justifyContent: 'center', paddingTop: 18 }, pin: { position: 'absolute', top: 2, zIndex: 2, width: 0, height: 0, borderLeftWidth: 13, borderRightWidth: 13, borderTopWidth: 26, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: C.text }, hub: { position: 'absolute', top: 18 + SIZE / 2 - 24, width: 48, height: 48, borderRadius: 24, backgroundColor: C.raised }, won: { color: C.text, fontFamily: F.head, fontSize: 28, lineHeight: 36, textAlign: 'center', marginTop: 18 }, names: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 14, justifyContent: 'center' }, name: { flexDirection: 'row', alignItems: 'center', gap: 6 }, dot: { width: 12, height: 12, borderRadius: 6 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }, row: { flexDirection: 'row', alignItems: 'center', gap: 12 } }));
