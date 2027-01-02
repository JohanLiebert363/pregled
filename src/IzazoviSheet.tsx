// Izazovi: kvadratići po danima, jedan dodir dnevno.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { dayKey } from './brief';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { begin, CHALLENGE_IDEAS, type Challenge, type Challenges, daysOf, LENGTHS, mark, MOST_CHALLENGES, stateOf } from './izazovi';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { toastUndo } from './toast';
import { AddBar, Card, Chip, Heading, Lime, s } from './ui';

export function IzazoviSheet({ open, close, now, value, set }: { open: boolean; close: () => void; now: Date; value: Challenges; set: (f: (v: Challenges) => Challenges) => void }) {
  const [len, setLen] = useState(30), [pick, setPick] = useState<string | null>(null), today = dayKey(now), all = value.list.map(c => ({ c, q: stateOf(c, now) })), live = all.filter(a => !a.q.over), past = all.filter(a => a.q.over);
  useEffect(() => { if (!open) setPick(null); }, [open]);
  const add = (title: string, n: number) => { if (!title.trim()) return false; set(v => ({ list: [...v.list, begin(title, n, new Date())].slice(-MOST_CHALLENGES) })); return true; }, drop = (c: Challenge) => { const was = value; set(v => ({ list: v.list.filter(q => q.id !== c.id) })); toastUndo(tr`Obrisano: ${c.title}`, () => set(() => was)); };
  const one = ({ c, q }: { c: Challenge; q: ReturnType<typeof stateOf> }) => { const has = new Set(c.done), more = pick === c.id; return <Card key={c.id}>
    <View style={x.top}><View style={{ flex: 1 }}><Text style={s.title}>{c.title}</Text><Text style={s.sub}>{q.over ? tr`Urađeno ${q.done} od ${c.len}` : [tr`Dan ${q.day} od ${c.len}`, q.row > 1 ? tr`${plural(q.row, 'dan', 'dana', 'dana')} zaredom` : ''].filter(Boolean).join(', ')}</Text></View>{!q.over && <Lime label={q.today ? tr('Urađeno') : tr('Danas jesam')} onPress={() => set(v => mark(v, c.id, today, new Date()))} />}</View>
    <View style={x.grid}>{daysOf(c).map((k, i) => { const on = has.has(k), late = k > today; return <Pressable key={k} disabled={late} onPress={() => set(v => mark(v, c.id, k, new Date()))} style={[x.day, c.len > 30 && x.small, on && { backgroundColor: C.lime }, k === today && !on && x.now]} accessibilityRole="checkbox" accessibilityState={{ checked: on, disabled: late }} accessibilityLabel={dayMonth(k)}><Text style={[x.num, c.len > 30 && { fontSize: 11 }, on ? { color: C.ink } : k < today && { opacity: 0.45 }]}>{i + 1}</Text></Pressable>; })}</View>
    {q.over && <Text style={[s.text, { marginTop: 12 }]}>{q.done === c.len ? tr('Svaki dan, bez izuzetka. Svaka čast!') : q.done >= c.len * 0.8 ? tr('Skoro svaki dan. To je već navika.') : tr('I ovoliko se računa. Probaj ponovo, kraće.')}</Text>}
    <View style={f.row}>{more ? <Btn inset red label={tr('Obriši zauvek')} onPress={() => drop(c)} /> : <>{q.over && <Btn inset label={tr('Ponovo')} onPress={() => add(c.title, c.len)} />}<Btn inset label={tr('Obriši')} onPress={() => setPick(c.id)} /></>}</View></Card>; };
  return (
    <Page open={open} close={close} title={tr('Izazovi')}>
      <AddBar key="dodaj" label={tr('Nov izazov')} hint={tr('Dodaj: 10 minuta čitanja')} onAdd={q => add(q, len)} />
      <View key="duzina" style={x.wrap}>{LENGTHS.map(n => <Chip key={n} label={plural(n, 'dan', 'dana', 'dana')} on={n === len} onPress={() => setLen(n)} />)}</View>
      {live.map(one)}
      {!value.list.length && <Card key="prazno"><Text style={s.text}>{tr('Jedna mala stvar, svaki dan, određen broj dana. Propušten dan se ne briše, samo nastaviš.')}</Text></Card>}
      <View key="ideje"><Heading title={tr('Ideje')} /><View style={x.wrap}>{CHALLENGE_IDEAS.filter(([t]) => !live.some(a => a.c.title === tr(t))).map(([t, n]) => <Chip key={t} label={`+ ${tr(t)}`} on={false} onPress={() => add(tr(t), n)} />)}</View></View>
      {past.length > 0 && <View key="gotovi"><Heading title={tr('Završeni')} />{past.slice().reverse().map(one)}</View>}
      <Text key="nota" style={f.note}>{tr('Dodirni raniji dan da ga ispraviš. Ostaje na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ top: { flexDirection: 'row', alignItems: 'center', gap: 12 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }, grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 16 }, day: { width: '12.2%', height: 44, borderRadius: 14, backgroundColor: C.high, alignItems: 'center', justifyContent: 'center' }, small: { width: '8.2%', height: 30, borderRadius: 9 }, now: { borderWidth: 2, borderColor: C.accent }, num: { color: C.text, fontFamily: F.head, fontSize: 15 } }));
