// Urađeno: sve završeno, po danima, sa pretragom.
import { useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { addDays, dayKey, dayName, shortDay } from './brief';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import type { History } from './istorija';
import { doneDays, often } from './mesecni';
import { Fill } from './motion';
import { Btn, f, Field, Page } from './Page';
import { C, F, sheet } from './theme';
import { Card, Heading, s } from './ui';

const STEP = 14;
export function UradjenoSheet({ open, close, now, history }: { open: boolean; close: () => void; now: Date; history: History }) {
  const [q, setQ] = useState(''), [n, setN] = useState(STEP), today = dayKey(now), all = useMemo(() => doneDays(history, q), [history, q]), top = useMemo(() => often(history), [history]), week = Array.from({ length: 7 }, (_, i) => dayKey(addDays(now, i - 6))), count = (k: string) => history[k]?.d?.length ?? 0, most = Math.max(1, ...week.map(count));
  useEffect(() => { if (open) { setQ(''); setN(STEP); } }, [open]); const total = all.reduce((a, d) => a + d.list.length, 0), days = all.slice(0, q ? 60 : n);
  return (
    <Page open={open} close={close} title={tr('Urađeno')}>
      <Field key="trazi" label={tr('Nađi urađeno')} value={q} onChangeText={setQ} autoCorrect={false} returnKeyType="search" maxLength={40} placeholder={tr('Na primer: zubar')} />
      {!q && total > 0 && <Card key="zbir"><Text style={x.big}>{total}</Text><Text style={s.sub}>{tr`Urađeno za ${plural(all.length, 'dan', 'dana', 'dana')}`}</Text><View style={x.chart} accessible accessibilityLabel={week.map(k => `${dayName(k)}: ${count(k)}`).join(', ')}>{week.map(k => <View key={k} style={x.col}><Text style={x.tiny}>{count(k) || ''}</Text><Fill style={x.bar} part={count(k) / most} tall={64} /><Text style={s.sub}>{shortDay(k)}</Text></View>)}</View></Card>}
      {!q && top.length > 0 && <View key="cesto"><Heading title={tr('Najčešće')} /><Card>{top.map(t => <View key={t.t} style={x.row}><Text style={[s.itemText, { flex: 1 }]} numberOfLines={2}>{t.t}</Text><Text style={x.times}>{plural(t.n, 'put', 'puta', 'puta')}</Text></View>)}</Card></View>}
      {days.map(d => <View key={d.key}><Heading title={d.key === today ? tr('Danas') : `${dayName(d.key)}, ${dayMonth(d.key)}`} /><Card>{d.list.map((t, i) => <View key={`${t.id}${i}`} style={x.row}><Text style={x.hour}>{`${t.h}h`}</Text><Text style={[s.itemText, { flex: 1 }]}>{t.t}</Text></View>)}</Card></View>)}
      {!q && all.length > n && <View key="jos" style={f.row}><Btn label={tr('Pokaži ranije')} onPress={() => setN(v => v + STEP)} /></View>}
      {!all.length && <Card key="prazno"><Text style={s.text}>{q ? tr('Ništa nije nađeno. Probaj kraću reč.') : tr('Ovde ostaje sve što završiš, godinu dana unazad.')}</Text></Card>}
      <Text key="nota" style={f.note}>{tr('Ostaje na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ big: { color: C.text, fontFamily: F.head, fontSize: 34, lineHeight: 42 }, chart: { flexDirection: 'row', alignItems: 'flex-end', minHeight: 110, marginTop: 12 }, col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 }, tiny: { color: C.text, fontFamily: F.strong, fontSize: 13 }, bar: { width: 20, borderRadius: 7, backgroundColor: C.accent }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 }, hour: { width: 36, color: C.soft, fontFamily: F.strong, fontSize: 14 }, times: { color: C.accent, fontFamily: F.head, fontSize: 15 } }));
