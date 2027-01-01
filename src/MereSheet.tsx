// Pretvarač mera: jedan broj, a sve ostale mere odjednom.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { tr } from './i18n';
import { convert, type Group, GROUPS, parseMeasure, pretty } from './mere';
import { f, Field, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { AddBar, Card, Chip, s } from './ui';

export function MereSheet({ open, close }: { open: boolean; close: () => void }) {
  const [g, setG] = useState<Group>('duzina'), [from, setFrom] = useState('km'), [text, setText] = useState('1'), n = parseFloat(text.replace(',', '.')), units = GROUPS[g].units, pick = (k: Group) => { setG(k); setFrom(k === 'duzina' ? 'km' : k === 'tezina' ? 'kg' : k === 'zapremina' ? 'l' : k === 'kuhinja' ? 'šolja' : GROUPS[k].units[0].id); };
  const note = (name: string) => (/^[a-z]/.test(name) || /^[čćžšđ]/.test(name) || /^[CFK]/.test(name) ? tr(name) : name);
  return (
    <Page open={open} close={close} title={tr('Pretvarač mera')}>
      <AddBar key="recenica" label={tr('Mera')} hint={tr('Upiši: 5 milja')} onAdd={t => { const q = parseMeasure(t); if (!q) return false; setG(q.g); setFrom(q.from); setText(String(q.n).replace('.', ',')); return true; }} />
      <View key="vrsta" style={[x.wrap, { marginTop: 14 }]} accessibilityRole="tablist">{(Object.keys(GROUPS) as Group[]).map(k => <Chip key={k} label={tr(GROUPS[k].name)} on={k === g} onPress={() => pick(k)} />)}</View>
      <View key="broj"><Field label={tr`Koliko: ${tr(from)}`} value={text} onChangeText={setText} keyboardType="numbers-and-punctuation" selectTextOnFocus maxLength={12} /></View>
      <Card key={`mere${g}`}>{units.map(u => <Pressable key={u.id} onPress={() => setFrom(u.id)} style={x.row} accessibilityRole="radio" accessibilityState={{ checked: u.id === from }}><View style={{ flex: 1 }}><Text style={[s.itemText, u.id === from && { color: C.accent }]}>{tr(u.id)}</Text><Text style={s.sub}>{note(u.name)}</Text></View><Text style={[x.num, u.id === from && { color: C.accent }]} numberOfLines={1}>{pretty(convert(g, n, from, u.id)) || '–'}</Text></Pressable>)}</Card>
      <Text key="nota" style={f.note}>{tr('Dodirni meru iz koje pretvaraš. Radi i bez interneta.')}</Text>
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58 }, num: { color: C.text, fontFamily: F.head, fontSize: 20, maxWidth: '55%' } }));
