// Bilans: šta je stiglo, šta je otišlo i šta ostaje. Strelicama se ide u starije mesece.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { addIncome, balance, endIncome, firstMonth, type Income, type Incomes, mainCur, moved, parseIncome, usual } from './bilans';
import { dayKey } from './brief';
import { dayMonth, MONTHS } from './dates';
import { low, plural, tr } from './i18n';
import { Icon } from './icons';
import { Mesec } from './Mesec';
import { Btn, f, Field, Page } from './Page';
import type { Pay } from './plata';
import { Pressable } from './press';
import { CURRENCIES, type Currency, inMonth, money, readAmount } from './racuni';
import { C, F, sheet } from './theme';
import { toastUndo } from './toast';
import { CATS, type Spend } from './troskovi';
import { AddBar, Card, Chip, Heading, Lime, s, Toggle } from './ui';

const month = (ym: string) => `${tr(MONTHS[+ym.slice(5) - 1])} ${ym.slice(0, 4)}`, cap = (t: string) => t[0].toUpperCase() + t.slice(1);
export function BilansSheet({ open, close, now, value, set, spends, pay, home, plus, plans, edit, go }: { open: boolean; close: () => void; now: Date; value: Incomes; set: (f: (v: Incomes) => Incomes) => void; spends: Spend[]; /** Iz „Do plate”, da se plata ne upisuje dva puta. */ pay: Pay; home: Currency; plus: boolean; plans: () => void; edit: (s: Spend) => void; go: () => void }) {
  const today = dayKey(now), cur0 = today.slice(0, 7), [ym, setYm] = useState(cur0), [one, setOne] = useState<Income | null>(null), [all, setAll] = useState(false);
  useEffect(() => { if (open) { setYm(cur0); setOne(null); setAll(false); } }, [open]);
  const cur = mainCur(value, spends, home), b = balance(value, spends, ym, cur, now), first = firstMonth(value, spends, now), six = Array.from({ length: 6 }, (_, i) => balance(value, spends, moved(cur0, i - 5), cur, now)), top = Math.max(1, ...six.flatMap(q => [q.in, q.out])), mid = usual(value, spends, cur, now), move = (n: number) => { setAll(false); setYm(v => moved(v, n)); };
  if (one) return <Edit key={one.id} open={open} now={now} ym={ym} value={one} back={() => setOne(null)} save={q => { set(v => ({ list: v.list.map(i => (i.id === q.id ? q : i)) })); setOne(null); }} drop={() => { const old = one; set(v => ({ list: v.list.filter(i => i.id !== old.id) })); setOne(null); toastUndo(tr`Obrisano: ${old.title}`, () => set(v => addIncome(v, old))); }} end={() => { const old = value; set(v => endIncome(v, one.id, moved(ym, 1))); setOne(null); toastUndo(tr`Više ne stiže: ${one.title}`, () => set(() => old)); }} />;
  return (
    <Page open={open} close={close} title={tr('Bilans')}>
      <View key="mesec" style={x.head}><Arrow back off={ym <= first} on={() => move(-1)} label={tr('Prethodni mesec')} /><Text style={[s.title, { flex: 1, textAlign: 'center' }]} accessibilityLiveRegion="polite">{cap(month(ym))}</Text><Arrow off={ym >= cur0} on={() => move(1)} label={tr('Sledeći mesec')} /></View>
      <Card key="zbir"><Text style={s.sub}>{b.left < 0 ? tr('Otišlo je više za') : ym === cur0 ? tr('Za sada ostaje') : tr('Ostalo je#mesec')}</Text><Text style={[x.big, b.left < 0 && { color: C.red }]} adjustsFontSizeToFit numberOfLines={1}>{money(Math.abs(b.left), cur)}</Text>
        {b.part !== undefined && b.left > 0 && <Text style={s.text}>{tr`${Math.round(b.part * 100)}% od onoga što je stiglo.`}</Text>}
        <View style={x.two}><Side a={tr('Stiglo')} b={money(b.in, cur)} /><Side a={tr('Otišlo')} b={money(b.out, cur)} /></View>
        {b.soon > 0 && <Text style={[s.sub, { marginTop: 10 }]}>{tr`Ovog meseca još stiže ${money(b.soon, cur)}.`}</Text>}
        {b.others.length > 0 && <Text style={[s.sub, { marginTop: 10 }]}>{tr`U drugim valutama: ${b.others.join(', ')}`}</Text>}</Card>
      {ym === cur0 && <View key="unos" style={{ marginTop: 14 }}><AddBar label={tr('Novi prihod')} hint={tr('Dodaj: plata 90000')} tip={tr('Dodaj i iznos, na primer: plata 90000.')} onAdd={t => { const p = parseIncome(t, now, cur); if (!p) return false; set(v => addIncome(v, { ...p, id: `${Date.now()}` })); return true; }} />
        {!value.list.length && !!pay.sum && !!pay.day && <View style={f.row}><Btn label={tr`Plata svakog meseca, ${money(pay.sum, pay.cur)}`} onPress={() => { const [y, m] = cur0.split('-').map(Number), due = inMonth(y, m - 1, pay.day!); set(v => addIncome(v, { id: `${Date.now()}`, title: tr('Plata'), amount: pay.sum!, cur: pay.cur, date: due <= today ? due : inMonth(y, m - 2, pay.day!), every: true })); }} /></View>}</View>}
      {b.incomes.length > 0 && <View key="prihodi"><Heading title={tr('Stiglo')} /><Card>{b.incomes.map(i => <Pressable key={i.id} style={x.row} onPress={() => setOne(value.list.find(q => q.id === i.id) ?? null)} accessibilityRole="button" accessibilityHint={tr('Otvara izmenu')}><View style={{ flex: 1 }}><Text style={s.itemText}>{i.title}</Text><Text style={s.sub}>{[i.date > today ? tr`stiže ${dayMonth(i.date)}` : dayMonth(i.date), i.every && tr('svakog meseca')].filter(Boolean).join(', ')}</Text></View><Text style={[x.sum, i.date > today ? { color: C.soft } : { color: C.good }]}>{money(i.amount, i.cur)}</Text></Pressable>)}</Card></View>}
      {six.some(q => q.in || q.out) && <View key="sest"><Heading title={tr('Poslednjih šest meseci')} /><Card><View style={x.bars}>{six.map(q => <Pressable key={q.ym} style={{ flex: 1, alignItems: 'center', gap: 6 }} onPress={() => { setAll(false); setYm(q.ym); }} disabled={q.ym < first} accessibilityRole="button" accessibilityLabel={`${month(q.ym)} ${tr('Stiglo')}: ${money(q.in, cur)}. ${tr('Otišlo')}: ${money(q.out, cur)}.`}>
        <View style={x.pair}><View style={[x.bar, { backgroundColor: C.accent, height: `${Math.max(q.in ? 4 : 0, (q.in / top) * 100)}%` }]} /><View style={[x.bar, { backgroundColor: C.owe, height: `${Math.max(q.out ? 4 : 0, (q.out / top) * 100)}%` }]} /></View><Text style={[s.sub, q.ym === ym && { color: C.text }]}>{tr(MONTHS[+q.ym.slice(5) - 1]).slice(0, 3)}</Text></Pressable>)}</View>
        <View style={x.legend}><Dot color={C.accent} label={tr('Stiglo')} /><Dot color={C.owe} label={tr('Otišlo')} /></View>
        {mid && <Text style={[s.text, { marginTop: 10 }]}>{mid.left >= 0 ? tr`Obično ostane ${money(mid.left, cur)} mesečno (${plural(mid.n, 'mesec', 'meseca', 'meseci')}).` : tr`Obično ode ${money(-mid.left, cur)} više nego što stigne (${plural(mid.n, 'mesec', 'meseca', 'meseci')}).`}</Text>}</Card></View>}
      {b.cats.length > 0 && <View key="grupe"><Heading title={tr('Na šta ide')} />{plus ? <Card>{b.cats.map(c => <View key={c.cat} style={{ paddingVertical: 8 }}><View style={x.line}><Text style={[s.itemText, { flex: 1 }]}>{tr(CATS.find(([k]) => k === c.cat)![1])}</Text><Text style={x.sum}>{money(c.sum, cur)}</Text></View><View style={x.track}><View style={[x.fill, { width: `${Math.max(2, c.part * 100)}%` }]} /></View></View>)}</Card> : <View style={[f.row, { marginTop: 10 }]}><Btn label={tr('Podela po grupama, uz Pro')} onPress={plans} /></View>}</View>}
      {b.spends.length > 0 && <View key="troskovi"><Heading title={tr('Otišlo')} link={ym === cur0 ? tr('Svi troškovi') : undefined} onLink={ym === cur0 ? go : undefined} /><Card>{(all ? b.spends : b.spends.slice(0, 8)).map(q => <Pressable key={q.id} style={x.row} onPress={() => edit(q)} accessibilityRole="button" accessibilityHint={tr('Otvara izmenu')}><View style={{ flex: 1 }}><Text style={s.itemText}>{q.title}</Text><Text style={s.sub}>{`${dayMonth(q.date)}, ${low(tr(CATS.find(([k]) => k === q.cat)![1]))}`}</Text></View><Text style={x.sum}>{money(q.amount, q.cur)}</Text></Pressable>)}</Card>{!all && b.spends.length > 8 && <View style={f.row}><Btn label={tr`Prikaži sve (${b.spends.length})`} onPress={() => setAll(true)} /></View>}</View>}
      <Text key="nota" style={f.note}>{tr('Prihodi i troškovi ostaju na telefonu. Ne idu na server ni AI-ju.')}</Text>
    </Page>);
}
function Edit({ open, now, ym, value, back, save, drop, end }: { open: boolean; now: Date; ym: string; value: Income; back: () => void; save: (i: Income) => void; drop: () => void; end: () => void }) {
  const [q, setQ] = useState(value), [sum, setSum] = useState(`${value.amount}`.replace('.', ',')), [bad, setBad] = useState(''), up = (p: Partial<Income>) => { setBad(''); setQ(v => ({ ...v, ...p })); };
  const done = () => { const title = q.title.trim(), amount = readAmount(sum); if (!title) return setBad(tr('Upiši naziv.')); if (!amount) return setBad(tr('Iznos nije ispravan.')); const { until, ...rest } = q; save({ ...rest, title, amount, ...(q.every && until && { until }) }); };
  return (
    <Page form open={open} close={back} title={tr('Izmeni prihod')}>
      <Field label={tr('Naziv')} value={q.title} onChangeText={title => up({ title })} maxLength={60} /><Field label={tr('Iznos')} value={sum} onChangeText={t => { setSum(t); setBad(''); }} keyboardType="decimal-pad" maxLength={14} />
      <View style={[x.wrap, { marginTop: 10 }]}>{CURRENCIES.map(c => <Chip key={c} label={c} on={q.cur === c} onPress={() => up({ cur: c })} />)}</View>
      <Text style={f.label}>{q.every ? tr('Prvi put stiglo') : tr('Dan')}</Text><Mesec value={q.date} now={now} pick={date => up({ date })} past />
      <View style={f.between}><Text style={f.text}>{tr('Stiže svakog meseca')}</Text><Toggle label={tr('Stiže svakog meseca')} value={!!q.every} onChange={every => up({ every: every || undefined, until: undefined })} /></View>
      {q.every && value.every && <Text style={f.note}>{tr('Izmena iznosa menja i ranije mesece. Kad se plata promeni, prekini ovu i dodaj novu.')}</Text>}
      {!!bad && <Text style={f.bad}>{bad}</Text>}
      <View style={f.stack}><Lime wide label={tr('Sačuvaj')} onPress={done} />{value.every && !value.until && <Btn wide label={tr`Poslednji put stiglo: ${low(month(ym))}`} onPress={end} />}<Btn wide red label={tr('Obriši')} onPress={drop} /></View>
    </Page>);
}
const Arrow = ({ back, off, on, label }: { back?: boolean; off: boolean; on: () => void; label: string }) => <Pressable onPress={on} disabled={off} style={[x.arrow, off && { opacity: 0.35 }]} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: off }}><View style={back && { transform: [{ rotate: '180deg' }] }}><Icon name="strelica" size={18} color={C.text} /></View></Pressable>;
const Side = ({ a, b }: { a: string; b: string }) => <View style={{ flex: 1 }}><Text style={s.sub}>{a}</Text><Text style={s.title} adjustsFontSizeToFit numberOfLines={1}>{b}</Text></View>;
const Dot = ({ color, label }: { color: string; label: string }) => <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} /><Text style={s.sub}>{label}</Text></View>;
const x = sheet(() => ({ head: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }, arrow: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' }, big: { color: C.text, fontFamily: F.head, fontSize: 38, lineHeight: 48, marginTop: 2 }, two: { flexDirection: 'row', gap: 16, marginTop: 14 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60 }, sum: { color: C.text, fontFamily: F.head, fontSize: 16 }, line: { flexDirection: 'row', alignItems: 'center', gap: 12 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  bars: { flexDirection: 'row', gap: 8 }, pair: { height: 110, flexDirection: 'row', alignItems: 'flex-end', gap: 4 }, bar: { width: 14, borderRadius: 5 }, legend: { flexDirection: 'row', gap: 18, marginTop: 14 }, track: { height: 8, borderRadius: 4, backgroundColor: C.high, marginTop: 8, overflow: 'hidden' }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent } }));
