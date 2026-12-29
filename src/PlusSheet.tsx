import { Text, View } from 'react-native';
import { useAccount } from './account';
import { Icon } from './icons';
import { f, Page } from './Page';
import { C } from './theme';
import { Card, Lime, s } from './ui';
import { tr } from './i18n';

export function PlusSheet({ open, close, account, etcode }: { open: boolean; close: () => void; account: () => void; etcode: () => void }) {
  const me = useAccount(), inside = me.stage === 'prijavljen';
  return (
    <Page open={open} close={close} title="Pregled Plus">
      <Text style={f.text}>{tr('Za one koji žele više od AI-ja.')}</Text>
      {([['etcode', 'Etcode', tr('AI za kod i projekte: razgovori, izmene fajlova i GitHub. Radi sa tvojim ključem ili računarom.')], ['iskra', tr('Više AI pitanja'), tr('200 pitanja dnevno za Pregled AI, umesto 40.')]] as const).map(([i, title, text]) => (
        <Card key={i}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center' }}><Icon name={i} color={C.ink} /></View>
          <View style={{ flex: 1 }}><Text style={s.title}>{title}</Text><Text style={s.text}>{text}</Text></View></View></Card>))}
      {me.plus ? <><Text style={f.note}>{tr('Pregled Plus je aktivan')}</Text><View style={f.row}><Lime wide label={tr('Otvori Etcode')} onPress={etcode} /></View></>
        : <><Text style={f.note}>{tr('Kupovina još nije otvorena. Kad bude, pretplata će važiti za tvoj nalog.')}</Text>{!inside && <View style={f.row}><Lime wide label={tr('Prijavi se')} onPress={account} /></View>}</>}
      <Text style={f.note}>{tr('Raniji Etcode razgovori i ključevi ostaju sačuvani na telefonu.')}</Text>
    </Page>);
}
