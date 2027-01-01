// Ciljevi sa brojem: dokle se stiglo, koliko još treba i meseci u stubićima.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { enter, FREE_GOALS, type Goal, MOST_GOALS, months, pace, partOf, readNumber, show, valueOf } from './ciljevi';
import { dayMonth, MONTHS } from './dates';
import { plural, tr } from './i18n';
import { Fill } from './motion';
import { Btn, f, Field, Page } from './Page';
import { C, F, sheet } from './theme';
import { TextInput } from './TextInput';
import { Card, Chip, Lime, s } from './ui';

export type SetGoals = (f: (l: Goal[]) => Goal[]) => void;
function One({ g, now, set }: { g: Goal; now: Date; set: SetGoals }) {
  const [draft, setDraft] = useState(''), [sure, setSure] = useState(false), v = valueOf(g, now), p = partOf(g, now), m = pace(g, now), bars = g.month ? months(g, now) : [], top = Math.max(g.target, ...bars.map(b => b.sum), 1), n = readNumber(draft), last = g.log.at(-1);
  const put = () => { if (n === null) return; set(l => l.map(q => (q.id === g.id ? enter(q, n, new Date()) : q))); setDraft(''); };
  return <Card><View style={x.head}><Text style={[s.title, { flex: 1 }]}>{g.title}</Text><Text style={x.pct}>{Math.round(p * 100)}%</Text></View>
    <Text style={x.now}>{show(v)}<Text style={x.of}>{g.start > g.target ? tr`, cilj ${show(g.target)} ${g.unit}` : tr` od ${show(g.target)} ${g.unit}`}</Text></Text><View style={x.track}><Fill style={x.fill} part={p} /></View>
    <Text style={s.text}>{p >= 1 ? tr('Cilj je ispunjen.') : g.month ? tr`Još ${show(m.left)} ${g.unit} za ${plural(m.days, 'dan', 'dana', 'dana')}, oko ${show(m.daily)} dnevno.` : tr`Fali još ${show(Math.abs(g.target - v))} ${g.unit}.`}</Text>
    {g.month && bars.some(b => b.sum) && <View style={x.chart} accessible accessibilityLabel={bars.map(b => `${tr(MONTHS[+b.key.slice(5) - 1])}: ${show(b.sum)}`).join(', ')}>{bars.map((b, i) => <View key={b.key} style={x.col}><Text style={x.tiny} numberOfLines={1}>{b.sum ? show(b.sum) : ''}</Text><Fill tall={64} part={Math.max(0.03, b.sum / top)} style={[x.bar, { backgroundColor: i === bars.length - 1 ? C.accent : b.sum >= g.target ? C.soft : C.line }]} /><Text style={s.sub}>{tr(MONTHS[+b.key.slice(5) - 1]).slice(0, 3)}</Text></View>)}</View>}
    <View style={x.enter}><TextInput style={x.input} value={draft} onChangeText={setDraft} keyboardType="numbers-and-punctuation" returnKeyType="done" onSubmitEditing={put} maxLength={14} placeholder={g.month ? tr('Dodaj iznos') : tr('Novo stanje')} placeholderTextColor={C.soft} accessibilityLabel={`${g.title}: ${g.month ? tr('Dodaj iznos') : tr('Novo stanje')}`} /><Lime label={g.month ? tr('Dodaj') : tr('Upiši#dugme')} onPress={put} /></View>
    <View style={f.row}>{last && <Btn inset label={tr('Poništi poslednje')} onPress={() => set(l => l.map(q => (q.id === g.id ? { ...q, log: q.log.slice(0, -1) } : q)))} />}{sure ? <Btn inset red label={tr('Obriši zauvek')} onPress={() => set(l => l.filter(q => q.id !== g.id))} /> : <Btn inset red label={tr('Obriši')} onPress={() => setSure(true)} />}</View>
    {last && <Text style={[s.sub, { marginTop: 8 }]}>{tr`Poslednji upis: ${show(last.v)}, ${dayMonth(last.d)}`}</Text>}</Card>;
}
const IDEAS: [string, string, string, string, boolean][] = [['Zarada', 'RSD', '', '', true], ['Štednja', 'RSD', '', '0', false], ['Težina', 'kg', '', '', false], ['Pratioci', '', '', '', false], ['Knjige ove godine', '', '12', '0', false]];
export function CiljeviSheet({ open, close, list, set, now, plus, plans }: { open: boolean; close: () => void; list: Goal[]; set: SetGoals; now: Date; plus: boolean; plans: () => void }) {
  const [form, setForm] = useState<{ title: string; unit: string; target: string; start: string; month: boolean } | null>(null), may = list.length < (plus ? MOST_GOALS : FREE_GOALS), target = form ? readNumber(form.target) : null, start = form ? (form.start.trim() ? readNumber(form.start) : 0) : null, ok = !!form?.title.trim() && !!target && start !== null && (form.month || start !== target);
  const save = () => { if (!form || !ok) return; set(l => [...l, { id: `${Date.now()}`, title: form.title.trim(), unit: form.unit.trim(), target: target!, start: form.month ? 0 : start!, ...(form.month && { month: true }), log: [] }]); setForm(null); }, box = [f.input, { backgroundColor: C.high }];
  return (
    <Page open={open} close={close} title={tr('Ciljevi')}>
      {!list.length && !form && <Text key="uvod" style={f.text}>{tr('Zarada, štednja, težina, pratioci: upiši broj do kog hoćeš i prati dokle si.')}</Text>}
      {list.map(g => <One key={g.id} g={g} now={now} set={set} />)}
      {form ? <Card key="nov"><Text style={s.title}>{tr('Nov cilj')}</Text><View style={x.wrap}>{IDEAS.map(([t, unit, target, start, month]) => <Chip raised key={t} label={tr(t)} on={form.title === tr(t)} onPress={() => setForm({ title: tr(t), unit, target, start, month })} />)}</View>
        <Field label={tr('Naziv')} value={form.title} onChangeText={title => setForm({ ...form, title })} maxLength={40} style={box} /><View style={x.two}><View style={{ flex: 1 }}><Field label={tr('Cilj')} value={form.target} onChangeText={target => setForm({ ...form, target })} keyboardType="numbers-and-punctuation" maxLength={14} style={box} /></View><View style={{ flex: 1 }}><Field label={tr('Jedinica')} value={form.unit} onChangeText={unit => setForm({ ...form, unit })} maxLength={10} placeholder="RSD, kg" style={box} /></View></View>
        <View style={x.wrap}><Chip raised label={tr('Jednom do kraja')} on={!form.month} onPress={() => setForm({ ...form, month: false })} /><Chip raised label={tr('Svakog meseca')} on={form.month} onPress={() => setForm({ ...form, month: true })} /></View>
        {!form.month && <Field label={tr('Odakle krećeš')} value={form.start} onChangeText={start => setForm({ ...form, start })} keyboardType="numbers-and-punctuation" maxLength={14} placeholder="0" style={box} />}
        <View style={[f.row, !ok && { opacity: 0.5 }]}><Lime label={tr('Sačuvaj')} onPress={save} /><Btn inset label={tr('Odustani')} onPress={() => setForm(null)} /></View></Card>
        : <View key="dodaj" style={f.stack}><Lime wide label={may ? tr('Nov cilj') : plus ? tr('Spisak je pun') : tr('Više ciljeva uz Pro')} onPress={() => (may ? setForm({ title: '', unit: '', target: '', start: '', month: false }) : plus ? undefined : plans())} /></View>}
      <Text style={f.note}>{tr('Novo stanje možeš da upišeš i kao obavezu, na primer „zarada 5000”. Ciljevi ostaju na telefonu i AI ih ne vidi.')}</Text>
    </Page>);
}
const x = sheet(() => ({
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 }, pct: { color: C.accent, fontFamily: F.head, fontSize: 18 }, now: { color: C.text, fontFamily: F.head, fontSize: 34, marginTop: 4 }, of: { color: C.soft, fontFamily: F.body, fontSize: 17 }, track: { height: 14, borderRadius: 7, backgroundColor: C.high, overflow: 'hidden', marginTop: 8, marginBottom: 8 }, fill: { height: 14, borderRadius: 7, backgroundColor: C.accent },
  enter: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 }, input: { flex: 1, minWidth: 0, height: 46, borderRadius: 23, backgroundColor: C.high, paddingHorizontal: 18, color: C.text, fontFamily: F.body, fontSize: 16 }, two: { flexDirection: 'row', gap: 10 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 106, marginTop: 14 }, col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' }, bar: { width: 22, borderTopLeftRadius: 5, borderTopRightRadius: 5 }, tiny: { color: C.text, fontFamily: F.strong, fontSize: 11, marginBottom: 3 },
}));
