// Pretraga: jedno polje za sve što je upisano. Dodir na nađeno otvara baš tu stavku.
import { useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { f, Field, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { Card, Heading, s } from './ui';
import { Icon } from './icons';
import { tr } from './i18n';
import { type Hit, NAMES, type Pile, search } from './trazi';

export function TraziSheet({ open, close, pile, pick }: { open: boolean; close: () => void; pile: Pile; pick: (h: Hit) => void }) {
  const [q, setQ] = useState('');
  useEffect(() => { if (open) setQ(''); }, [open]);
  const found = useMemo(() => (open ? search(pile, q) : []), [open, pile, q]);
  return (
    <Page open={open} close={close} title={tr('Pretraga')}>
      <Field label={tr('Šta tražiš')} value={q} onChangeText={setQ} autoFocus autoCorrect={false} returnKeyType="search" maxLength={60} placeholder={tr('Na primer: zubar')} />
      <View>{found.map(g => <View key={g.kind}><Heading title={tr(NAMES[g.kind])} /><Card>{g.hits.map(h => (
        <Pressable key={h.id} style={x.row} onPress={() => pick(h)} accessibilityRole="button"><View style={{ flex: 1 }}><Text style={x.title} numberOfLines={2}>{h.title}</Text>{!!h.sub && <Text style={s.sub} numberOfLines={1}>{h.sub}</Text>}</View><Icon name="strelica" size={18} color={C.soft} /></Pressable>))}
        {g.more > 0 && <Text style={s.note}>{tr`Još ${g.more}. Dopiši reč da suziš pretragu.`}</Text>}</Card></View>)}</View>
      <Text style={f.note} accessibilityLiveRegion="polite">{q.trim().length < 2 ? tr('Traži kroz obaveze, kalendar, beleške, datume, kupovinu, račune, troškove, navike i dnevnik. Sve ostaje na telefonu.') : found.length ? '' : tr('Ništa nije nađeno. Probaj kraću reč.')}</Text>
    </Page>);
}
const x = sheet(() => ({ row: { flexDirection: 'row', alignItems: 'center', minHeight: 56, gap: 12, paddingVertical: 6 }, title: { color: C.text, fontFamily: F.body, fontSize: 17, lineHeight: 23 } }));
