// Ocene i ispiti: prosek, šta treba za cilj i plan učenja.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { dayKey } from './brief';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Mesec } from './Mesec';
import { average, change, type Grades, needed, overall, say, SCALES, type Scale, setScale, studyDays, type Subject, toExam, withNext } from './ocene';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Chip, Lime, s } from './ui';

const GOALS: Record<Scale, number[]> = { pet: [2.5, 3.5, 4.5, 5], deset: [7, 8, 9, 9.5], sest: [3, 2.5, 2, 1.5] };
export function OceneSheet({ open, close, now, value, set, study }: { open: boolean; close: () => void; now: Date; value: Grades; set: (f: (v: Grades) => Grades) => void; /** Upisuje učenje u obaveze i vraća kako da se poništi. */ study: (title: string, days: string[]) => () => void }) {
  const [id, setId] = useState<string | null>(null), [cal, setCal] = useState(false), [twice, setTwice] = useState(false), one = value.list.find(q => q.id === id), all = overall(value), scale = SCALES[value.scale], best = scale.all[0], today = dayKey(now), fixed = value.list.some(q => q.marks.length);
  useEffect(() => { if (!open) setId(null); }, [open]); useEffect(() => { setCal(false); setTwice(false); }, [id]);
  const up = (fn: (q: Subject) => Subject) => { if (one) set(v => change(v, one.id, fn)); }, when = (q: Subject) => { const n = toExam(q, now); return n === null || n < 0 ? '' : n === 0 ? tr('Ispit je danas') : n === 1 ? tr('Ispit je sutra') : tr`Ispit za ${plural(n, 'dan', 'dana', 'dana')}`; };
  const order = [...value.list].sort((a, b) => { const p = toExam(a, now) ?? -1, q = toExam(b, now) ?? -1; return (p < 0 ? 1e6 : p) - (q < 0 ? 1e6 : q); });
  if (one) {
    const avg = average(one.marks), need = needed(one, value.scale), left = toExam(one, now), days = one.exam && (left ?? -1) > 0 ? studyDays(one.exam, now) : [];
    return (
      <Page open={open} close={() => setId(null)} title={one.title}>
        <Card key="prosek"><Text style={s.sub}>{tr('Prosek')}</Text><Text style={x.big}>{avg === null ? tr('Još nema ocena') : say(avg)}</Text>
          {need !== null && <Text style={s.text}>{need === 0 ? tr('Cilj je dostignut.') : tr`Za cilj ${say(one.goal!)} treba još: ${plural(need, 'ocena', 'ocene', 'ocena')} ${best}.`}</Text>}{need === null && !!one.goal && <Text style={s.text}>{tr`Cilj ${say(one.goal)} je daleko, ni dvadeset najboljih ocena ne bi bilo dovoljno.`}</Text>}</Card>
        <View key="nova"><Text style={f.label}>{tr('Nova ocena')}</Text><View style={x.wrap}>{scale.all.map(n => <Pressable key={n} onPress={() => up(q => ({ ...q, marks: [...q.marks, { id: `${Date.now()}`, n, d: today, ...(twice && { w: 2 }) }].slice(-200) }))} style={x.mark} accessibilityRole="button" accessibilityLabel={tr`Dodaj ocenu ${n}`}><Text style={x.markText}>{n}</Text>{avg !== null && <Text style={x.then}>{say(withNext(one, n))}</Text>}</Pressable>)}</View>
          {avg !== null && <Text style={f.note}>{tr('Ispod ocene piše prosek koji bi bio s njom.')}</Text>}<View style={[x.wrap, { marginTop: 12 }]}><Chip label={tr('Vredi duplo')} on={twice} onPress={() => setTwice(t => !t)} /></View></View>
        {one.marks.length > 0 && <Card key="ocene"><Text style={s.title}>{tr('Ocene')}</Text>{[...one.marks].reverse().map(m => <View key={m.id} style={x.row}><Text style={x.num}>{m.n}</Text><Text style={[s.sub, { flex: 1 }]}>{[dayMonth(m.d), m.w === 2 && tr('duplo')].filter(Boolean).join(', ')}</Text><Pressable onPress={() => { const was = value; up(q => ({ ...q, marks: q.marks.filter(w => w.id !== m.id) })); toastUndo(tr`Obrisano: ${m.n}`, () => set(() => was)); }} style={s.hit} accessibilityRole="button" accessibilityLabel={`${tr('Obriši')}: ${m.n}`}><Icon name="zatvori" size={16} color={C.soft} /></Pressable></View>)}</Card>}
        <View key="cilj"><Text style={f.label}>{tr('Željeni prosek')}</Text><View style={x.wrap}>{GOALS[value.scale].map(n => <Chip key={n} label={say(n)} on={one.goal === n} onPress={() => up(({ goal, ...q }) => (goal === n ? q : { ...q, goal: n }))} />)}</View></View>
        <View key="ispit"><Text style={f.label}>{tr('Ispit ili kontrolni')}</Text><View style={x.wrap}><Btn label={one.exam ? dayMonth(one.exam) : tr('Izaberi dan')} onPress={() => setCal(c => !c)} />{one.exam && <Btn red label={tr('Skloni')} onPress={() => up(({ exam: _, ...q }) => q)} />}</View>{cal && <View style={{ marginTop: 12 }}><Mesec value={one.exam ?? today} now={now} pick={exam => { up(q => ({ ...q, exam })); setCal(false); }} /></View>}
          {days.length > 0 && <><Text style={f.note}>{tr`Učenje: ${days.map(dayMonth).join(', ')}. Što je bliže, to češće.`}</Text><View style={f.row}><Lime label={tr('Dodaj učenje u obaveze')} onPress={() => { const undo = study(one.title, days); toastUndo(tr`Dodato u obaveze: ${plural(days.length, 'dan', 'dana', 'dana')}`, undo); }} /></View></>}</View>
        <View key="brisi" style={f.row}><Btn red label={tr('Obriši predmet')} onPress={() => { const was = value; set(v => ({ ...v, list: v.list.filter(q => q.id !== one.id) })); setId(null); toastUndo(tr`Obrisano: ${one.title}`, () => set(() => was)); }} /></View>
      </Page>);
  }
  return (
    <Page open={open} close={close} title={tr('Ocene i ispiti')}>
      <AddBar key="dodaj" label={tr('Nov predmet')} hint={tr('Dodaj: matematika')} onAdd={t => { const q = t.trim().slice(0, 60); if (!q) return false; if (value.list.some(w => w.title.toLowerCase() === q.toLowerCase())) { toast(tr('Taj predmet već postoji.')); return true; } set(v => ({ ...v, list: [...v.list, { id: `${Date.now()}`, title: q[0].toUpperCase() + q.slice(1), marks: [] }].slice(0, 60) })); return true; }} />
      {all !== null && <Card key="sve"><Text style={s.sub}>{tr('Prosek svih predmeta')}</Text><Text style={x.big}>{say(all)}</Text></Card>}
      {order.length > 0 && <Card key="predmeti">{order.map(q => { const avg = average(q.marks); return <Pressable key={q.id} onPress={() => setId(q.id)} style={x.row} accessibilityRole="button"><View style={{ flex: 1 }}><Text style={s.itemText}>{q.title}</Text><Text style={s.sub}>{[q.marks.length ? plural(q.marks.length, 'ocena', 'ocene', 'ocena') : tr('Još nema ocena'), when(q)].filter(Boolean).join(', ')}</Text></View>{avg !== null && <Text style={x.avg}>{say(avg)}</Text>}<Icon name="strelica" size={18} color={C.soft} /></Pressable>; })}</Card>}
      {!order.length && <Card key="prazno"><Text style={s.text}>{tr('Dodaj predmete i ocene, pa vidi prosek, koliko fali do cilja i kad treba učiti za ispit.')}</Text></Card>}
      {!fixed && <View key="skala"><Text style={f.label}>{tr('Skala ocena')}</Text><View style={x.wrap}>{(Object.keys(SCALES) as Scale[]).map(k => <Chip key={k} label={tr(SCALES[k].name)} on={k === value.scale} onPress={() => set(v => setScale(v, k))} />)}</View></View>}
      <Text key="nota" style={f.note}>{tr('Podsetnik za ispit stiže nedelju i dan ranije. Ostaje na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ big: { color: C.text, fontFamily: F.head, fontSize: 34, lineHeight: 42 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, mark: { minWidth: 52, minHeight: 64, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 18, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' }, markText: { color: C.accent, fontFamily: F.head, fontSize: 22, lineHeight: 28 }, then: { color: C.soft, fontFamily: F.body, fontSize: 13, lineHeight: 18 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60 }, num: { color: C.text, fontFamily: F.head, fontSize: 22, width: 36 }, avg: { color: C.accent, fontFamily: F.head, fontSize: 20 } }));
