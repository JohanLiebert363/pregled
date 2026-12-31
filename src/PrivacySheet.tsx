import { Linking, Text, View } from 'react-native';
import { cyrillic, lang, tr } from './i18n';
import { Btn, f, Page } from './Page';
import { DATE, ISSUES, type Part, POLICY } from './privatnost';
import type { Settings } from './store';
import { TERMS, TERMS_DATE, TERMS_READY } from './uslovi';
import { Toggle } from './ui';

/** Tekst postoji na srpskom i engleskom. Uz nemački i mađarski prikazuje se engleski. */
function Tekst({ date, text }: { date: { sr: string; en: string }; text: { sr: Part[]; en: Part[] } }) {
  const l = lang(), sr = l === 'sr' || l === 'sr-Cyrl', say = l === 'sr-Cyrl' ? (t: string) => t.split(/(https:\S+)/).map(q => (q.startsWith('https:') ? q : cyrillic(q))).join('') : (t: string) => t;
  return <><Text style={f.note}>{say(sr ? `Poslednja izmena: ${date.sr}` : `Last changed: ${date.en}`)}</Text>
    {text[sr ? 'sr' : 'en'].map(q => <View key={q.h}><Text style={f.h} accessibilityRole="header">{say(q.h)}</Text>{q.p.map(t => <Text key={t} style={[f.text, { marginTop: 10 }]}>{say(t)}</Text>)}</View>)}</>;
}
const Pitanja = () => <View style={f.row}><Btn label={tr('Pitanja i zahtevi')} onPress={() => { Linking.openURL(ISSUES).catch(() => {}); }} /></View>;
export function PrivacySheet({ open, close, value, set, terms }: { open: boolean; close: () => void; value: Settings; set: (f: (s: Settings) => Settings) => void; terms: () => void }) {
  return (
    <Page open={open} close={close} title={tr('Privatnost')}>
      <Tekst date={DATE} text={POLICY} />
      <View style={[f.between, { marginTop: 32 }]}><Text style={f.text}>{tr('Šalji prijave grešaka')}</Text><Toggle label={tr('Šalji prijave grešaka')} value={value.greske} onChange={greske => set(s => ({ ...s, greske }))} /></View>
      <Text style={f.note}>{tr('Samo opis greške, verzija aplikacije i model telefona. Bez tvojih podataka.')}</Text>
      {TERMS_READY && <View style={f.row}><Btn label={tr('Uslovi korišćenja')} onPress={terms} /></View>}
      <Pitanja />
    </Page>);
}
export function UsloviSheet({ open, close }: { open: boolean; close: () => void }) {
  return <Page open={open} close={close} title={tr('Uslovi korišćenja')}><Tekst date={TERMS_DATE} text={TERMS} /><Pitanja /></Page>;
}
