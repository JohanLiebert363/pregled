// Bez toga: vreme koje teče, sledeći cilj i ušteda. Prekid ne briše ono što je već prošlo.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { addQuit, type Quit, type Quits, READY, slip, stateOf } from './bez';
import { dayKey } from './brief';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { Mesec } from './Mesec';
import { Fill } from './motion';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { type Currency, CURRENCIES, money, readAmount } from './racuni';
import { C, F, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Chip, Heading, Lime, s } from './ui';

const days = (n: number) => plural(n, 'dan', 'dana', 'dana'), num = (n?: number) => (n ? `${n}`.replace('.', ',') : '');
export function BezSheet({ open, close, value, set, cur, breathe }: { open: boolean; close: () => void; value: Quits; set: (f: (v: Quits) => Quits) => void; cur: Currency; breathe: () => void }) {
  const [at, setAt] = useState(Date.now()), [pick, setPick] = useState<string | null>(null), one = value.list.find(q => q.id === pick);
  useEffect(() => { if (!open) return; setPick(null); setAt(Date.now()); const t = setInterval(() => setAt(Date.now()), 30e3); return () => clearInterval(t); }, [open]);
  const add = (t: string) => { const id = `${Date.now()}`; if (!addQuit(value, t, id, Date.now(), cur)) { toast(tr('To već postoji.')); return false; } set(v => addQuit(v, t, id, Date.now(), cur) ?? v); setAt(Date.now()); setPick(id); return true; };
  if (one) return <One key={one.id} open={open} at={at} q={one} back={() => setPick(null)} breathe={breathe} patch={p => set(v => ({ list: v.list.map(q => (q.id === one.id ? { ...q, ...p } : q)) }))}
    slip={() => { const was = value; const n = Date.now(); set(v => slip(v, one.id, n)); setAt(n); toastUndo(tr('Kreće ispočetka. Ono što je prošlo i dalje važi.'), () => set(() => was)); }} drop={() => { const old = one; setPick(null); set(v => ({ list: v.list.filter(q => q.id !== old.id) })); toastUndo(tr`Obrisano: ${old.title}`, () => set(v => ({ list: [...v.list, old] }))); }} />;
  return (
    <Page open={open} close={close} title={tr('Bez toga')}>
      {value.list.map(q => { const n = stateOf(q, at); return <Pressable key={q.id} onPress={() => setPick(q.id)} style={x.card} accessibilityRole="button"><Text style={s.sub}>{tr`Bez toga: ${q.title}`}</Text><Text style={x.big}>{n.days ? days(n.days) : `${n.hours} h ${n.min} min`}</Text><View style={x.track}><Fill style={x.fill} part={n.part} /></View><Text style={[s.sub, { marginTop: 8 }]}>{[tr`sledeće: ${days(n.next)}`, n.saved > 0 && tr`ušteđeno ${money(Math.floor(n.saved), q.cur)}`].filter(Boolean).join(', ')}</Text></Pressable>; })}
      {!value.list.length && <Card key="opis"><Text style={s.text}>{tr('Izaberi šta ostavljaš. Pregled broji dane i uštedu, a ako se desi da popustiš, ono što je prošlo se ne briše.')}</Text></Card>}
      <View key="novo" style={{ marginTop: 16 }}><AddBar label={tr('Šta ostavljaš')} hint={tr('Dodaj: kafa posle 16h')} onAdd={add} /></View>
      <View key="gotovo" style={[x.wrap, { marginTop: 12 }]}>{READY.filter(t => !value.list.some(q => q.title === tr(t))).map(t => <Chip key={t} label={`+ ${tr(t)}`} on={false} onPress={() => add(tr(t))} />)}</View>
      <Text key="nota" style={f.note}>{tr('Ostaje samo na telefonu i u kopiji koju sam napraviš. Ne ide na server ni AI-ju.')}</Text>
    </Page>);
}
function One({ open, at, q, back, patch, slip, drop, breathe }: { open: boolean; at: number; q: Quit; back: () => void; patch: (p: Partial<Quit>) => void; slip: () => void; drop: () => void; breathe: () => void }) {
  const n = stateOf(q, at), [per, setPer] = useState(num(q.per)), [cost, setCost] = useState(num(q.cost)), [day, setDay] = useState(false), [sure, setSure] = useState(false), now = new Date(at);
  const start = dayKey(new Date(q.from)), alcohol = [tr('Alkohol'), 'Alkohol'].includes(q.title);
  return (
    <Page open={open} close={back} title={q.title}>
      <Card key="sada"><Text style={s.sub}>{tr('Bez toga već')}</Text><Text style={x.big}>{n.days ? `${days(n.days)} ${n.hours} h` : `${n.hours} h ${n.min} min`}</Text><View style={x.track}><Fill style={x.fill} part={n.part} /></View><Text style={[s.sub, { marginTop: 8 }]}>{tr`Sledeći cilj: ${days(n.next)}`}</Text>
        <View style={x.two}><Num a={tr('Najduže')} b={days(n.best)} /><Num a={tr('Ukupno')} b={days(n.all)} /></View>{(n.saved > 0 || n.skipped > 0) && <View style={x.two}>{n.saved > 0 && <Num a={tr('Ušteđeno')} b={money(n.saved >= 1000 ? Math.floor(n.saved) : n.saved, q.cur)} />}{n.skipped > 0 && <Num a={tr('Preskočeno')} b={`${n.skipped}`} />}</View>}</Card>
      <View key="tesko"><Heading title={tr('Kad postane teško')} /><Card><Text style={s.text}>{tr('Želja obično popusti posle nekoliko minuta. Popij vodu, prošetaj ili diši sa nama.')}</Text><View style={f.row}><Lime label={tr('Diši dva minuta')} onPress={breathe} />{sure ? <Btn inset red label={tr('Da, kreni ispočetka')} onPress={() => { setSure(false); slip(); }} /> : <Btn inset label={tr('Desilo se')} onPress={() => setSure(true)} />}</View></Card></View>
      {alcohol && <Card key="paznja"><Text style={s.text}>{tr('Ako je piće bilo svakodnevno i mnogo, nagli prekid može da bude opasan. Prvo razgovaraj sa lekarom.')}</Text></Card>}
      <View key="usteda"><Heading title={tr('Da vidiš uštedu')} /><Field label={tr('Koliko je koštao jedan dan')} value={cost} onChangeText={t => { setCost(t); patch({ cost: readAmount(t) || undefined }); }} keyboardType="decimal-pad" maxLength={10} placeholder="450" /><View style={[x.wrap, { marginTop: 10 }]}>{CURRENCIES.map(c => <Chip key={c} label={c} on={q.cur === c} onPress={() => patch({ cur: c })} />)}</View>
        <Field label={tr('Koliko puta dnevno')} value={per} onChangeText={t => { setPer(t); const v = readAmount(t); patch({ per: v && v <= 500 ? v : undefined }); }} keyboardType="decimal-pad" maxLength={4} placeholder="20" /></View>
      <View key="pocetak"><Heading title={tr`Od ${dayMonth(start)} ${start.slice(0, 4)}`} link={day ? undefined : tr('Promeni#dan')} onLink={day ? undefined : () => setDay(true)} />{day && <View style={{ marginTop: 10 }}><Mesec past value={start} now={now} pick={k => { const d = new Date(`${k}T00:00:00`).getTime(); patch({ from: k === dayKey(now) ? Math.min(d + 8 * 36e5, at) : d }); setDay(false); }} /></View>}</View>
      <View key="brisi" style={f.row}><Btn red label={tr('Obriši')} onPress={drop} /></View>
    </Page>);
}
const Num = ({ a, b }: { a: string; b: string }) => <View style={{ flex: 1 }}><Text style={s.sub}>{a}</Text><Text style={s.title} adjustsFontSizeToFit numberOfLines={1}>{b}</Text></View>;
const x = sheet(() => ({ card: { borderRadius: 24, backgroundColor: C.raised, padding: 18, marginBottom: 12 }, big: { color: C.text, fontFamily: F.head, fontSize: 34, lineHeight: 44, marginTop: 2 }, track: { height: 8, borderRadius: 4, backgroundColor: C.high, overflow: 'hidden', marginTop: 10 }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent }, two: { flexDirection: 'row', gap: 16, marginTop: 14 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 } }));
