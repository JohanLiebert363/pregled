// QR kod za Wi-Fi, kontakt, vezu ili tekst. Gost skenira i povezan je, bez diktiranja lozinke.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { tr } from './i18n';
import { Icon } from './icons';
import { type Codes, contactText, linkText, qr, wifiText } from './kodovi';
import { KodSlika } from './KodSlika';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { C, sheet } from './theme';
import { toastUndo } from './toast';
import { Card, Chip, Heading, s } from './ui';

type Kind = Codes['list'][number]['kind'];
const KINDS: [Kind, string][] = [['wifi', 'Wi-Fi'], ['kontakt', 'Kontakt'], ['tekst', 'Veza ili tekst']], HELP: Record<Kind, string> = { wifi: 'Gost uperi kameru u kod i telefon ponudi da se poveže.', kontakt: 'Ko skenira, dobija ime i broj spremne za imenik.', tekst: 'Veza se otvara kad se skenira, a tekst se prikaže.' };
export function QrSheet({ open, close, value, set }: { open: boolean; close: () => void; value: Codes; set: (f: (v: Codes) => Codes) => void }) {
  const [kind, setKind] = useState<Kind>('wifi'), [a, setA] = useState(''), [b, setB] = useState(''), [at, setAt] = useState<string>(), c = value.list.find(q => q.id === at);
  useEffect(() => { if (!open) { setAt(undefined); setA(''); setB(''); setKind('wifi'); } }, [open]);
  if (c) return (
    <Page key="kod" open={open} close={() => setAt(undefined)} title={c.title}>
      <KodSlika text={c.text} square /><Text style={f.note}>{tr(HELP[c.kind])}</Text>
      <View style={f.row}><Btn red label={tr('Obriši')} onPress={() => { set(v => ({ list: v.list.filter(q => q.id !== c.id) })); setAt(undefined); toastUndo(tr`Obrisano: ${c.title}`, () => set(v => ({ list: [...v.list, c] }))); }} /></View>
    </Page>);
  const text = !a.trim() || (kind === 'kontakt' && !b.trim()) ? '' : kind === 'wifi' ? wifiText(a, b) : kind === 'kontakt' ? contactText(a, b) : linkText(a), fits = !!text && !!qr(text), pick = (k: Kind) => { setKind(k); setA(''); setB(''); };
  return (
    <Page key="nov" open={open} close={close} title={tr('QR kod')}>
      <View style={x.wrap}>{KINDS.map(([k, n]) => <Chip key={k} label={tr(n)} on={kind === k} onPress={() => pick(k)} />)}</View>
      {kind === 'wifi' ? <View key="wifi"><Field label={tr('Ime mreže')} value={a} onChangeText={setA} maxLength={32} autoCapitalize="none" autoCorrect={false} /><Field label={tr('Lozinka mreže')} value={b} onChangeText={setB} maxLength={63} autoCapitalize="none" autoCorrect={false} />{b.length > 0 && b.length < 8 && <Text style={[f.note, { color: C.warn }]}>{tr('Lozinka za Wi-Fi ima bar 8 znakova.')}</Text>}</View>
        : kind === 'kontakt' ? <View key="kontakt"><Field label={tr('Ime i prezime')} value={a} onChangeText={setA} maxLength={80} /><Field label={tr('Telefon#broj')} value={b} onChangeText={setB} maxLength={30} keyboardType="phone-pad" /></View>
          : <View key="tekst"><Field label={tr('Veza ili tekst')} value={a} onChangeText={setA} maxLength={600} tall autoCapitalize="none" /></View>}
      {fits ? <View key="slika" style={{ marginTop: 20 }}><KodSlika text={text} square /><Text style={f.note}>{tr(HELP[kind])}</Text>
        {!value.list.some(q => q.text === text) && <View style={f.row}><Btn label={tr('Sačuvaj za kasnije')} onPress={() => { const id = `${Date.now()}`; set(v => ({ list: [...v.list, { id, kind, text, title: a.trim().replace(/\s+/g, ' ').slice(0, 40) }].slice(-40) })); setAt(id); setA(''); setB(''); }} /></View>}</View>
        : text ? <Text key="dug" style={[f.note, { color: C.warn }]}>{tr('Ovo je predugačko za jedan kod.')}</Text> : null}
      {value.list.length > 0 && <View key="lista"><Heading title={tr('Sačuvani kodovi')} /><Card>{value.list.map(q => <Pressable key={q.id} onPress={() => setAt(q.id)} style={x.row} accessibilityRole="button"><View style={{ flex: 1 }}><Text style={s.title}>{q.title}</Text><Text style={s.sub}>{tr(KINDS.find(k => k[0] === q.kind)![1])}</Text></View><Icon name="strelica" size={18} color={C.soft} /></Pressable>)}</Card></View>}
      <Text key="nota" style={f.note}>{tr('Kod se crta na telefonu i ne ide na internet.')}</Text>
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60 } }));
