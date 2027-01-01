// Hitna kartica: krupno, da može da je pročita i neko drugi.
import { useEffect, useState } from 'react';
import { Linking, Share, Text, View } from 'react-native';
import { asText, BLOOD, empty, readPerson, rows, SOS, sosOf, type Urgent } from './hitno';
import { lang, tr } from './i18n';
import { Icon } from './icons';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Chip, Lime, s } from './ui';

/** Otvara tastaturu za poziv sa upisanim brojem. Poziv uvek pokreće čovek. */
const dial = (n: string) => { Linking.openURL(`tel:${n}`).catch(() => toast(tr`Pozovi broj ${n}.`)); };
export function HitnoSheet({ open, close, value, set }: { open: boolean; close: () => void; value: Urgent; set: (f: (v: Urgent) => Urgent) => void }) {
  const [edit, setEdit] = useState(false), sos = sosOf(value, lang()), put = (p: Partial<Urgent>) => set(v => ({ ...v, ...p }));
  useEffect(() => { if (open) setEdit(false); }, [open]);
  const person = (p: Urgent['people'][number]) => <View key={p.id} style={x.row}><View style={{ flex: 1 }}><Text style={s.title}>{p.name}</Text><Text style={s.sub}>{p.phone}</Text></View>{edit ? <Btn inset red label={tr('Obriši')} onPress={() => { const was = value; set(v => ({ ...v, people: v.people.filter(q => q.id !== p.id) })); toastUndo(tr`Obrisano: ${p.name}`, () => set(() => was)); }} /> : <Lime label={tr('Pozovi')} onPress={() => dial(p.phone)} />}</View>;
  if (edit) return (
    <Page open={open} close={() => setEdit(false)} title={tr('Uredi karticu')}>
      <Field key="ime" label={tr('Ime i prezime')} defaultValue={value.name ?? ''} onChangeText={name => put({ name })} maxLength={80} />
      <View key="krv"><Text style={f.label}>{tr('Krvna grupa')}</Text><View style={x.wrap}>{BLOOD.map(b => <Chip key={b} label={b} on={value.blood === b} onPress={() => put({ blood: value.blood === b ? undefined : b })} />)}</View></View>
      <Field key="alergije" label={tr('Alergije')} defaultValue={value.allergy ?? ''} onChangeText={allergy => put({ allergy })} maxLength={200} placeholder={tr('Na primer: penicilin')} />
      <Field key="lekovi" label={tr('Lekovi')} defaultValue={value.meds ?? ''} onChangeText={meds => put({ meds })} maxLength={200} placeholder={tr('Na primer: lek za pritisak')} />
      <Field key="bolesti" label={tr('Bolesti')} defaultValue={value.ill ?? ''} onChangeText={ill => put({ ill })} maxLength={200} placeholder={tr('Na primer: astma')} />
      <View key="ljudi"><Text style={f.label}>{tr('Koga pozvati')}</Text><AddBar label={tr('Nova osoba')} hint={tr('Dodaj: Ana 064 123 45 67')} tip={value.people.length >= 6 ? tr('Šest osoba je dovoljno.') : tr('Upiši ime i broj telefona, na primer: Ana 064 123 45 67.')} onAdd={t => { const p = readPerson(t); if (!p || value.people.length >= 6) return false; set(v => ({ ...v, people: [...v.people, { id: `${Date.now()}`, ...p }] })); return true; }} />{value.people.length > 0 && <View style={{ marginTop: 10 }}><Card>{value.people.map(person)}</Card></View>}</View>
      <View key="sos"><Text style={f.label}>{tr('Broj hitne pomoći')}</Text><View style={x.wrap}>{SOS.map(n => <Chip key={n} label={n} on={sos === n} onPress={() => put({ sos: n })} />)}</View><Text style={f.note}>{tr('Srbija 194, Bosna i Hercegovina i Crna Gora 124, Evropska unija 112.')}</Text></View>
      <Text key="nota" style={f.note}>{tr('Čuva se samo, dok pišeš. Ostaje na telefonu i u rezervnoj kopiji koju ti praviš.')}</Text>
    </Page>);
  return (
    <Page open={open} close={close} title={tr('Za hitne slučajeve')}>
      <Pressable key="sos" style={x.sos} onPress={() => dial(sos)} accessibilityRole="button" accessibilityLabel={tr`Pozovi hitnu pomoć, ${sos}`}><Icon name="telefon" size={28} color={C.ink} /><Text style={x.sosText}>{tr`Hitna pomoć ${sos}`}</Text></Pressable>
      {empty(value) ? <Card key="prazno"><Text style={s.text}>{tr('Krvna grupa, alergije i broj nekog bliskog na jednom mestu. Pokaži telefon kad je nekome potrebno da zna.')}</Text></Card>
        : rows(value).length > 0 && <Card key="podaci">{rows(value).map(([l, t]) => <View key={l} style={{ paddingVertical: 8 }}><Text style={s.sub}>{l}</Text><Text style={x.big}>{t}</Text></View>)}</Card>}
      {value.people.length > 0 && <Card key="ljudi">{value.people.map(person)}</Card>}
      <View key="radnje" style={f.row}><Btn label={empty(value) ? tr('Popuni karticu') : tr('Izmeni')} onPress={() => setEdit(true)} />{!empty(value) && <Btn label={tr('Pošalji')} onPress={() => { Share.share({ message: asText(value) }).catch(() => {}); }} />}</View>
      <Text key="nota" style={f.note}>{tr('Dugme otvara tastaturu za poziv sa upisanim brojem. Ne vidi se dok je telefon zaključan, pa popuni i medicinske podatke u podešavanjima telefona.')}</Text>
    </Page>);
}
const x = sheet(() => ({ row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingVertical: 6 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, big: { color: C.text, fontFamily: F.strong, fontSize: 22, lineHeight: 29 }, sos: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, minHeight: 76, paddingHorizontal: 18, borderRadius: 30, backgroundColor: C.lime, marginTop: 6 }, sosText: { flexShrink: 1, color: C.ink, fontFamily: F.strong, fontSize: 22, lineHeight: 29 } }));
