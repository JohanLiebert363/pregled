// Lista želja: čeka izabran broj dana, pa pita da li je još potrebno.
import { Text, View } from 'react-native';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Fill } from './motion';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { type Currency, money } from './racuni';
import { C, F, sheet } from './theme';
import { toastUndo } from './toast';
import { AddBar, Card, Chip, Heading, Lime, s } from './ui';
import { addWish, decide, kept, open as waiting, parseWish, WAITS, type Wish, type Wishes } from './zelje';

export function ZeljeSheet({ open, close, now, value, set, cur, buy }: { open: boolean; close: () => void; now: Date; value: Wishes; set: (f: (v: Wishes) => Wishes) => void; cur: Currency; /** Upisuje trošak i vraća kako da se poništi. */ buy: (w: Wish) => () => void }) {
  const rows = waiting(value, now), past = value.list.filter(w => w.end).reverse().slice(0, 30), saved = kept(value), price = (w: Wish) => (w.sum && w.cur ? money(w.sum, w.cur) : '');
  const end = (w: Wish, how: 'kupljeno' | 'ne') => { const was = value, undo = how === 'kupljeno' && w.sum ? buy(w) : () => {}; set(v => decide(v, w.id, how, new Date())); toastUndo(how === 'ne' ? tr`Prošlo je: ${w.title}` : w.sum ? tr`Kupljeno i upisano u troškove: ${w.title}` : tr`Kupljeno: ${w.title}`, () => { undo(); set(() => was); }); };
  return (
    <Page open={open} close={close} title={tr('Lista želja')}>
      <AddBar key="dodaj" label={tr('Nova želja')} hint={tr('Dodaj: slušalice 15000 din')} onAdd={q => { const w = parseWish(q, cur); if (!w) return false; set(v => addWish(v, w, new Date())); return true; }} />
      {saved.length > 0 && <Card key="zbir"><Text style={s.sub}>{tr('Nije potrošeno, jer je želja prošla')}</Text>{saved.map(q => <Text key={q.cur} style={x.big}>{money(q.n, q.cur)}</Text>)}</Card>}
      {rows.map(({ w, left }) => <Card key={w.id}><View style={x.top}><Text style={[s.title, { flex: 1 }]}>{w.title}</Text><Text style={x.sum}>{price(w)}</Text></View>
        {left > 0 ? <><Text style={s.sub}>{tr`Odluka za ${plural(left, 'dan', 'dana', 'dana')}`}</Text><View style={x.track}><Fill style={x.fill} part={1 - left / w.wait} /></View></> : <Text style={s.text}>{tr('Prošlo je dovoljno vremena. Da li ti još treba?')}</Text>}
        <View style={f.row}>{left > 0 ? <Btn inset label={tr('Ipak ne treba')} onPress={() => end(w, 'ne')} /> : <><Lime label={tr('Ne treba')} onPress={() => end(w, 'ne')} /></>}<Btn inset label={tr('Kupljeno')} onPress={() => end(w, 'kupljeno')} /></View></Card>)}
      {!value.list.length && <Card key="prazno"><Text style={s.text}>{tr('Upiši ono što bi odmah da kupiš i sačekaj. Ako ti i posle toga treba, kupi bez griže savesti.')}</Text></Card>}
      <View key="cekanje"><Text style={f.label}>{tr('Koliko nove želje čekaju')}</Text><View style={x.wrap}>{WAITS.map(n => <Chip key={n} label={plural(n, 'dan', 'dana', 'dana')} on={n === value.wait} onPress={() => set(v => ({ ...v, wait: n }))} />)}</View></View>
      {past.length > 0 && <View key="proslo"><Heading title={tr('Odlučeno')} /><Card>{past.map(w => <View key={w.id} style={x.row}><View style={{ flex: 1 }}><Text style={s.itemText}>{w.title}</Text><Text style={s.sub}>{[w.end!.how === 'ne' ? tr('Nije kupljeno') : tr('Kupljeno'), dayMonth(w.end!.d), price(w)].filter(Boolean).join(', ')}</Text></View><Pressable onPress={() => set(v => ({ ...v, list: v.list.filter(q => q.id !== w.id) }))} style={s.hit} accessibilityRole="button" accessibilityLabel={`${tr('Obriši')}: ${w.title}`}><Icon name="zatvori" size={16} color={C.soft} /></Pressable></View>)}</Card></View>}
      <Text key="nota" style={f.note}>{tr('Ostaje na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ big: { color: '#5FCFA2', fontFamily: F.head, fontSize: 28, lineHeight: 36 }, top: { flexDirection: 'row', alignItems: 'center', gap: 12 }, sum: { color: C.accent, fontFamily: F.head, fontSize: 17 }, track: { height: 8, borderRadius: 4, backgroundColor: C.high, overflow: 'hidden', marginTop: 10 }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60 } }));
