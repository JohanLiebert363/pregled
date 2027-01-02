// Klub kartice: barkod sa plastične kartice, da novčanik ostane kod kuće.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { tr } from './i18n';
import { barcode, byUse, type Club, type Clubs, looksWrong, qr } from './kodovi';
import { KodSlika } from './KodSlika';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { toastUndo } from './toast';
import { Card, Chip, Lime, s } from './ui';

const TONES = ['#8E7BFF', '#FF9A62', '#5BD0A0', '#FFC22E', '#5AA9FF', '#FF8FB8'], INK = '#101102';
export function KlubSheet({ open, close, value, set }: { open: boolean; close: () => void; value: Clubs; set: (f: (v: Clubs) => Clubs) => void }) {
  const [at, setAt] = useState<string>(), [edit, setEdit] = useState<Club>(), c = value.list.find(q => q.id === at);
  useEffect(() => { if (!open) { setAt(undefined); setEdit(undefined); } }, [open]);
  const show = (q: Club) => { setAt(q.id); set(v => ({ list: v.list.map(w => (w.id === q.id ? { ...w, used: Date.now() } : w)) })); };
  if (edit) {
    const ok = !!edit.name.trim() && !!edit.code.trim() && !!(edit.qr ? qr(edit.code.trim()) : barcode(edit.code)), old = value.list.some(q => q.id === edit.id);
    return (
      <Page key="uredi" open={open} close={() => setEdit(undefined)} form title={old ? tr('Izmeni karticu') : tr('Nova kartica#klub')}>
        <Field label={tr('Prodavnica')} value={edit.name} onChangeText={name => setEdit({ ...edit, name })} maxLength={40} placeholder={tr('Apoteka kod kuće')} />
        <Field label={tr('Broj ispod barkoda')} value={edit.code} onChangeText={code => setEdit({ ...edit, code })} maxLength={edit.qr ? 300 : 48} placeholder="2901234567890" autoCapitalize="none" autoCorrect={false} keyboardType={edit.qr ? 'default' : 'visible-password'} />
        <Text style={f.label}>{tr('Kako izgleda kod')}</Text>
        <View style={x.wrap}><Chip label={tr('Linije')} on={!edit.qr} onPress={() => setEdit({ ...edit, qr: undefined })} /><Chip label={tr('Kvadrat#kod')} on={!!edit.qr} onPress={() => setEdit({ ...edit, qr: true })} /></View>
        <Text style={f.label}>{tr('Boja')}</Text>
        <View style={x.wrap}>{TONES.map((t, i) => <Pressable key={t} onPress={() => setEdit({ ...edit, c: i })} style={[x.dot, { backgroundColor: t }, edit.c === i && { borderColor: C.text }]} accessibilityRole="radio" accessibilityState={{ checked: edit.c === i }} accessibilityLabel={tr`Boja ${i + 1}`} />)}</View>
        {!!edit.code.trim() && <View key="slika" style={{ marginTop: 20 }}><KodSlika text={edit.code.trim()} square={edit.qr} />
          {looksWrong(edit.code) && !edit.qr ? <Text style={[f.note, { color: C.warn }]}>{tr('Poslednja cifra se ne slaže sa ostalima. Proveri da li je broj dobro prepisan.')}</Text> : !edit.qr && !barcode(edit.code) ? <Text style={[f.note, { color: C.warn }]}>{tr('Ovo ne može u linije. Probaj kvadrat.')}</Text> : <Text style={f.note}>{tr('Uporedi sa karticom. Linije treba da budu iste, a prvi put ponesi i nju.')}</Text>}</View>}
        {ok && <View key="cuvaj" style={{ marginTop: 20 }}><Lime wide label={tr('Sačuvaj')} onPress={() => { const q = { ...edit, name: edit.name.trim(), code: edit.code.trim() }; set(v => ({ list: old ? v.list.map(w => (w.id === q.id ? q : w)) : [...v.list, q].slice(-60) })); setEdit(undefined); setAt(q.id); }} /></View>}
      </Page>);
  }
  if (c) return (
    <Page key="kartica" open={open} close={() => setAt(undefined)} title={c.name}>
      <KodSlika text={c.code} square={c.qr} />
      <Text style={x.num} selectable>{c.code}</Text>
      <Text style={f.note}>{tr('Ako čitač ne vidi kod, pojačaj svetlo ekrana ili pokaži broj.')}</Text>
      <View style={f.row}><Btn label={tr('Izmeni')} onPress={() => setEdit(c)} /><Btn red label={tr('Obriši')} onPress={() => { set(v => ({ list: v.list.filter(q => q.id !== c.id) })); setAt(undefined); toastUndo(tr`Obrisano: ${c.name}`, () => set(v => ({ list: [...v.list, c] }))); }} /></View>
    </Page>);
  return (
    <Page key="sve" open={open} close={close} title={tr('Klub kartice')}>
      {value.list.length > 0 && <View style={x.grid}>{byUse(value).map(q => <Pressable key={q.id} onPress={() => show(q)} style={[x.tile, { backgroundColor: TONES[q.c] ?? TONES[0] }]} accessibilityRole="button" accessibilityLabel={q.name}><Text style={x.name} numberOfLines={2}>{q.name}</Text><Text style={x.tail}>{q.code.length > 4 ? `… ${q.code.slice(-4)}` : q.code}</Text></Pressable>)}</View>}
      {!value.list.length && <Card><Text style={s.text}>{tr('Prepiši broj sa kartice i barkod je u telefonu. Na kasi samo otvori karticu.')}</Text></Card>}
      <View style={{ marginTop: 16 }}><Lime wide label={tr('Dodaj karticu')} onPress={() => setEdit({ id: `${Date.now()}`, name: '', code: '', c: value.list.length % TONES.length })} /></View>
      <Text style={f.note}>{tr('Samo za kartice popusta. Broj bankovne kartice ne upisuj ovde.')}</Text>
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, dot: { width: 44, height: 44, borderRadius: 22, borderWidth: 3, borderColor: 'transparent' }, grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }, tile: { flexBasis: '45%', flexGrow: 1, minHeight: 112, borderRadius: 24, padding: 16, justifyContent: 'space-between' }, name: { color: INK, fontFamily: F.head, fontSize: 19, lineHeight: 25 }, tail: { color: INK, fontFamily: F.body, fontSize: 14, lineHeight: 20 }, num: { color: C.text, fontFamily: F.head, fontSize: 22, lineHeight: 30, textAlign: 'center', marginTop: 16 } }));
