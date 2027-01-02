// Garancije: do kada važe i gde je račun.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { dayKey } from './brief';
import { dayMonth } from './dates';
import { byEnd, saveWarranty, TERMS, until, type Warranties, type Warranty } from './garancije';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Mesec } from './Mesec';
import { Fill } from './motion';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { C, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { Card, Chip, Lime, s } from './ui';

const SOON = '#FFC22E', day = (k: string) => `${dayMonth(k)} ${k.slice(0, 4)}.`;
export function GarancijeSheet({ open, close, now, value, set }: { open: boolean; close: () => void; now: Date; value: Warranties; set: (f: (v: Warranties) => Warranties) => void }) {
  const [edit, setEdit] = useState<Warranty | null>(null), [cal, setCal] = useState(false), rows = byEnd(value, now), old = !!edit && value.list.some(w => w.id === edit.id), up = (p: Partial<Warranty>) => setEdit(e => e && { ...e, ...p });
  useEffect(() => { if (!open) setEdit(null); }, [open]);
  const term = (n: number) => (n % 12 ? plural(n, 'mesec', 'meseca', 'meseci') : plural(n / 12, 'godina', 'godine', 'godina')), start = () => { setCal(false); setEdit({ id: `${Date.now()}`, title: '', from: dayKey(now), months: 24 }); };
  const say = (n: number) => (n < 0 ? tr('Isteklo') : n === 0 ? tr('Ističe danas') : n > 60 ? tr`Još ${plural(Math.floor(n / 30.44), 'mesec', 'meseca', 'meseci')}` : tr`Još ${plural(n, 'dan', 'dana', 'dana')}`);
  if (edit) return (
    <Page open={open} close={() => setEdit(null)} form title={old ? edit.title : tr('Nova garancija')}>
      <Field key="sta" label={tr('Šta je kupljeno')} value={edit.title} onChangeText={title => up({ title })} maxLength={80} placeholder={tr('Na primer: frižider')} />
      <View key="kad"><Text style={f.label}>{tr('Kupljeno')}</Text><Btn label={day(edit.from)} onPress={() => setCal(c => !c)} />{cal && <View style={{ marginTop: 12 }}><Mesec past value={edit.from} now={now} pick={from => { up({ from }); setCal(false); }} /></View>}</View>
      <View key="rok"><Text style={f.label}>{tr('Koliko važi')}</Text><View style={x.wrap}>{TERMS.map(n => <Chip key={n} label={term(n)} on={edit.months === n} onPress={() => up({ months: n })} />)}</View><Text style={f.note}>{tr`Važi do ${day(until(edit))}`}</Text></View>
      <Field key="gde" label={tr('Gde je račun, ako hoćeš')} value={edit.note ?? ''} onChangeText={note => up({ note })} maxLength={120} placeholder={tr('Na primer: fioka u hodniku')} />
      <View key="dugmad" style={{ marginTop: 24 }}><Lime wide label={tr('Sačuvaj')} onPress={() => { const t = edit.title.trim(); if (!t) return toast(tr('Upiši šta je kupljeno.')); const { note, ...rest } = edit; set(v => saveWarranty(v, { ...rest, title: t[0].toUpperCase() + t.slice(1), ...(note?.trim() && { note: note.trim() }) })); setEdit(null); }} /></View>
      {old && <View key="brisi" style={f.row}><Btn red label={tr('Obriši')} onPress={() => { const was = value; set(v => ({ list: v.list.filter(w => w.id !== edit.id) })); setEdit(null); toastUndo(tr`Obrisano: ${edit.title}`, () => set(() => was)); }} /></View>}
    </Page>);
  return (
    <Page open={open} close={close} title={tr('Garancije')}>
      {rows.map(({ w, left, part }) => <Card key={w.id}><Pressable onPress={() => { setCal(false); setEdit(w); }} style={x.row} accessibilityRole="button"><View style={{ flex: 1 }}><Text style={s.title}>{w.title}</Text><Text style={s.sub}>{[say(left), tr`do ${day(until(w))}`].join(', ')}</Text>{!!w.note && <Text style={s.sub}>{w.note}</Text>}</View><Icon name="strelica" size={18} color={C.soft} /></Pressable>{left >= 0 && <View style={x.track}><Fill style={[x.fill, left <= 30 && { backgroundColor: SOON }]} part={part} /></View>}</Card>)}
      {!rows.length && <Card key="prazno"><Text style={s.text}>{tr('Kad se nešto pokvari, ovde vidiš da li je još pod garancijom i gde je račun.')}</Text></Card>}
      <View key="nova" style={f.row}><Lime label={tr('Nova garancija')} onPress={start} /></View>
      <Text key="nota" style={f.note}>{tr('Podsetnik stiže mesec dana pre kraja. Ostaje na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, track: { height: 8, borderRadius: 4, backgroundColor: C.high, overflow: 'hidden', marginTop: 10 }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent } }));
