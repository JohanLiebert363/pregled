// Pakovanje: spiskovi za put koji se sami sastave, pa se samo štikliraju.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Fill } from './motion';
import { Btn, f, Field, Page } from './Page';
import { addItem, dropItem, GROUP_ORDER, type Kind, KINDS, MOST_TRIPS, newTrip, packed, tickItem, type Trips, unpack } from './pak';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Check, Chip, Heading, Lime, s } from './ui';

export function PakSheet({ open, close, value, set }: { open: boolean; close: () => void; value: Trips; set: (f: (v: Trips) => Trips) => void }) {
  const [id, setId] = useState<string | null>(null), [form, setForm] = useState(false), [name, setName] = useState(''), [days, setDays] = useState(3), [kinds, setKinds] = useState<Kind[]>([]), one = value.list.find(t => t.id === id);
  useEffect(() => { if (!open) { setId(null); setForm(false); } }, [open]);
  const make = () => { const t = newTrip(name, days, kinds, Date.now()); set(v => ({ list: [...v.list, t].slice(-MOST_TRIPS) })); setId(t.id); setForm(false); setName(''); setKinds([]); };
  const drop = () => { const was = value; setId(null); set(v => ({ list: v.list.filter(t => t.id !== one!.id) })); toastUndo(tr`Obrisano: ${one!.name}`, () => set(() => was)); };
  const ready = (n: number, of: number) => (n === of ? tr('Sve je spakovano') : tr`Spakovano ${n} od ${of}`);
  if (one) { const n = packed(one), of = one.items.length; return (
    <Page open={open} close={() => setId(null)} title={one.name}>
      <AddBar key="dodaj" label={tr('Još nešto za put')} hint={tr('Dodaj: 2 knjige')} onAdd={q => { if (!q.trim()) return false; set(v => addItem(v, one.id, q, Date.now())); return true; }} />
      <Card key="zbir"><Text style={s.title}>{ready(n, of)}</Text><View style={x.track}><Fill style={x.fill} part={of ? n / of : 0} /></View></Card>
      {GROUP_ORDER.filter(g => one.items.some(i => i.g === g)).map(g => <View key={g}><Heading title={tr(g)} /><Card>{one.items.filter(i => i.g === g).map(i => <View key={i.id} style={x.row}><Pressable onPress={() => set(v => tickItem(v, one.id, i.id))} style={x.tick} accessibilityRole="checkbox" accessibilityState={{ checked: !!i.done }} accessibilityLabel={i.t}><Check on={!!i.done} /><Text style={[s.itemText, { flex: 1 }, i.done && x.done]}>{i.t}</Text>{!!i.n && <Text style={x.n}>{`× ${i.n}`}</Text>}</Pressable><Pressable onPress={() => set(v => dropItem(v, one.id, i.id))} style={s.hit} accessibilityRole="button" accessibilityLabel={`${tr('Obriši')}: ${i.t}`}><Icon name="zatvori" size={16} color={C.soft} /></Pressable></View>)}</Card></View>)}
      <View key="dugmad" style={f.row}>{n > 0 && <Btn label={tr('Ponovo za sledeći put')} onPress={() => { set(v => unpack(v, one.id)); toast(tr('Spisak je ponovo prazan.')); }} />}<Btn red label={tr('Obriši spisak')} onPress={drop} /></View>
    </Page>); }
  return (
    <Page open={open} close={form ? () => setForm(false) : close} form={form} title={form ? tr('Nov put') : tr('Pakovanje')}>
      {form ? <View key="obrazac"><Field label={tr('Gde ideš')} value={name} onChangeText={setName} maxLength={60} placeholder={tr('Na primer: Zlatibor')} />
        <Text style={f.label}>{tr('Koliko dana')}</Text><View style={x.step}><Pressable onPress={() => setDays(d => Math.max(1, d - 1))} style={x.round} accessibilityRole="button" accessibilityLabel={tr('Manje')}><Text style={x.sign}>−</Text></Pressable><Text style={x.days}>{plural(days, 'dan', 'dana', 'dana')}</Text><Pressable onPress={() => setDays(d => Math.min(60, d + 1))} style={x.round} accessibilityRole="button" accessibilityLabel={tr('Više')}><Text style={x.sign}>+</Text></Pressable></View>
        <Text style={f.label}>{tr('Kakav je put')}</Text><View style={x.wrap}>{(Object.keys(KINDS) as Kind[]).map(k => <Chip key={k} label={tr(KINDS[k])} on={kinds.includes(k)} onPress={() => setKinds(l => (l.includes(k) ? l.filter(q => q !== k) : [...l, k]))} />)}</View>
        <View style={{ marginTop: 24 }}><Lime wide label={tr('Napravi spisak')} onPress={make} /></View></View>
      : <>{value.list.slice().reverse().map(t => <Card key={t.id}><Pressable onPress={() => setId(t.id)} style={x.row} accessibilityRole="button"><View style={{ flex: 1 }}><Text style={s.title}>{t.name}</Text><Text style={s.sub}>{[plural(t.days, 'dan', 'dana', 'dana'), ready(packed(t), t.items.length)].join(', ')}</Text></View><Icon name="strelica" size={18} color={C.soft} /></Pressable><View style={x.track}><Fill style={x.fill} part={t.items.length ? packed(t) / t.items.length : 0} /></View></Card>)}
        {!value.list.length && <Card key="prazno"><Text style={s.text}>{tr('Reci gde ideš i na koliko dana, a spisak se sastavi sam. Posle ga samo štikliraš.')}</Text></Card>}
        <View key="nov" style={f.row}><Lime label={tr('Nov put')} onPress={() => setForm(true)} /></View><Text key="nota" style={f.note}>{tr('Ostaje na telefonu.')}</Text></>}
    </Page>);
}
const x = sheet(() => ({ row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 56 }, tick: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56 }, done: { color: C.soft, textDecorationLine: 'line-through' }, n: { color: C.accent, fontFamily: F.head, fontSize: 16 }, track: { height: 8, borderRadius: 4, backgroundColor: C.high, overflow: 'hidden', marginTop: 10 }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, step: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.raised, borderRadius: 28, padding: 6 }, round: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.high, alignItems: 'center', justifyContent: 'center' }, sign: { color: C.text, fontFamily: F.head, fontSize: 24 }, days: { color: C.text, fontFamily: F.head, fontSize: 20 } }));
