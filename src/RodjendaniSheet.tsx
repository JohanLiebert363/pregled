// Rođendani iz kontakata: fajl iz aplikacije Kontakti, pa izbor. Dozvola za kontakte ne treba.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { backupSupported, openText } from './backupFile';
import { dayMonth, type Special } from './dates';
import { tr } from './i18n';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { C, sheet } from './theme';
import { Card, Check, Lime, s } from './ui';
import { type Found, known, readVcf, titleOf, toSpecial } from './vcf';

export function RodjendaniSheet({ open, close, dates, add }: { open: boolean; close: () => void; dates: Special[]; add: (l: Omit<Special, 'id'>[]) => void }) {
  const [got, setGot] = useState<Found[] | null>(null), [off, setOff] = useState<string[]>([]), [bad, setBad] = useState(''), [text, setText] = useState('');
  useEffect(() => { if (open) { setGot(null); setOff([]); setBad(''); setText(''); } }, [open]);
  const read = (t: string) => { const l = readVcf(t); setOff([]); setGot(l); setBad(l ? (l.length ? '' : tr('U tom fajlu nijedan kontakt nema rođendan.')) : tr('To nije fajl sa kontaktima. Treba fajl koji se završava na .vcf.')); };
  const pick = () => { setBad(''); openText().then(t => { if (t !== undefined) read(t); }, () => setBad(tr('Fajl nije otvoren. Pokušaj ponovo.'))); };
  const fresh = got?.filter(g => !known(g, dates)) ?? [], chosen = fresh.filter(g => !off.includes(titleOf(g))), had = (got?.length ?? 0) - fresh.length;
  return (
    <Page open={open} close={close} title={tr('Rođendani iz kontakata')}>
      <Text key="kako" style={f.text}>{tr('U aplikaciji Kontakti otvori podešavanja ili meni, izaberi izvoz u .vcf fajl, pa ga izaberi ovde. Pregled ne traži pristup kontaktima.')}</Text>
      {backupSupported ? <View key="fajl" style={f.row}>{fresh.length ? <Btn label={tr('Izaberi drugi fajl')} onPress={pick} /> : <Lime label={tr('Izaberi fajl')} onPress={pick} />}</View>
        : <View key="tekst"><Field label={tr('Nalepi sadržaj fajla')} tall value={text} onChangeText={setText} maxLength={400000} />{!!text.trim() && <View style={f.row}><Btn label={tr('Pročitaj')} onPress={() => read(text)} /></View>}</View>}
      {!!bad && <Card key="greska"><Text style={[s.text, { color: C.warn }]} accessibilityLiveRegion="polite">{bad}</Text></Card>}
      {fresh.length > 0 && <Card key="lista">{fresh.map(g => { const id = titleOf(g), on = !off.includes(id); return <Pressable key={id} onPress={() => setOff(l => (on ? [...l, id] : l.filter(q => q !== id)))} style={x.row} accessibilityRole="checkbox" accessibilityState={{ checked: on }}><View style={{ flex: 1 }}><Text style={s.itemText}>{g.name}</Text><Text style={s.sub}>{[dayMonth(`2028-${g.md}`), g.year, g.kind === 'godisnjica' && tr('godišnjica')].filter(Boolean).join(', ')}</Text></View><Check on={on} /></Pressable>; })}</Card>}
      {had > 0 && <Text key="ima" style={f.note}>{tr`Već upisano: ${had}`}</Text>}
      {fresh.length > 0 && <View key="dodaj" style={f.stack}><Lime wide label={tr`Dodaj (${chosen.length})`} onPress={() => { if (chosen.length) { add(chosen.map(toSpecial)); close(); } }} /></View>}
      <Text key="nota" style={f.note}>{tr('Fajl se čita na telefonu i ne čuva se. Ostaju samo imena i datumi koje izabereš.')}</Text>
    </Page>);
}
const x = sheet(() => ({ row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60 } }));
