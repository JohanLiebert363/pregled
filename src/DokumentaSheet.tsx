// Dokumenta: kad ističu i gde stoje.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { addDays, dayKey } from './brief';
import { dayMonth } from './dates';
import { byUntil, daysTo, type Paper, type Papers, savePaper, tooShort, USUAL } from './dokumenta';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Mesec } from './Mesec';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { C, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { Card, Chip, Lime, s } from './ui';

const day = (k: string) => `${dayMonth(k)} ${k.slice(0, 4)}.`;
export function DokumentaSheet({ open, close, now, value, set }: { open: boolean; close: () => void; now: Date; value: Papers; set: (f: (v: Papers) => Papers) => void }) {
  const [edit, setEdit] = useState<Paper | null>(null), old = !!edit && value.list.some(p => p.id === edit.id), up = (p: Partial<Paper>) => setEdit(e => e && { ...e, ...p });
  useEffect(() => { if (!open) setEdit(null); }, [open]);
  const say = (n: number) => (n < 0 ? tr('Isteklo') : n === 0 ? tr('Ističe danas') : n > 60 ? tr`Još ${plural(Math.floor(n / 30.44), 'mesec', 'meseca', 'meseci')}` : tr`Još ${plural(n, 'dan', 'dana', 'dana')}`), year = (n: number) => { const [y, m, d] = (edit?.until ?? dayKey(now)).split('-').map(Number); return dayKey(new Date(y + n, m - 1, Math.min(d, new Date(y + n, m, 0).getDate()))); };
  if (edit) return (
    <Page open={open} close={() => setEdit(null)} form title={old ? edit.title : tr('Novi dokument')}>
      {!old && <View key="cesta"><Text style={f.label}>{tr('Koji dokument')}</Text><View style={x.wrap}>{USUAL.map(u => <Chip key={u} label={tr(u)} on={edit.title === tr(u)} onPress={() => up({ title: tr(u) })} />)}</View></View>}
      <Field key="sta" label={tr('Naziv')} value={edit.title} onChangeText={title => up({ title })} maxLength={80} placeholder={tr('Na primer: pasoš, Ana')} />
      <View key="kad"><Text style={f.label}>{tr('Važi do')}</Text><Text style={[s.title, { marginBottom: 10 }]}>{day(edit.until)}</Text><View style={[x.wrap, { marginBottom: 12 }]}><Chip label={tr('Godinu ranije')} on={false} onPress={() => { const k = year(-1); up({ until: k < dayKey(now) ? dayKey(now) : k }); }} /><Chip label={tr('Godinu kasnije')} on={false} onPress={() => up({ until: year(1) })} /></View><Mesec key={edit.until.slice(0, 7)} value={edit.until} now={now} pick={until => up({ until })} /></View>
      <Field key="gde" label={tr('Gde stoji, ako hoćeš')} value={edit.note ?? ''} onChangeText={note => up({ note })} maxLength={120} placeholder={tr('Na primer: fioka u hodniku')} />
      <Text key="brojevi" style={f.note}>{tr('Ne upisuj broj dokumenta. Za podsetnik je dovoljan dan.')}</Text>
      <View key="dugmad" style={{ marginTop: 24 }}><Lime wide label={tr('Sačuvaj')} onPress={() => { const t = edit.title.trim(); if (!t) return toast(tr('Izaberi dokument ili upiši naziv.')); const { note, ...rest } = edit; set(v => savePaper(v, { ...rest, title: t[0].toUpperCase() + t.slice(1), ...(note?.trim() && { note: note.trim() }) })); setEdit(null); }} /></View>
      {old && <View key="brisi" style={f.row}><Btn red label={tr('Obriši')} onPress={() => { const was = value; set(v => ({ list: v.list.filter(p => p.id !== edit.id) })); setEdit(null); toastUndo(tr`Obrisano: ${edit.title}`, () => set(() => was)); }} /></View>}
    </Page>);
  return (
    <Page open={open} close={close} title={tr('Dokumenta')}>
      {byUntil(value).map(p => { const left = daysTo(p, now); return <Card key={p.id}><Pressable onPress={() => setEdit(p)} style={x.row} accessibilityRole="button"><View style={{ flex: 1 }}><Text style={s.title}>{p.title}</Text><Text style={[s.sub, left < 0 ? { color: C.red } : left <= 60 && { color: C.warn }]}>{[say(left), day(p.until)].join(', ')}</Text>{!!p.note && <Text style={s.sub}>{p.note}</Text>}{p.title.toLowerCase().includes(tr('Pasoš').toLowerCase()) && tooShort(p.until, now) && <Text style={[s.sub, { marginTop: 4 }]}>{tr('Neke države traže da pasoš važi još šest meseci.')}</Text>}</View><Icon name="strelica" size={18} color={C.soft} /></Pressable></Card>; })}
      {!value.list.length && <Card key="prazno"><Text style={s.text}>{tr('Da je pasoš istekao, obično se vidi tek pred put. Upiši do kada važi, a podsetnik stiže na vreme.')}</Text></Card>}
      <View key="nov" style={f.row}><Lime label={tr('Novi dokument')} onPress={() => setEdit({ id: `${Date.now()}`, title: '', until: dayKey(addDays(now, 365)) })} /></View>
      <Text key="nota" style={f.note}>{tr('Podsetnik stiže dva meseca, dve nedelje i dva dana ranije. Ostaje na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 } }));
