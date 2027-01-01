// Pretplate: godišnja cena i šta može da se otkaže.
import { Text, View } from 'react-native';
import { dayMonth } from './dates';
import { tr } from './i18n';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { cancelOn, look, perYear, setFixed, setUse, type Subs, type Use, USES } from './pretplate';
import { type Bill, type Currency, money } from './racuni';
import { C, F, sheet } from './theme';
import { Card, Chip, Heading, Lime, s } from './ui';

export function PretplateSheet({ open, close, now, bills, value, set, task, add }: { open: boolean; close: () => void; now: Date; bills: Bill[]; value: Subs; set: (f: (v: Subs) => Subs) => void; task: (title: string, day: string) => void; /** Otvara račune. */ add: () => void }) {
  const q = look(bills, value), cash = (l: { cur: Currency; n: number }[]) => l.map(m => money(m.n, m.cur)).join(' + '), month = (b: Bill) => money(Math.round((perYear(b) / 12) * 100) / 100, b.cur);
  return (
    <Page open={open} close={close} title={tr('Pretplate')}>
      {q.all.length > 0 && <Card key="zbir"><Text style={s.sub}>{tr('Godišnje odlazi')}</Text>{q.all.map(m => <Text key={m.cur} style={x.big}>{money(m.n, m.cur)}</Text>)}{q.save.length > 0 && <Text style={x.save}>{tr`Bez onoga što ne koristiš ostaje ti ${cash(q.save)} godišnje.`}</Text>}</Card>}
      {q.rows.map(b => <Card key={b.id}><View style={x.top}><Text style={[s.title, { flex: 1 }]}>{b.title}</Text><Text style={x.sum}>{b.amount ? money(perYear(b), b.cur) : tr('Bez iznosa')}</Text></View><Text style={s.sub}>{[b.amount ? tr`${month(b)} mesečno` : '', tr`naplata ${dayMonth(b.due)}`].filter(Boolean).join(', ')}</Text>
        <Text style={[s.sub, { marginTop: 12, marginBottom: 8 }]}>{tr('Koliko je koristiš?')}</Text><View style={x.wrap}>{(Object.keys(USES) as Use[]).map(u => <Chip raised key={u} label={tr(USES[u])} on={value.use[b.id] === u} onPress={() => set(v => setUse(v, b.id, u))} />)}</View>
        {value.use[b.id] === 'ne' && <View style={f.row}><Lime label={tr('Podseti me da otkažem')} onPress={() => task(tr`Otkaži: ${b.title}`, cancelOn(b, now))} /></View>}
        <Pressable onPress={() => set(v => setFixed(v, b.id))} style={f.link} accessibilityRole="button"><Text style={f.btnText}>{tr('Ovo ne mogu da otkažem')}</Text></Pressable></Card>)}
      {q.fixed.length > 0 && <View key="stalni"><Heading title={tr('Stalni troškovi')} /><Card>{q.fixed.map(b => <View key={b.id} style={x.row}><View style={{ flex: 1 }}><Text style={s.itemText}>{b.title}</Text><Text style={s.sub}>{b.amount ? tr`${money(perYear(b), b.cur)} godišnje` : tr('Bez iznosa')}</Text></View><Btn inset label={tr('Vrati')} onPress={() => set(v => setFixed(v, b.id))} /></View>)}</Card></View>}
      {!q.rows.length && !q.fixed.length && <Card key="prazno"><Text style={s.text}>{tr('Upiši račune i pretplate, pa ovde vidi koliko koštaju godišnje i koje se ne isplate.')}</Text></Card>}
      <View key="dodaj" style={f.row}><Btn label={tr('Otvori račune')} onPress={add} /></View>
      <Text key="nota" style={f.note}>{tr('Podsetnik za otkazivanje stoji tri dana pre naplate. Ocene ostaju na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ big: { color: C.text, fontFamily: F.head, fontSize: 30, lineHeight: 38 }, save: { color: '#5FCFA2', fontFamily: F.strong, fontSize: 16, lineHeight: 22, marginTop: 8 }, top: { flexDirection: 'row', alignItems: 'center', gap: 12 }, sum: { color: C.accent, fontFamily: F.head, fontSize: 17 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64 } }));
