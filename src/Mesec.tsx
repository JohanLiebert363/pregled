// Mali kalendar za izbor bilo kog dana, ne samo narednih osam.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { dayKey, weekdayName } from './brief';
import { Icon } from './icons';
import { WEEK } from './repeat';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { dayMonth, MONTHS } from './dates';
import { tr } from './i18n';

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
export function Mesec({ value, pick, now, past }: { value: string; pick: (key: string) => void; now: Date; /** Bira se dan koji je prošao, na primer dan kupovine. */ past?: boolean }) {
  const today = dayKey(now), start = past ? (value && value < today ? value : today) : value > today ? value : today, off = (k: string) => (past ? k > today : k < today), [at, setAt] = useState({ y: +start.slice(0, 4), m: +start.slice(5, 7) - 1 });
  const first = new Date(at.y, at.m, 1), lead = (first.getDay() + 6) % 7, count = new Date(at.y, at.m + 1, 0).getDate(), here = now.getFullYear() * 12 + now.getMonth(), back = past || at.y * 12 + at.m > here, more = !past || at.y * 12 + at.m < here;
  const move = (by: number) => setAt(({ y, m }) => { const d = new Date(y, m + by, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const cells = [...Array<null>(lead).fill(null), ...Array.from({ length: count }, (_, i) => dayKey(new Date(at.y, at.m, i + 1)))];
  while (cells.length % 7) cells.push(null);
  return (
    <View style={x.box}>
      <View style={x.top}><Pressable style={[x.arrow, !back && { opacity: 0.35 }]} disabled={!back} onPress={() => move(-1)} accessibilityRole="button" accessibilityLabel={tr('Prethodni mesec')}><View style={{ transform: [{ rotate: '180deg' }] }}><Icon name="strelica" size={18} /></View></Pressable>
        <Text style={x.name}>{cap(tr(MONTHS[at.m]))} {at.y}</Text>
        <Pressable style={[x.arrow, !more && { opacity: 0.35 }]} disabled={!more} onPress={() => move(1)} accessibilityRole="button" accessibilityLabel={tr('Sledeći mesec')}><Icon name="strelica" size={18} /></Pressable></View>
      <View style={x.line}>{WEEK.map(d => <Text key={d} style={x.head}>{weekdayName(d)[0]}</Text>)}</View>
      {Array.from({ length: cells.length / 7 }, (_, w) => <View key={w} style={x.line}>{cells.slice(w * 7, w * 7 + 7).map((k, i) => (k ? (
        <Pressable key={k} style={[x.day, k === value && { backgroundColor: C.lime }]} disabled={off(k)} onPress={() => pick(k)} accessibilityRole="button" accessibilityState={{ selected: k === value, disabled: off(k) }} accessibilityLabel={dayMonth(k)}>
          <Text style={[x.num, off(k) && { color: C.soft, opacity: 0.5 }, k === today && { color: C.accent }, k === value && { color: C.ink }]}>{+k.slice(8)}</Text></Pressable>) : <View key={i} style={x.day} />))}</View>)}
    </View>);
}
const x = sheet(() => ({
  box: { backgroundColor: C.high, borderRadius: 24, padding: 12, marginTop: 10 }, top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  name: { color: C.text, fontFamily: F.strong, fontSize: 16 }, line: { flexDirection: 'row' }, head: { flex: 1, textAlign: 'center', color: C.soft, fontFamily: F.body, fontSize: 13, paddingVertical: 4 },
  day: { flex: 1, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' }, num: { color: C.text, fontFamily: F.strong, fontSize: 15 },
}));
