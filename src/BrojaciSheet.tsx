// Brojači: strane, proteini, šetnja. Dodir dodaje, a dok se drži ide brže.
import { useEffect, useRef, useState } from 'react';
import { Pressable as Base, Text, View } from 'react-native';
import { dayKey, shortDay } from './brief';
import { bump, type Counter, countOn, FREE_COUNTERS, MOST_COUNTERS, READY, runOf, weekOfCounter } from './brojaci';
import { readNumber } from './ciljevi';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Fill } from './motion';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { Card, Chip, Heading, Lime, s } from './ui';

export type SetCounters = (f: (l: Counter[]) => Counter[]) => void;
/** Drži se i broji, sve brže. */
function Hold({ by, label, go, off }: { by: 1 | -1; label: string; go: () => void; off?: boolean }) {
  const t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined), now = useRef(go); now.current = go; const stop = () => clearTimeout(t.current); useEffect(() => stop, []);
  const loop = (wait: number) => { t.current = setTimeout(() => { now.current(); loop(Math.max(45, wait * 0.85)); }, wait); };
  return <Base disabled={off} onPress={go} onLongPress={() => loop(160)} delayLongPress={350} onPressOut={stop} style={({ pressed }) => [x.btn, by > 0 && { backgroundColor: C.lime }, (pressed || off) && { opacity: off ? 0.35 : 0.7 }]} accessibilityRole="button" accessibilityLabel={label}><Icon name={by > 0 ? 'plus' : 'minus'} color={by > 0 ? C.ink : C.text} /></Base>;
}
function One({ c, set, now, home }: { c: Counter; set: SetCounters; now: Date; home?: boolean }) {
  const key = dayKey(now), n = countOn(c, key), run = runOf(c, now), week = weekOfCounter(c, now), top = Math.max(c.goal, ...week.map(d => d.n)), add = (by: number) => set(l => l.map(q => (q.id === c.id ? bump(q, by, new Date()) : q))), [sure, setSure] = useState(false);
  return <View style={home && { paddingVertical: 8 }}><View style={x.line}><Hold by={-1} label={`${c.title} −${c.step}`} go={() => add(-c.step)} off={!n} /><View style={x.mid} accessible accessibilityLabel={`${c.title}: ${n} ${c.unit}`}><Text style={s.sub}>{c.title}</Text><Text style={x.big}>{`${n}`.replace('.', ',')}<Text style={x.of}>{` / ${c.goal} ${tr(c.unit)}`}</Text></Text></View><Hold by={1} label={`${c.title} +${c.step}`} go={() => add(c.step)} /></View>
    <View style={x.track}><Fill style={x.fill} part={Math.min(1, n / c.goal)} /></View>
    {!home && <><View style={x.chart} accessible accessibilityLabel={week.map(d => `${shortDay(d.key)}: ${d.n}`).join(', ')}>{week.map(d => <View key={d.key} style={x.col}><Fill tall={44} part={Math.max(0.04, d.n / top)} style={[x.bar, { backgroundColor: !d.n ? C.line : C.accent, opacity: d.n && d.n < c.goal ? 0.5 : 1 }]} /><Text style={x.tiny}>{shortDay(d.key)}</Text></View>)}</View>
      <View style={x.foot}><Text style={[s.sub, { flex: 1 }]}>{run ? tr`Cilj je ispunjen ${plural(run, 'dan zaredom', 'dana zaredom', 'dana zaredom')}` : tr('Drži plus da ide brže.')}</Text><Pressable onPress={() => (sure ? set(l => l.filter(q => q.id !== c.id)) : setSure(true))} style={{ minHeight: 44, justifyContent: 'center' }} accessibilityRole="button"><Text style={[s.sub, { color: C.red, fontFamily: F.strong }]}>{sure ? tr('Obriši zauvek') : tr('Obriši')}</Text></Pressable></View></>}</View>;
}
export function BrojaciSheet({ open, close, list, set, now, plus, plans }: { open: boolean; close: () => void; list: Counter[]; set: SetCounters; now: Date; plus: boolean; plans: () => void }) {
  const [form, setForm] = useState<{ title: string; unit: string; goal: string; step: string } | null>(null), may = list.length < (plus ? MOST_COUNTERS : FREE_COUNTERS), box = [f.input, { backgroundColor: C.high }], goal = form && readNumber(form.goal), step = form && (readNumber(form.step) || 1);
  const add = (title: string, unit: string, goal: number, step: number) => { if (!may) return plans(); set(l => [...l, { id: `${Date.now()}`, title, unit, goal, step, days: {} }]); }, ideas = READY.filter(([t]) => !list.some(c => c.title === tr(t)));
  return (
    <Page open={open} close={close} title={tr('Brojači')}>
      {list.map(c => <Card key={c.id}><One c={c} set={set} now={now} /></Card>)}
      {ideas.length > 0 && <View key="ideje"><Heading title={list.length ? tr('Dodaj još') : tr('Šta hoćeš da brojiš?')} /><View style={x.wrap}>{ideas.map(([t, u, g, st]) => <Chip key={t} label={`${tr(t)}, ${g} ${tr(u)}`} on={false} onPress={() => add(tr(t), tr(u), g, st)} />)}</View></View>}
      {form ? <Card key="nov"><Field label={tr('Naziv')} value={form.title} onChangeText={title => setForm({ ...form, title })} maxLength={30} style={box} /><View style={x.two}><View style={{ flex: 1 }}><Field label={tr('Cilj dnevno')} value={form.goal} onChangeText={goal => setForm({ ...form, goal })} keyboardType="numeric" maxLength={7} style={box} /></View><View style={{ flex: 1 }}><Field label={tr('Jedinica')} value={form.unit} onChangeText={unit => setForm({ ...form, unit })} maxLength={10} style={box} /></View><View style={{ flex: 1 }}><Field label={tr('Po dodiru')} value={form.step} onChangeText={step => setForm({ ...form, step })} keyboardType="numeric" maxLength={5} style={box} /></View></View>
        <View style={[f.row, !(form.title.trim() && goal) && { opacity: 0.5 }]}><Lime label={tr('Sačuvaj')} onPress={() => { if (!form.title.trim() || !goal) return; add(form.title.trim(), form.unit.trim(), goal, step || 1); setForm(null); }} /><Btn inset label={tr('Odustani')} onPress={() => setForm(null)} /></View></Card>
        : <View key="svoj" style={f.row}><Btn label={may ? tr('Napravi svoj') : plus ? tr('Spisak je pun') : tr('Više brojača uz Pro')} onPress={() => (may ? setForm({ title: '', unit: '', goal: '', step: '1' }) : plus ? undefined : plans())} /></View>}
      <Text style={f.note}>{tr('Možeš i da upišeš „čitanje 12” kao obavezu. Brojači ostaju na telefonu i AI ih ne vidi.')}</Text>
    </Page>);
}
export const BrojaciCard = ({ list, set, now, open }: { list: Counter[]; set: SetCounters; now: Date; open: () => void }) => <View><Heading title={tr('Brojači')} link={tr('Otvori')} onLink={open} /><Card>{list.slice(0, 3).map(c => <One key={c.id} c={c} set={set} now={now} home />)}</Card></View>;
const x = sheet(() => ({
  line: { flexDirection: 'row', alignItems: 'center', gap: 12 }, mid: { flex: 1, alignItems: 'center' }, big: { color: C.text, fontFamily: F.head, fontSize: 32, lineHeight: 38 }, of: { color: C.soft, fontFamily: F.body, fontSize: 16 }, btn: { width: 52, height: 52, borderRadius: 26, backgroundColor: C.high, alignItems: 'center', justifyContent: 'center' },
  track: { height: 8, borderRadius: 4, backgroundColor: C.high, overflow: 'hidden', marginTop: 12 }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent }, chart: { flexDirection: 'row', alignItems: 'flex-end', height: 66, marginTop: 14 }, col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' }, bar: { width: 16, borderTopLeftRadius: 4, borderTopRightRadius: 4 }, tiny: { color: C.soft, fontFamily: F.body, fontSize: 12, marginTop: 3 },
  foot: { flexDirection: 'row', alignItems: 'center', gap: 10 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }, two: { flexDirection: 'row', gap: 10 },
}));
