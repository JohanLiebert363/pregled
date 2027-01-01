// Uporedi cene: upiši pakovanja iz prodavnice i vidi koje je stvarno jeftinije.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { tr } from './i18n';
import { Icon } from './icons';
import { f, Page } from './Page';
import { Pressable } from './press';
import { type Currency, money } from './racuni';
import { C, sheet } from './theme';
import { toast } from './toast';
import { AddBar, Card, Heading, s } from './ui';
import { type Pack, ranked, readPack } from './uporedi';

const PER: Record<Pack['unit'], () => string> = { kg: () => tr('Po kilogramu'), l: () => tr('Po litru'), kom: () => tr('Po komadu') };
export function UporediSheet({ open, close, cur }: { open: boolean; close: () => void; cur: Currency }) {
  const [list, setList] = useState<Pack[]>([]), groups = ranked(list); useEffect(() => { if (open) setList([]); }, [open]);
  const cent = (n: number) => money(n >= 1000 ? Math.round(n) : Math.round(n * 100) / 100, cur);
  return (
    <Page open={open} close={close} title={tr('Uporedi cene')}>
      <View key="unos"><AddBar label={tr('Količina i cena')} hint={tr('Upiši: 500 g 250')} tip={tr('Upiši količinu i cenu, na primer: 500 g 250.')} onAdd={t => { const p = readPack(t); if (!p) return false; if (list.length >= 12) { toast(tr('Najviše dvanaest pakovanja odjednom.')); return false; } setList(l => [...l, p]); return true; }} /></View>
      {!list.length && <Card key="opis"><Text style={s.text}>{tr('Upiši bar dva pakovanja, jedno po jedno. Može i „6x0,33 l 420” ili „10 kom 320”.')}</Text></Card>}
      {groups.map(g => <View key={g.unit}><Heading title={PER[g.unit]()} /><Card>{g.list.map(p => <View key={p.i} style={x.row}><View style={{ flex: 1 }}><Text style={[s.title, p.best && { color: C.accent }]}>{cent(p.per)}</Text><Text style={s.sub}>{`${p.text}, ${money(p.price, cur)}`}</Text></View>
        <Text style={[s.sub, { textAlign: 'right', flexShrink: 1 }, p.best && { color: C.accent }]}>{p.best ? tr('najjeftinije') : g.list.length > 1 ? `${tr`${p.over}% skuplje`}\n${tr`doplata ${cent(p.loss)}`}` : tr('dodaj još jedno')}</Text>
        <Pressable hitSlop={10} onPress={() => setList(l => l.filter((_, i) => i !== p.i))} accessibilityRole="button" accessibilityLabel={tr`Obriši ${p.text}`}><Icon name="zatvori" size={18} color={C.soft} /></Pressable></View>)}</Card></View>)}
      {groups.length > 1 && <Text key="nota" style={f.note}>{tr('Kilogram, litar i komad ne mogu da se porede, pa su odvojeni.')}</Text>}
    </Page>);
}
const x = sheet(() => ({ row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, paddingVertical: 6 } }));
