// Brojila: upiši stanje, a potrošnja se sama izračuna.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { dayKey } from './brief';
import { addRead, change, cost, type Meter, type Meters, num, READY, readValue, since, uses } from './brojila';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Fill } from './motion';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { type Currency, money, readAmount } from './racuni';
import { C, F, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Chip, Heading, s } from './ui';

export function BrojilaSheet({ open, close, now, value, set, cur, remind }: { open: boolean; close: () => void; now: Date; value: Meters; set: (f: (v: Meters) => Meters) => void; cur: Currency; /** Obaveza svakog meseca. */ remind: (title: string) => void }) {
  const [at, setAt] = useState<string>(), [price, setPrice] = useState<string>(), m = value.list.find(q => q.id === at), edit = (id: string, f: (m: Meter) => Meter) => set(v => ({ list: v.list.map(q => (q.id === id ? f(q) : q)) }));
  useEffect(() => { if (!open) { setAt(undefined); setPrice(undefined); } }, [open]);
  const back = () => { setAt(undefined); setPrice(undefined); };
  if (m) {
    const u = uses(m), last = u.at(-1), diff = change(m), pay = cost(m), row = u.slice(-8), most = Math.max(1e-9, ...row.map(q => q.month)), now0 = m.reads.at(-1);
    return (
      <Page key="jedno" open={open} close={back} title={m.name}>
        <AddBar key={m.id} label={tr('Novo stanje')} hint={now0 ? tr`Upiši: ${num(now0.v)} ili više` : tr('Upiši brojke sa brojila')} tip={tr('Upiši samo brojke, na primer: 12345.')} onAdd={t => { const v = readValue(t); if (v === null) return false; const next = addRead(m, v, dayKey(new Date())); if (!next) { toast(tr`Manje je od prethodnog stanja, ${num(now0!.v)}.`); return true; } edit(m.id, () => next); return true; }} />
        {last ? <Card key="potrosnja"><Text style={s.sub}>{tr('Mesečno, po poslednjem stanju')}</Text><Text style={x.big}>{`${num(last.month)} ${m.unit}`}</Text>
          {pay !== null && <Text style={s.text}>{tr`Oko ${money(Math.round(pay), m.cur ?? cur)} mesečno`}</Text>}
          {diff !== null && Math.abs(diff) >= 1 && <Text style={[s.text, { color: diff > 0 ? C.warn : C.good }]}>{diff > 0 ? tr`${diff}% više nego ranije` : tr`${-diff}% manje nego ranije`}</Text>}
          {row.length > 1 && <View style={x.chart} accessible accessibilityLabel={row.map(q => `${dayMonth(q.to)}: ${num(q.month)}`).join(', ')}>{row.map(q => <View key={q.to} style={x.col}><Text style={x.tiny}>{num(Math.round(q.month))}</Text><Fill style={x.bar} part={q.month / most} tall={70} /></View>)}</View>}</Card>
          : <Card key="prvo"><Text style={s.text}>{now0 ? tr('Upiši stanje opet za koju nedelju, pa se vidi potrošnja.') : tr('Upiši brojke koje sada pišu na brojilu.')}</Text></Card>}
        <View key="cena"><Field label={tr`Cena za 1 ${m.unit}`} value={price ?? (m.price ? `${m.price}`.replace('.', ',') : '')} onChangeText={t => { setPrice(t); const n = readAmount(t); edit(m.id, q => ({ ...q, price: n, cur: n ? q.cur ?? cur : q.cur })); }} keyboardType="decimal-pad" maxLength={10} placeholder={tr('Ne mora, piše na računu')} /></View>
        {m.reads.length > 0 && <View key="stanja"><Heading title={tr('Stanja')} /><Card>{m.reads.slice(-24).reverse().map(r => { const q = u.find(k => k.to === r.d); return <View key={r.d} style={x.row}><View style={{ flex: 1 }}><Text style={s.itemText}>{num(r.v)}</Text><Text style={s.sub}>{[`${dayMonth(r.d)} ${r.d.slice(0, 4)}`, q && `+${num(q.n)} ${m.unit}`].filter(Boolean).join(', ')}</Text></View><Pressable style={s.hit} onPress={() => { edit(m.id, k => ({ ...k, reads: k.reads.filter(w => w.d !== r.d) })); toastUndo(tr`Obrisano: ${num(r.v)}`, () => edit(m.id, k => addRead(k, r.v, r.d) ?? k)); }} accessibilityRole="button" accessibilityLabel={tr`Obriši: ${num(r.v)}`}><Icon name="zatvori" size={18} color={C.soft} /></Pressable></View>; })}</Card></View>}
        <View key="dugmad" style={f.row}><Btn label={tr('Podseti svakog meseca')} onPress={() => remind(tr`Upiši stanje: ${m.name}`)} /><Btn red label={tr('Obriši brojilo')} onPress={() => { set(v => ({ list: v.list.filter(q => q.id !== m.id) })); back(); toastUndo(tr`Obrisano: ${m.name}`, () => set(v => ({ list: [...v.list, m] }))); }} /></View>
      </Page>);
  }
  const left = READY.filter(([n]) => !value.list.some(q => q.name === tr(n)));
  return (
    <Page key="sva" open={open} close={close} title={tr('Brojila')}>
      {value.list.length > 0 ? <Card key="lista">{value.list.map(q => { const u = uses(q).at(-1), d = since(q, now); return <Pressable key={q.id} onPress={() => setAt(q.id)} style={x.row} accessibilityRole="button"><View style={{ flex: 1 }}><Text style={s.title}>{q.name}</Text><Text style={s.sub}>{[u && tr`${num(u.month)} ${q.unit} mesečno`, d === null ? tr('Nema stanja') : d === 0 ? tr('upisano danas') : tr`upisano pre ${plural(d, 'dan', 'dana', 'dana')}`].filter(Boolean).join(', ')}</Text></View><Icon name="strelica" size={18} color={C.soft} /></Pressable>; })}</Card>
        : <Card key="prazno"><Text style={s.text}>{tr('Upiši stanje jednom mesečno i vidi koliko se stvarno troši, pre nego što stigne račun.')}</Text></Card>}
      {left.length > 0 && <View key="novo"><Heading title={tr('Dodaj brojilo')} /><View style={[x.wrap, { marginTop: 10 }]}>{left.map(([n, unit]) => <Chip key={n} label={tr(n)} on={false} onPress={() => { const id = `${Date.now()}`; set(v => ({ list: [...v.list, { id, name: tr(n), unit, reads: [] }] })); setAt(id); }} />)}</View></View>}
      <Text key="nota" style={f.note}>{tr('Iznos je okviran, bez taksi i fiksnih stavki sa računa. Ostaje na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ big: { color: C.text, fontFamily: F.head, fontSize: 30, lineHeight: 40 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingVertical: 4 }, chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 16, minHeight: 96 }, col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' }, tiny: { color: C.soft, fontFamily: F.body, fontSize: 13, lineHeight: 18, marginBottom: 4 }, bar: { width: '100%', maxWidth: 34, borderRadius: 8, backgroundColor: C.accent } }));
