// Auto: sipanje jednom rečenicom, potrošnja, servis i rokovi za papire.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { addFill, AUTO, average, type Car, DUES, type Due, dues, EVERY_KM, fits, legs, parseFill, serviceLeft, spentIn, startOn } from './auto';
import { dayKey } from './brief';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Mesec } from './Mesec';
import { Fill } from './motion';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { type Currency, money } from './racuni';
import { C, F, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Chip, Heading, s } from './ui';

const LATE = '#FF6B7D', SOON = '#FFC22E';
const km = (n: number) => `${`${Math.round(n)}`.replace(/\B(?=(\d{3})+$)/g, '.')} km`, one = (n: number) => n.toFixed(1).replace('.', ',');
export function AutoSheet({ open, close, now, value, set, cur, task }: { open: boolean; close: () => void; now: Date; value: Car; set: (f: (v: Car) => Car) => void; cur: Currency; /** Upisuje obavezu za taj dan. */ task: (title: string, date: string) => void }) {
  const [pick, setPick] = useState<Due | null>(null), avg = average(value), month = spentIn(value, dayKey(now).slice(0, 7)), way = legs(value).slice(-8), most = Math.max(1, ...way.map(w => w.per)), left = serviceLeft(value), last = value.fills.at(-1), rows = dues(value, now);
  const say = (n: number) => (n < 0 ? tr`isteklo pre ${plural(-n, 'dan', 'dana', 'dana')}` : n === 0 ? tr('ističe danas') : tr`još ${plural(n, 'dan', 'dana', 'dana')}`);
  return (
    <Page open={open} close={close} title={tr('Auto')}>
      <AddBar key={AUTO} label={tr('Novo sipanje')} hint={tr('Dodaj: 45 l 8500 din 123450 km')} tip={tr('Napiši litre i kilometražu, na primer: 45 l 8500 din 123450 km.')} onAdd={q => { const p = parseFill(q, cur); if (!p) return false; if (!fits(value, p.km)) { toast(tr`Kilometraža je manja od prethodne, ${km(last!.km)}.`); return true; } set(v => addFill(v, p, new Date())); return true; }} />
      {avg ? <Card key="prosek"><Text style={s.sub}>{tr('Prosečna potrošnja')}</Text><Text style={x.big}>{tr`${one(avg.per)} l na 100 km`}</Text>{avg.cost && <Text style={s.text}>{tr`${money(avg.cost.n, avg.cost.cur)} na 100 km`}</Text>}
        {way.length > 1 && <View style={x.chart} accessibilityLabel={way.map(w => `${dayMonth(w.d)}: ${one(w.per)}`).join(', ')} accessible>{way.map((w, i) => <View key={i} style={x.col}><Text style={x.tiny}>{one(w.per)}</Text><Fill style={x.bar} part={w.per / most} tall={70} /></View>)}</View>}</Card>
        : <Card key="pocetak"><Text style={s.text}>{value.fills.length ? tr('Upiši i sledeće sipanje, pa se vidi potrošnja.') : tr('Kad sipaš do punog, upiši litre i kilometražu. Od drugog sipanja vidiš koliko auto troši.')}</Text></Card>}
      {month.length > 0 && <Card key="mesec"><Text style={s.sub}>{tr('Gorivo ovog meseca')}</Text><Text style={x.num}>{month.map(q => money(q.n, q.cur)).join(' + ')}</Text></Card>}
      <View key="rokovi"><Heading title={tr('Rokovi')} /><Card>{(Object.keys(DUES) as Due[]).map(k => { const r = rows.find(q => q.k === k), on = pick === k; return <View key={k}><Pressable onPress={() => setPick(on ? null : k)} style={x.row} accessibilityRole="button" accessibilityState={{ expanded: on }}><View style={{ flex: 1 }}><Text style={s.itemText}>{tr(DUES[k])}</Text><Text style={[s.sub, r && r.left < 14 && { color: r.left < 0 ? C.red : C.warn }]}>{r ? `${dayMonth(r.day)}, ${say(r.left)}` : tr('Dodirni i izaberi dan')}</Text></View><Icon name="raspored" size={20} color={r ? C.accent : C.soft} /></Pressable>
        {on && <View style={{ marginBottom: 12 }}><Mesec value={r?.day ?? dayKey(now)} now={now} pick={d => { set(v => ({ ...v, due: { ...v.due, [k]: d } })); setPick(null); }} />{r && <View style={f.row}>{r.left >= 0 && <Btn inset label={tr('Dodaj u obaveze')} onPress={() => { const d = startOn(r.day, now), t = tr`Auto: ${tr(DUES[k])}`; task(t, d); toast(tr`Zapisano: ${t}, ${d === dayKey(now) ? tr('danas') : dayMonth(d)}.`); }} />}<Btn inset red label={tr('Ukloni rok')} onPress={() => set(v => ({ ...v, due: { ...v.due, [k]: undefined } }))} /></View>}</View>}</View>; })}</Card></View>
      {last && <View key="servis"><Heading title={tr('Servis')} /><Card><Text style={s.text}>{left === null ? tr('Na koliko kilometara ide servis?') : left > 0 ? tr`Sledeći za ${km(left)}` : tr`Servis kasni ${km(-left)}`}</Text>
        {value.service && <View style={x.track}><Fill style={[x.fill, left! <= 0 ? { backgroundColor: LATE } : left! < 1000 && { backgroundColor: SOON }]} part={Math.max(0, Math.min(1, 1 - left! / value.service.every))} /></View>}
        <View style={x.wrap}>{EVERY_KM.map(n => <Chip key={n} raised label={km(n)} on={value.service?.every === n} onPress={() => set(v => ({ ...v, service: { km: v.service?.km ?? last.km, every: n } }))} />)}</View>{value.service && <View style={f.row}><Btn inset label={tr('Servis je urađen')} onPress={() => { const was = value.service; set(v => ({ ...v, service: { ...v.service!, km: last.km } })); toastUndo(tr`Servis na ${km(last.km)}`, () => set(v => ({ ...v, service: was }))); }} /></View>}</Card></View>}
      {last && <View key="sipanja"><Heading title={tr('Sipanja')} /><Card>{value.fills.slice(-20).reverse().map(q => <View key={q.id} style={x.row}><View style={{ flex: 1 }}><Text style={s.itemText}>{[`${q.l.toString().replace('.', ',')} l`, q.sum && q.cur ? money(q.sum, q.cur) : ''].filter(Boolean).join(', ')}</Text><Text style={s.sub}>{`${dayMonth(q.d)}, ${km(q.km)}`}</Text></View><Pressable onPress={() => set(v => ({ ...v, fills: v.fills.filter(w => w.id !== q.id) }))} style={s.hit} accessibilityRole="button" accessibilityLabel={`${tr('Obriši')}: ${km(q.km)}`}><Icon name="zatvori" size={16} color={C.soft} /></Pressable></View>)}</Card></View>}
      <Text key="nota" style={f.note}>{tr('Potrošnja je tačna ako svaki put sipaš do punog. Podsetnik stiže dve nedelje i dva dana pre roka. Ostaje na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ big: { color: C.text, fontFamily: F.head, fontSize: 28, lineHeight: 36 }, num: { color: C.text, fontFamily: F.head, fontSize: 22 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60 }, chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 16, minHeight: 92 }, col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' }, tiny: { color: C.soft, fontFamily: F.body, fontSize: 13, marginBottom: 4 }, bar: { width: '100%', maxWidth: 32, borderRadius: 8, backgroundColor: C.accent }, track: { height: 8, borderRadius: 4, backgroundColor: C.high, overflow: 'hidden', marginTop: 10 }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 } }));
