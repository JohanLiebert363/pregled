// Ko kome duguje: stanje po osobi, istorija i deljenje računa.
import { useEffect, useState } from 'react';
import { Share, Text, View } from 'react-native';
import { dayMonth } from './dates';
import { addDebt, type Debts, dropDebt, parseDebt, people, type Person, sameWho, settle, share, totals } from './dugovi';
import { tr } from './i18n';
import { Icon } from './icons';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { CURRENCIES, type Currency, money, readAmount } from './racuni';
import { C, F, sheet } from './theme';
import { toast } from './toast';
import { AddBar, Card, Chip, Heading, Lime, s } from './ui';

const PLUS = '#5FCFA2', MINUS = '#FF9B62';
export function DugoviSheet({ open, close, value, set, cur: home }: { open: boolean; close: () => void; value: Debts; set: (f: (v: Debts) => Debts) => void; cur: Currency }) {
  const [pick, setPick] = useState<string | null>(null), [form, setForm] = useState(false), [who, setWho] = useState(''), [sum, setSum] = useState(''), [what, setWhat] = useState(''), [cur, setCur] = useState(home), all = people(value), t = totals(value), one = all.find(p => p.who === pick);
  useEffect(() => { if (open) setCur(value.list.at(-1)?.cur ?? home); else { setPick(null); setForm(false); } }, [open]);
  const names = who.split(/[,;]| i (?=\p{Lu})/u).map(q => q.trim()).filter(Boolean), amount = readAmount(sum.trim());
  const put = (way: 1 | -1 | 0) => { if (!names.length || !amount) return toast(tr('Upiši ime i iznos.')); const n = way === 0 ? share(amount, names.length) : way * amount; set(v => names.reduce((a, q) => addDebt(a, { who: sameWho(q, a.list), n, cur, ...(what.trim() && { what: what.trim().slice(0, 80) }) }, new Date()), v)); setWho(''); setSum(''); setWhat(''); setForm(false); };
  const line = (p: Person) => p.sums.map(q => tr(q.n > 0 ? 'duguje ti' : 'duguješ') + ` ${money(Math.abs(q.n), q.cur)}`).join(', ') || tr('izmireno');
  const ask = (p: Person) => { const own = p.sums.filter(q => q.n > 0).map(q => money(q.n, q.cur)).join(' + '); void Share.share({ message: tr`Zdravo! Da te podsetim na ${own}. Hvala!` }).catch(() => toast(tr('Nije uspelo. Pokušaj ponovo.'))); };
  return (
    <Page open={open} close={close} title={tr('Ko kome duguje')}>
      <AddBar label={tr('Nov dug')} hint={tr('Dodaj: Ana mi duguje 500 din')} tip={tr('Napiši, na primer: Ana mi duguje 500 din, ili dugujem Marku 20 eur.')} onAdd={q => { const d = parseDebt(q, cur, value.list); if (!d) return false; set(v => addDebt(v, d, new Date())); return true; }} />
      {t.length > 0 && <View key="zbir" style={x.sums}>{([['Duguju ti', 'me', C.good], ['Duguješ', 'them', C.owe]] as const).map(([l, k, c]) => <View key={k} style={x.sum}><Text style={s.sub}>{tr(l)}</Text>{t.filter(q => q[k] > 0).map(q => <Text key={q.cur} style={[x.num, { color: c }]} numberOfLines={1} adjustsFontSizeToFit>{money(q[k], q.cur)}</Text>)}{!t.some(q => q[k] > 0) && <Text style={x.num}>0</Text>}</View>)}</View>}
      {one ? <Card key="osoba"><View style={x.top}><Text style={[x.name, { flex: 1 }]}>{one.who}</Text><Pressable onPress={() => setPick(null)} style={s.hit} accessibilityRole="button" accessibilityLabel={tr('Zatvori')}><Icon name="zatvori" size={18} color={C.soft} /></Pressable></View><Text style={s.text}>{line(one)}</Text>
        {one.sums.length > 0 && <View style={f.row}><Lime label={tr('Izmireno')} onPress={() => set(v => settle(v, one.who, new Date(), tr('Izmireno')))} />{one.sums.some(q => q.n > 0) && <Btn inset label={tr('Podseti')} onPress={() => ask(one)} />}</View>}
        {value.list.filter(d => d.who === one.who).slice(-30).reverse().map(d => <View key={d.id} style={x.row}><View style={{ flex: 1 }}><Text style={s.itemText}>{d.what || tr(d.n > 0 ? 'Duguje ti' : 'Duguješ')}</Text><Text style={s.sub}>{dayMonth(d.d)}</Text></View><Text style={[x.amount, { color: d.n > 0 ? C.good : C.owe }]}>{`${d.n > 0 ? '+' : '−'}${money(Math.abs(d.n), d.cur)}`}</Text><Pressable onPress={() => set(v => dropDebt(v, d.id))} style={s.hit} accessibilityRole="button" accessibilityLabel={`${tr('Obriši')}: ${money(Math.abs(d.n), d.cur)}`}><Icon name="zatvori" size={16} color={C.soft} /></Pressable></View>)}</Card>
        : <Card key="ljudi">{all.map(p => <Pressable key={p.who} onPress={() => setPick(p.who)} style={x.row} accessibilityRole="button"><View style={[x.face, { backgroundColor: !p.sums.length ? C.high : p.sums[0].n > 0 ? PLUS : MINUS }]}><Text style={[x.letter, !p.sums.length && { color: C.soft }]}>{[...p.who][0]?.toUpperCase()}</Text></View><View style={{ flex: 1 }}><Text style={s.itemText}>{p.who}</Text><Text style={s.sub}>{line(p)}</Text></View><Icon name="strelica" size={16} color={C.soft} /></Pressable>)}{!all.length && <Text style={s.note}>{tr('Kad nekom pozajmiš ili neko plati za tebe, upiši ovde.')}</Text>}</Card>}
      {form ? <Card key="obrazac"><Field inset label={tr('Ko, na primer Ana, Marko')} value={who} onChangeText={setWho} maxLength={120} /><Field inset label={tr('Iznos')} value={sum} onChangeText={setSum} keyboardType="decimal-pad" maxLength={12} /><View style={x.wrap}>{CURRENCIES.map(c => <Chip key={c} raised label={c} on={c === cur} onPress={() => setCur(c)} />)}</View><Field inset label={tr('Za šta, ako hoćeš')} value={what} onChangeText={setWhat} maxLength={80} />
        {names.length > 0 && !!amount && <Text style={s.text}>{tr`Podeljeno na ${names.length + 1}: po ${money(share(amount, names.length), cur)}`}</Text>}
        <View style={f.row}><Lime label={tr('Podeli račun')} onPress={() => put(0)} /><Btn inset label={tr('Duguje mi')} onPress={() => put(1)} /><Btn inset label={tr('Dugujem')} onPress={() => put(-1)} /></View></Card>
        : <View key="novi" style={f.row}><Btn label={tr('Podeli račun ili upiši iznos')} onPress={() => setForm(true)} /></View>}
      <Text key="nota" style={f.note}>{tr('Ostaje samo na ovom telefonu. Druga osoba ne dobija ništa dok joj sam ne pošalješ poruku. Valute se ne mešaju.')}</Text>
    </Page>);
}
const x = sheet(() => ({
  sums: { flexDirection: 'row', gap: 10, marginTop: 14 }, sum: { flex: 1, borderRadius: 24, backgroundColor: C.raised, padding: 16, gap: 2 }, num: { color: C.text, fontFamily: F.head, fontSize: 22 }, top: { flexDirection: 'row', alignItems: 'center' }, name: { color: C.text, fontFamily: F.head, fontSize: 24 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60 }, face: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }, letter: { color: '#121314', fontFamily: F.head, fontSize: 18 }, amount: { fontFamily: F.head, fontSize: 16 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 10 },
}));
