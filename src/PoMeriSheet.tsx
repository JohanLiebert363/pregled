// Po meri: šta ti je važno, kojim tempom, pa predlog koji se uključi jednim dodirom. Otvara se samo iz alata.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { readNumber, show } from './ciljevi';
import { tr } from './i18n';
import { Icon } from './icons';
import { f, Field, Page } from './Page';
import { type Offer, offers, type Pace, PACES, type Wish, WISHES } from './pomeri';
import { Pressable } from './press';
import { C, sheet } from './theme';
import { Card, Check, Chip, s } from './ui';

export function PoMeriSheet({ open, close, apply, cur }: { open: boolean; close: () => void; apply: (l: Offer[]) => void; cur: string }) {
  const [at, setAt] = useState(1), [wish, setWish] = useState<Wish[]>([]), [pace, setPace] = useState<Pace>('redovno'), [earn, setEarn] = useState(''), [off, setOff] = useState<string[]>([]); useEffect(() => { if (open) { setAt(1); setWish([]); setOff([]); setEarn(''); } }, [open]);
  const list = offers(wish, pace, readNumber(earn), cur), on = list.filter(o => !off.includes(o.id)), text = (o: Offer) => tr(o.text).replace('{0}', o.do === 'navika' ? tr(o.title) : o.do === 'cilj' ? `${show(o.goal.target)} ${o.goal.unit}` : `${o.n}`);
  const next = at === 1 ? { label: tr('Dalje'), go: () => { if (wish.length) setAt(2); } } : at === 2 ? { label: tr('Dalje'), go: () => setAt(3) } : { label: on.length ? tr`Uključi (${on.length})` : tr('Zatvori'), go: () => { if (on.length) apply(on); close(); } };
  return (
    <Page open={open} close={close} title={at === 1 ? tr('Šta ti je važno?') : at === 2 ? tr('Kojim tempom?') : tr('Predlog za tebe')} steps={{ at, of: 3, back: at > 1 ? () => setAt(at - 1) : undefined, out: { label: tr('Zatvori'), go: close }, next }}>
      {at === 1 ? <View key="1"><Text style={f.text}>{tr('Izaberi koliko hoćeš. Ništa se ne uključuje dok ne potvrdiš.')}</Text><View style={x.wrap}>{(Object.keys(WISHES) as Wish[]).map(w => <Chip key={w} label={tr(WISHES[w])} on={wish.includes(w)} onPress={() => setWish(l => (l.includes(w) ? l.filter(q => q !== w) : [...l, w]))} />)}</View></View>
        : at === 2 ? <View key="2">{PACES.map(([k, l, t]) => <Pressable key={k} onPress={() => setPace(k)} style={[x.pace, pace === k && { borderColor: C.accent }]} accessibilityRole="radio" accessibilityState={{ checked: pace === k }}><View style={{ flex: 1 }}><Text style={s.title}>{tr(l)}</Text><Text style={s.text}>{tr(t)}</Text></View>{pace === k && <Icon name="kvaka" color={C.accent} />}</Pressable>)}{wish.includes('zarada') && <Field label={tr`Koliko hoćeš da zaradiš mesečno, ${cur}`} value={earn} onChangeText={setEarn} keyboardType="numbers-and-punctuation" maxLength={14} />}</View>
          : <View key="3"><Card>{list.map(o => { const yes = !off.includes(o.id); return <Pressable key={o.id} onPress={() => setOff(l => (yes ? [...l, o.id] : l.filter(q => q !== o.id)))} style={x.row} accessibilityRole="checkbox" accessibilityState={{ checked: yes }} accessibilityLabel={text(o)}><Icon name={o.icon} color={C.accent} /><Text style={[s.itemText, { flex: 1 }]}>{text(o)}</Text><Check on={yes} /></Pressable>; })}{!list.length && <Text key="prazno" style={s.note}>{tr('Vrati se i izaberi bar jednu stvar.')}</Text>}</Card><Text style={f.note}>{tr('Sve možeš kasnije da promeniš. Odgovori se ne čuvaju i nikome se ne šalju.')}</Text></View>}
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 18 }, pace: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 76, borderRadius: 24, borderWidth: 2, borderColor: 'transparent', backgroundColor: C.raised, paddingHorizontal: 18, paddingVertical: 12, marginTop: 10 }, row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 58 } }));
