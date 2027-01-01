// Pokloni: ideje po ljudima, uz datum iz „Datuma”.
import { Text, View } from 'react-native';
import { type Special, inDays } from './dates';
import { tr } from './i18n';
import { Icon } from './icons';
import { f, Page } from './Page';
import { addGift, type Gift, type Gifts, parseGift, people, step } from './pokloni';
import { Pressable } from './press';
import { type Currency, CURRENCIES, money } from './racuni';
import { C, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Chip, s } from './ui';

const STATE: Record<'ideja' | 'kupljen' | 'dat', string> = { ideja: 'Ideja', kupljen: 'Kupljen', dat: 'Dat' };
export function PokloniSheet({ open, close, now, value, set, dates, cur, goDates }: { open: boolean; close: () => void; now: Date; value: Gifts; set: (f: (v: Gifts) => Gifts) => void; dates: Special[]; cur: Currency; goDates: () => void }) {
  const list = people(value, dates, now), sums = CURRENCIES.map(c => ({ c, n: value.list.filter(g => g.cur === c && (g.got === 'kupljen' || (g.got === 'dat' && g.y === now.getFullYear()))).reduce((a, g) => a + (g.sum ?? 0), 0) })).filter(q => q.n);
  const add = (q: string) => { const g = parseGift(q, cur); if (!g) { toast(tr('Prvo ime, pa dve tačke, pa poklon.')); return false; } set(v => addGift(v, g, new Date())); return true; };
  const row = (g: Gift) => <View key={g.id} style={x.row}><View style={{ flex: 1 }}><Text style={[s.itemText, g.got === 'dat' && { color: C.soft }]}>{g.what}</Text>{(!!g.sum || !!g.y) && <Text style={s.sub}>{[g.sum && money(g.sum, g.cur ?? cur), g.y && `${g.y}.`].filter(Boolean).join(', ')}</Text>}</View>
    <Chip raised label={tr(STATE[g.got ?? 'ideja'])} on={g.got === 'kupljen'} onPress={() => set(v => step(v, g.id, now))} />
    <Pressable hitSlop={10} onPress={() => { const was = value; set(v => ({ list: v.list.filter(q => q.id !== g.id) })); toastUndo(tr`Obrisano: ${g.what}`, () => set(() => was)); }} accessibilityRole="button" accessibilityLabel={tr`Obriši ${g.what}`}><Icon name="zatvori" size={18} color={C.soft} /></Pressable></View>;
  return (
    <Page open={open} close={close} title={tr('Pokloni')}>
      <AddBar key="upis" label={tr('Nova ideja za poklon')} hint={tr('Ana: crveni šal 2000')} onAdd={add} />
      {list.map(p => <Card key={p.who}><Text style={s.title}>{p.who}</Text>{p.next ? <Text style={[s.sub, p.next.days <= 14 && { color: C.warn }]}>{`${p.next.title}, ${inDays(p.next.days)}`}</Text> : <Pressable onPress={goDates} hitSlop={8} accessibilityRole="button"><Text style={[s.sub, { color: C.accent }]}>{tr('Dodaj rođendan u Datume')}</Text></Pressable>}{p.list.map(row)}</Card>)}
      {!list.length && <Card key="prazno"><Text style={s.text}>{tr('Kad neko pomene šta bi voleo, upiši to ovde. Pred rođendan će te ideja sačekati.')}</Text></Card>}
      {sums.length > 0 && <Card key="zbir"><Text style={s.sub}>{tr('Za poklone ove godine')}</Text><Text style={s.title}>{sums.map(q => money(q.n, q.c)).join(' + ')}</Text></Card>}
      <Text key="nota" style={f.note}>{tr('Dodirni „Ideja” kad kupiš poklon, pa još jednom kad ga daš. Podsetnik stiže deset dana ranije. Ostaje na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60 } }));
