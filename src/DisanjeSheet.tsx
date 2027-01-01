// Disanje: krug koji raste na udah i skuplja se na izdah.
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import { dayKey, shortDay, addDays } from './brief';
import { at, type Breaths, keep, lengthOf, MINUTES, type Pace, PACE_NAMES, PACES, STEPS } from './disanje';
import { mmss } from './fokus';
import { low, plural, tr } from './i18n';
import { Icon } from './icons';
import { Fill, moves } from './motion';
import { f, Page } from './Page';
import { tap } from './etcode/components/haptics';
import { C, F, sheet } from './theme';
import { toast } from './toast';
import { Card, Chip, Lime, s } from './ui';

const SIZE = 240, SMALL = 0.45;
export function DisanjeSheet({ open, close, now, value, set }: { open: boolean; close: () => void; now: Date; value: Breaths; set: (f: (v: Breaths) => Breaths) => void }) {
  const [from, setFrom] = useState(0), [gone, setGone] = useState(0), size = useRef(new Animated.Value(SMALL)).current, all = lengthOf(value.pace, value.min), q = at(value.pace, gone), week = Array.from({ length: 7 }, (_, i) => dayKey(addDays(now, i - 6))), most = Math.max(60, ...week.map(k => value.days[k] ?? 0)), today = value.days[dayKey(now)] ?? 0;
  const stop = (ms: number) => { setFrom(0); setGone(0); set(v => keep(v, ms, new Date())); };
  useEffect(() => { if (!open && from) stop(Date.now() - from); }, [open]);
  useEffect(() => { if (!from) return; const t = setInterval(() => { const ms = Date.now() - from; if (ms >= all) { stop(all); toast(tr('Gotovo. Kako si sada?')); } else setGone(ms); }, 200); return () => clearInterval(t); }, [from, all]);
  // Krug se pokreće jednom po koraku, pa teče glatko i kad je telefon zauzet.
  useEffect(() => { if (!from) { Animated.timing(size, { toValue: SMALL, duration: 400, useNativeDriver: true }).start(); return; } void tap(); if (!moves()) return; const a = Animated.timing(size, { toValue: q.big ? 1 : SMALL, duration: PACES[value.pace][q.step] * 1000, easing: Easing.inOut(Easing.quad), useNativeDriver: true }); a.start(); return () => a.stop(); }, [from, q.step]);
  return (
    <Page open={open} close={close} title={tr('Disanje')}>
      <Card key="krug"><View style={x.box}><View style={x.ring} /><Animated.View style={[x.disc, { transform: [{ scale: size }] }]} /><View style={x.middle}>{from ? <><Text style={x.step}>{tr(STEPS[q.step])}</Text><Text style={x.num}>{q.left}</Text></> : <Icon name="vetar" size={44} color="#FFFFFF" />}</View></View>
        <Text style={[s.text, { textAlign: 'center' }]}>{from ? tr`Još ${mmss(Math.ceil((all - gone) / 1000))}` : `${tr(PACE_NAMES[value.pace][0])}: ${low(tr(PACE_NAMES[value.pace][1]))}`}</Text>
        <View style={{ marginTop: 16 }}><Lime wide label={from ? tr('Prekini') : tr('Kreni')} onPress={() => (from ? stop(Date.now() - from) : setFrom(Date.now()))} /></View></Card>
      {!from && <View key="izbor"><Text style={f.label}>{tr('Kako')}</Text><View style={x.wrap}>{(Object.keys(PACES) as Pace[]).map(p => <Chip key={p} label={tr(PACE_NAMES[p][0])} on={p === value.pace} onPress={() => set(v => ({ ...v, pace: p }))} />)}</View><Text style={f.label}>{tr('Koliko dugo')}</Text><View style={x.wrap}>{MINUTES.map(m => <Chip key={m} label={`${m} min`} on={m === value.min} onPress={() => set(v => ({ ...v, min: m }))} />)}</View></View>}
      {!from && week.some(k => value.days[k]) && <Card key="nedelja"><Text style={s.title}>{today ? tr`Danas ${plural(Math.max(1, Math.round(today / 60)), 'minut', 'minuta', 'minuta')}` : tr('Poslednjih 7 dana')}</Text><View style={x.chart}>{week.map(k => <View key={k} style={x.col}><Fill style={x.bar} part={(value.days[k] ?? 0) / most} tall={60} /><Text style={s.sub}>{shortDay(k)}</Text></View>)}</View></Card>}
      <Text key="nota" style={f.note}>{tr('Ako ti se zavrti u glavi, stani i diši normalno. Ovo je opuštanje, a ne lečenje.')}</Text>
    </Page>);
}
const x = sheet(() => ({ box: { height: SIZE + 20, alignItems: 'center', justifyContent: 'center' }, ring: { position: 'absolute', width: SIZE, height: SIZE, borderRadius: SIZE / 2, borderWidth: 2, borderColor: C.line }, disc: { position: 'absolute', width: SIZE, height: SIZE, borderRadius: SIZE / 2, backgroundColor: '#8F7BFF' }, middle: { alignItems: 'center' }, step: { color: '#FFFFFF', fontFamily: F.head, fontSize: 20, textShadowColor: 'rgba(0,0,0,0.35)', textShadowRadius: 6 }, num: { color: '#FFFFFF', fontFamily: F.head, fontSize: 44, lineHeight: 52 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, chart: { flexDirection: 'row', alignItems: 'flex-end', minHeight: 90, marginTop: 14 }, col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 6 }, bar: { width: 18, borderRadius: 6, backgroundColor: C.accent } }));
