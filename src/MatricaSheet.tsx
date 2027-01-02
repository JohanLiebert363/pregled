// Matrica: četiri polja po hitnosti i važnosti. Dodir na obavezu bira polje u koje ide.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { dayKey, type Task } from './brief';
import { dayMonth } from './dates';
import { tr } from './i18n';
import { bare, type Box, BOXES, boxes, type Matrix, NO_MATRIX, place } from './liste';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { Check, s } from './ui';

const TONE: Record<Box, string> = { a: '#FF6B7D', b: '#E4F91C', c: '#FFC22E', d: '#8FA0B8' }, MANY = 5;
export function MatricaSheet({ open, close, now, tasks, top, value, set, finish }: { open: boolean; close: () => void; now: Date; tasks: Task[]; /** Tri najvažnije za danas. */ top: string[]; value: Matrix; set: (f: (m: Matrix) => Matrix) => void; finish: (t: Task) => void }) {
  const [pick, setPick] = useState<string | null>(null), [all, setAll] = useState<Box | null>(null), b = boxes(tasks, value, now, top), today = dayKey(now), full = (Object.keys(BOXES) as Box[]).some(k => b[k].length);
  return (
    <Page open={open} close={close} title={tr('Matrica')}>
      <Text style={f.text}>{tr('Dodirni obavezu da je premestiš.')}</Text>
      <View style={x.grid}>{(Object.keys(BOXES) as Box[]).map(k => { const list = all === k ? b[k] : b[k].slice(0, MANY); return <View key={k} style={x.box}><View style={[x.bar, { backgroundColor: TONE[k] }]} /><Text style={x.name}>{tr(BOXES[k][0])}</Text><Text style={s.sub}>{tr(BOXES[k][1])}</Text>
        {list.map(t => <View key={t.id}><View style={x.row}><Pressable onPress={() => setPick(p => (p === t.id ? null : t.id))} style={{ flex: 1 }} accessibilityRole="button" accessibilityState={{ expanded: pick === t.id }} accessibilityLabel={`${bare(t.title)}, ${tr(BOXES[k][0])}`}><Text style={x.task} numberOfLines={pick === t.id ? undefined : 2}>{bare(t.title)}</Text>{t.date !== today && <Text style={[s.sub, t.date < today && { color: TONE.a }]}>{dayMonth(t.date)}</Text>}</Pressable><Pressable onPress={() => finish(t)} style={x.hit} accessibilityRole="checkbox" accessibilityState={{ checked: false }} accessibilityLabel={bare(t.title)}><Check on={false} /></Pressable></View>
          {pick === t.id && <View style={x.move}>{(Object.keys(BOXES) as Box[]).filter(q => q !== k).map(q => <Pressable key={q} onPress={() => { set(m => place(m, t, q, tasks)); setPick(null); }} style={x.to} accessibilityRole="button" accessibilityLabel={tr`Premesti u: ${tr(BOXES[q][0])}`}><View style={[x.dot, { backgroundColor: TONE[q] }]} /><Text style={x.toText} numberOfLines={1}>{tr(BOXES[q][0])}</Text></Pressable>)}</View>}</View>)}
        {!b[k].length && <Text style={[s.sub, { marginTop: 12 }]}>{tr('Prazno')}</Text>}{b[k].length > MANY && all !== k && <Pressable onPress={() => setAll(k)} style={x.more} accessibilityRole="button"><Text style={s.link}>{tr`Još ${b[k].length - MANY}`}</Text></Pressable>}</View>; })}</View>
      <Text key="nota" style={f.note}>{full ? tr('Dok ne premestiš sam, hitno je ono do sutra, a važno su tri najvažnije i obaveze sa više poena.') : tr('Kad upišeš obaveze, ovde se same rasporede.')}</Text>
      {Object.keys(value.put).length > 0 && <View key="vrati" style={f.row}><Btn label={tr('Rasporedi ponovo samo')} onPress={() => set(() => NO_MATRIX)} /></View>}
    </Page>);
}
const x = sheet(() => ({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 }, box: { flexGrow: 1, flexBasis: '46%', minHeight: 190, borderRadius: 24, backgroundColor: C.raised, padding: 14, paddingTop: 20, overflow: 'hidden' }, bar: { position: 'absolute', left: 0, right: 0, top: 0, height: 6 }, name: { color: C.text, fontFamily: F.head, fontSize: 17 }, row: { flexDirection: 'row', alignItems: 'center', minHeight: 52, marginTop: 6 }, task: { color: C.text, fontFamily: F.body, fontSize: 15, lineHeight: 20 }, hit: { width: 44, height: 44, alignItems: 'flex-end', justifyContent: 'center' },
  move: { gap: 6, marginTop: 4, marginBottom: 6 }, to: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 44, borderRadius: 22, backgroundColor: C.high, paddingHorizontal: 12 }, dot: { width: 10, height: 10, borderRadius: 5 }, toText: { flex: 1, color: C.text, fontFamily: F.strong, fontSize: 13 }, more: { minHeight: 44, justifyContent: 'center' },
}));
