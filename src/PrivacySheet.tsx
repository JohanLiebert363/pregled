import { Linking, Text, View } from 'react-native';
import { cyrillic, lang, tr } from './i18n';
import { Btn, f, Page } from './Page';
import { DATE, ISSUES, POLICY } from './privatnost';

/** Tekst postoji na srpskom i engleskom. Uz nemački i mađarski prikazuje se engleski. */
export function PrivacySheet({ open, close }: { open: boolean; close: () => void }) {
  const l = lang(), sr = l === 'sr' || l === 'sr-Cyrl', say = l === 'sr-Cyrl' ? (t: string) => t.split(/(https:\S+)/).map(q => (q.startsWith('https:') ? q : cyrillic(q))).join('') : (t: string) => t;
  return (
    <Page open={open} close={close} title={tr('Privatnost')}>
      <Text style={f.note}>{say(sr ? `Poslednja izmena: ${DATE.sr}` : `Last changed: ${DATE.en}`)}</Text>
      {POLICY[sr ? 'sr' : 'en'].map(q => <View key={q.h}><Text style={f.h} accessibilityRole="header">{say(q.h)}</Text>{q.p.map(t => <Text key={t} style={[f.text, { marginTop: 10 }]}>{say(t)}</Text>)}</View>)}
      <View style={f.row}><Btn label={tr('Pitanja i zahtevi')} onPress={() => { Linking.openURL(ISSUES).catch(() => {}); }} /></View>
    </Page>);
}
