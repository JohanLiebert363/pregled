// Pismo sebi: zatvoreno do izabranog dana.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { dayKey } from './brief';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Mesec } from './Mesec';
import { Btn, f, Field, Page } from './Page';
import { daysTo, LATER, type Letter, type Letters, monthsOn, opened, ready, sealed } from './pismo';
import { Pressable } from './press';
import { C, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { Card, Chip, Heading, Lime, s } from './ui';

const day = (k: string) => `${dayMonth(k)} ${k.slice(0, 4)}.`;
export function PismoSheet({ open, close, now, value, set }: { open: boolean; close: () => void; now: Date; value: Letters; set: (f: (v: Letters) => Letters) => void }) {
  const [text, setText] = useState<string | null>(null), [when, setWhen] = useState(''), [cal, setCal] = useState(false), [id, setId] = useState<string | null>(null), one = value.list.find(l => l.id === id && l.open <= dayKey(now)), fresh = ready(value, now), wait = sealed(value, now), old = opened(value, now), today = dayKey(now);
  useEffect(() => { if (!open) { setText(null); setId(null); } }, [open]);
  const drop = (l: Letter) => { const was = value; set(v => ({ list: v.list.filter(q => q.id !== l.id) })); setId(null); toastUndo(tr('Pismo je obrisano.'), () => set(() => was)); }, read = (l: Letter) => { set(v => ({ list: v.list.map(q => (q.id === l.id ? { ...q, read: true } : q)) })); setId(l.id); };
  if (text !== null) return (
    <Page open={open} close={() => (text.trim() ? toastUndo(tr('Pismo nije sačuvano.'), () => setText(text)) : undefined, setText(null))} form title={tr('Novo pismo')}>
      <Field key="tekst" tall label={tr('Draga budućnosti')} value={text} onChangeText={setText} maxLength={4000} placeholder={tr('Gde sam sada, šta me muči i čemu se nadam')} style={[f.input, f.tall, { height: 240 }]} />
      <View key="kad"><Text style={f.label}>{tr('Kada se otvara')}</Text><View style={x.wrap}>{LATER.map(([n, l]) => <Chip key={n} label={tr(l)} on={when === monthsOn(now, n)} onPress={() => { setWhen(monthsOn(now, n)); setCal(false); }} />)}<Chip label={tr('Izaberi dan')} on={!LATER.some(([n]) => when === monthsOn(now, n))} onPress={() => setCal(c => !c)} /></View>{cal && <View style={{ marginTop: 12 }}><Mesec value={when} now={now} pick={k => { if (k <= today) return toast(tr('Izaberi dan posle današnjeg.')); setWhen(k); setCal(false); }} /></View>}<Text style={f.note}>{tr`Otvara se ${day(when)}`}</Text></View>
      <View key="dugme" style={{ marginTop: 24 }}><Lime wide label={tr('Zatvori pismo')} onPress={() => { const t = text.trim(); if (!t) return toast(tr('Napiši bar jednu rečenicu.')); set(v => ({ list: [...v.list, { id: `${Date.now()}`, text: t, from: today, open: when }].slice(-200) })); setText(null); toast(tr`Vidimo se ${day(when)}`); }} /></View>
      <Text key="nota" style={f.note}>{tr('Do tog dana pismo ne može ni da se pročita ni da se menja. Može samo da se obriše.')}</Text>
    </Page>);
  if (one) return (
    <Page open={open} close={() => setId(null)} title={tr`Pismo od ${dayMonth(one.from)}`}>
      <Card key="tekst"><Text style={s.sub}>{day(one.from)}</Text><Text style={[f.text, { marginTop: 10 }]} selectable>{one.text}</Text></Card>
      <View key="dugmad" style={f.row}><Lime label={tr('Odgovori sebi')} onPress={() => { setId(null); setWhen(monthsOn(now, 12)); setCal(false); setText(''); }} /><Btn red label={tr('Obriši')} onPress={() => drop(one)} /></View>
    </Page>);
  const row = (l: Letter, sub: string, go?: () => void) => <View key={l.id} style={x.row}><Icon name="koverta" size={22} color={go ? C.accent : C.soft} /><Pressable disabled={!go} onPress={go} style={{ flex: 1, minHeight: 56, justifyContent: 'center' }} accessibilityRole={go ? 'button' : undefined}><Text style={s.itemText}>{tr`Pisano ${day(l.from)}`}</Text><Text style={s.sub}>{sub}</Text></Pressable><Pressable onPress={() => drop(l)} style={s.hit} accessibilityRole="button" accessibilityLabel={tr`Obriši pismo od ${day(l.from)}`}><Icon name="zatvori" size={16} color={C.soft} /></Pressable></View>;
  return (
    <Page open={open} close={close} title={tr('Pismo sebi')}>
      {fresh.length > 0 && <View key="stiglo"><Heading title={tr('Stiglo je')} /><Card>{fresh.map(l => row(l, tr('Dodirni da otvoriš'), () => read(l)))}</Card></View>}
      {wait.length > 0 && <View key="ceka"><Heading title={tr('Zatvoreno')} /><Card>{wait.map(l => row(l, tr`Otvara se za ${plural(daysTo(l, now), 'dan', 'dana', 'dana')}, ${day(l.open)}`))}</Card></View>}
      {old.length > 0 && <View key="procitano"><Heading title={tr('Pročitano')} /><Card>{old.map(l => row(l, tr`Otvoreno posle ${day(l.open)}`, () => setId(l.id)))}</Card></View>}
      {!value.list.length && <Card key="prazno"><Text style={s.text}>{tr('Napiši sebi pismo za mesec, pola godine ili godinu. Do tada ostaje zatvoreno, a onda stigne obaveštenje.')}</Text></Card>}
      <View key="novo" style={f.row}><Lime label={tr('Novo pismo')} onPress={() => { setWhen(monthsOn(now, 12)); setCal(false); setText(''); }} /></View>
      <Text key="nota" style={f.note}>{tr('Pisma ostaju na telefonu i u rezervnoj kopiji koju praviš. U obaveštenju se tekst nikad ne vidi.')}</Text>
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64 } }));
