// Ostava: šta je u frižideru i šta treba potrošiti prvo.
import { Text, View } from 'react-native';
import { dayKey } from './brief';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { addFood, byDate, type Food, type Pantry, parseFood, useUp } from './ostava';
import { Btn, f, Page } from './Page';
import { C, F, sheet } from './theme';
import { toastUndo } from './toast';
import { AddBar, Card, Heading, s } from './ui';

const SOON = '#FFC22E';
export function OstavaSheet({ open, close, now, value, set, shop }: { open: boolean; close: () => void; now: Date; value: Pantry; set: (f: (v: Pantry) => Pantry) => void; /** Stavlja na spisak za kupovinu i vraća kako da se poništi. */ shop: (title: string) => () => void }) {
  const rows = byDate(value, now), first = rows.filter(q => q.left !== null && q.left <= 3), rest = rows.filter(q => q.left === null || q.left > 3), log = value.log[dayKey(now).slice(0, 7)];
  const say = (q: Food, n: number | null) => (n === null ? tr('Bez roka') : n < 0 ? tr`Isteklo pre ${plural(-n, 'dan', 'dana', 'dana')}` : n === 0 ? tr('Poslednji dan je danas') : tr`Još ${plural(n, 'dan', 'dana', 'dana')}, do ${dayMonth(q.until!)}`);
  const end = (q: Food, how: 'ok' | 'bad') => { const was = value; set(v => useUp(v, q.id, how, new Date())); toastUndo(how === 'ok' ? tr`Potrošeno: ${q.title}` : tr`Bačeno: ${q.title}`, () => set(() => was)); };
  const again = (q: Food) => { const was = value, undo = shop(q.title); set(v => useUp(v, q.id, 'ok', new Date())); toastUndo(tr`Potrošeno i na spisku za kupovinu: ${q.title}`, () => { undo(); set(() => was); }); };
  const row = ({ q, left }: { q: Food; left: number | null }) => <View key={q.id} style={x.item}><Text style={s.itemText}>{q.title}</Text><Text style={[s.sub, left !== null && left <= 3 && { color: left < 0 ? C.red : SOON }]}>{say(q, left)}</Text><View style={x.acts}><Btn inset label={tr('Potrošeno')} onPress={() => end(q, 'ok')} /><Btn inset label={tr('Kupi opet')} onPress={() => again(q)} /><Btn inset red label={tr('Bačeno')} onPress={() => end(q, 'bad')} /></View></View>;
  return (
    <Page open={open} close={close} title={tr('Ostava')}>
      <AddBar key="dodaj" label={tr('Nova namirnica')} hint={tr('Dodaj: mleko do petka')} onAdd={t => { const q = parseFood(t, new Date()); if (!q) return false; set(v => addFood(v, q, `${Date.now()}`)); return true; }} />
      {first.length > 0 && <View key="prvo"><Heading title={tr('Potroši prvo')} /><Card>{first.map(row)}</Card></View>}
      {rest.length > 0 && <View key="ostalo"><Heading title={tr('U ostavi')} /><Card>{rest.map(row)}</Card></View>}
      {!rows.length && <Card key="prazno"><Text style={s.text}>{tr('Upiši šta je u frižideru i do kada traje. Dva dana pre roka stiže podsetnik, pa se manje baca.')}</Text></Card>}
      {!!log && <Card key="mesec"><Text style={s.sub}>{tr('Ovog meseca')}</Text><Text style={x.big}>{tr`Potrošeno ${log.ok}, bačeno ${log.bad}`}</Text></Card>}
      <Text key="nota" style={f.note}>{tr('Ostaje na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ item: { paddingVertical: 10 }, acts: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }, big: { color: C.text, fontFamily: F.head, fontSize: 20, lineHeight: 28 } }));
