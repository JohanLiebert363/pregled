// Statistika jedne navike: najduži niz, koliko se drži i poslednjih 26 nedelja.
import { useRef } from 'react';
import { Text, View } from 'react-native';
import { weekdayName } from './brief';
import { MONTHS } from './dates';
import { Count } from './motion';
import { type Habit, progress } from './navike';
import { f, Page } from './Page';
import { statsOf, WEEKS } from './statistika';
import { C, F, sheet } from './theme';
import { Card, s } from './ui';
import { tr } from './i18n';

export function NavikaSheet({ value, close, now }: { value: Habit | null; close: () => void; now: Date }) {
  const last = useRef(value); if (value) last.current = value; // ostaje nacrtana dok se prozor zatvara
  const h = last.current; if (!h) return null;
  const q = statsOf(h, now), facts = [[`${q.total}`, tr('ukupno puta')], q.rate !== null && [`${q.rate}%`, tr('od cilja, za 30 dana')], q.top !== null && [weekdayName(q.top), tr('najčešći dan')]].filter(v => !!v) as [string, string][];
  // Mesec se piše iznad nedelje u kojoj je njegov prvi dan.
  const month = (w: (typeof q.weeks)[number]) => { const first = w.find(d => d?.key.endsWith('-01')); return first ? tr(MONTHS[+first.key.slice(5, 7) - 1]).slice(0, 3) : ''; };
  return (
    <Page open={!!value} close={close} title={h.title}>
      <Card><Count style={x.big} n={q.best} /><Text style={s.title}>{tr('najviše dana zaredom')}</Text><Text style={s.sub}>{progress(h, now)}</Text></Card>
      <View style={x.facts}>{facts.map(([v, l]) => <View key={l} style={x.fact}><Text style={x.value} numberOfLines={1} adjustsFontSizeToFit>{v}</Text><Text style={s.sub}>{l}</Text></View>)}</View>
      <Text style={f.h}>{tr('Poslednjih 26 nedelja')}</Text>
      <Card><View style={x.months}>{q.weeks.map((w, i) => { const m = month(w); return !!m && <Text key={i} style={[x.month, { left: `${(i / WEEKS) * 100}%` }]}>{m}</Text>; })}</View>
        <View style={x.grid} accessible accessibilityLabel={tr`Kvačica za 26 nedelja: ${q.weeks.flat().filter(d => d?.on).length}`}>{q.weeks.map((w, i) => <View key={i} style={x.week}>{w.map((d, n) => <View key={n} style={[x.cell, !d && { backgroundColor: 'transparent' }, d?.on && { backgroundColor: C.accent }]} />)}</View>)}</View></Card>
      <Text style={f.note}>{tr('Svaka kolona je jedna nedelja, od ponedeljka gore do nedelje dole.')}</Text>
    </Page>);
}
const x = sheet(() => ({
  big: { color: C.text, fontFamily: F.head, fontSize: 64, lineHeight: 70 }, facts: { flexDirection: 'row', gap: 10, marginTop: 12 }, fact: { flex: 1, backgroundColor: C.raised, borderRadius: 26, padding: 16 }, value: { color: C.text, fontFamily: F.head, fontSize: 24 },
  grid: { flexDirection: 'row', gap: 3, paddingBottom: 6 }, week: { flex: 1, gap: 3 }, cell: { width: '100%', aspectRatio: 1, borderRadius: 3, backgroundColor: C.line }, months: { height: 18, marginTop: 6 }, month: { position: 'absolute', color: C.soft, fontFamily: F.body, fontSize: 12 },
}));
