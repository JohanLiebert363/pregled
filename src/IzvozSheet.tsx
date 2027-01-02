// Izvoz u Excel, kalendar ili tekst. Fajl pravi telefon, a korisnik bira gde se čuva.
import { useMemo, useState } from 'react';
import { Share, Text, View } from 'react-native';
import { backupSupported, saveText } from './backupFile';
import { tr } from './i18n';
import { type All, outs, type Out } from './izvoz';
import { Btn, f, Page } from './Page';
import { sheet } from './theme';
import { toast } from './toast';
import { Card, s } from './ui';

export function IzvozSheet({ open, close, now, all }: { open: boolean; close: () => void; now: Date; all: All }) {
  const list = useMemo(() => outs(all, now), [all]), [busy, setBusy] = useState(false);
  const save = (o: Out) => { if (busy) return; setBusy(true); const text = o.make(); (backupSupported ? saveText(o.file, text).then(ok => { if (ok) toast(tr('Fajl je sačuvan.')); }) : Share.share({ title: o.file, message: text }).then(() => {})).catch(() => toast(tr('Fajl nije sačuvan. Pokušaj ponovo.'))).finally(() => setBusy(false)); };
  return (
    <Page open={open} close={close} title={tr('Izvoz')}>
      <Text key="uvod" style={f.text}>{tr('Tvoji podaci su tvoji. Tabele otvara Excel ili Google Sheets, a obaveze može da primi svaki kalendar.')}</Text>
      {list.length ? <Card key="lista">{list.map(o => <View key={o.key} style={x.row}><View style={{ flex: 1 }}><Text style={s.itemText}>{o.title}</Text><Text style={s.sub}>{`${o.file.split('.').at(-1)!.toUpperCase()}, ${tr`stavki: ${o.n}`}`}</Text></View><Btn inset label={tr('Sačuvaj')} tip={tr`Sačuvaj: ${o.title}`} onPress={() => save(o)} /></View>)}</Card>
        : <Card key="prazno"><Text style={s.text}>{tr('Još nema šta da se izveze.')}</Text></Card>}
      <Text key="nota" style={f.note}>{tr('Fajl nije zaključan. Čuvaj ga kao i druga lična dokumenta. Za prelazak na nov telefon koristi rezervnu kopiju u podešavanjima.')}</Text>
    </Page>);
}
const x = sheet(() => ({ row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64 } }));
