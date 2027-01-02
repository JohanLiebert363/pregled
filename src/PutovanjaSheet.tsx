// Putovanja: spisak, plan po danima i trošak puta.
import { useEffect, useState } from 'react';
import { Share, Text, View } from 'react-native';
import { addDays, dayKey, dayName } from './brief';
import { dayMonth, inDays } from './dates';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Mesec } from './Mesec';
import { Fill } from './motion';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { daysOfTrip, parsePaid, parseStop, perDay, saveTrip, sorted, span, spent, stopsOn, type Trip, type Trips, whenOf } from './putovanja';
import { type Currency, CURRENCIES, money, readAmount } from './racuni';
import { C, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Chip, Heading, Lime, s } from './ui';

type Props = { open: boolean; close: () => void; now: Date; value: Trips; set: (f: (v: Trips) => Trips) => void; cur: Currency; pack: () => void };
export function PutovanjaSheet({ open, close, now, value, set, cur, pack }: Props) {
  const [id, setId] = useState<string | null>(null), [edit, setEdit] = useState<(Trip & { sum: string }) | null>(null), [cal, setCal] = useState<'from' | 'to' | null>(null), [day, setDay] = useState(''), trip = value.list.find(t => t.id === id), today = dayKey(now);
  useEffect(() => { if (open) { setId(null); setEdit(null); } }, [open]);
  const say = (t: Trip) => { const w = whenOf(t, now); return w.kind === 'pre' ? inDays(w.n) : w.kind === 'sad' ? tr`Dan ${w.n} od ${w.of}` : tr('Prošlo'); }, range = (t: Trip) => (t.from === t.to ? dayMonth(t.from) : `${dayMonth(t.from)} – ${dayMonth(t.to)}`);
  const show = (t: Trip) => { setId(t.id); setDay(today >= t.from && today <= t.to ? today : t.from); }, change = (f2: (t: Trip) => Trip) => set(v => ({ list: v.list.map(t => (t.id === id ? f2(t) : t)) }));
  const start = (t?: Trip) => { const from = dayKey(addDays(now, 7)); setCal(null); setEdit(t ? { ...t, sum: t.budget ? `${t.budget}`.replace('.', ',') : '' } : { id: `${Date.now()}`, title: '', from, to: dayKey(addDays(now, 9)), cur, plan: [], paid: [], sum: '' }); };
  if (edit) { const old = value.list.some(t => t.id === edit.id), save = () => {
    const title = edit.title.trim(), { sum, ...t } = edit, n = sum.trim() ? readAmount(sum) : undefined; if (!title) return toast(tr('Upiši kuda ideš.')); if (sum.trim() && !n) return toast(tr('Budžet treba da bude broj.'));
    const { budget: _, ...rest } = t, next: Trip = { ...rest, title: title[0].toUpperCase() + title.slice(1), ...(n && { budget: n }) }; set(v => saveTrip(v, next)); setEdit(null); show(next); };
    return (
    <Page open={open} close={() => setEdit(null)} form title={old ? edit.title || tr('Put') : tr('Novi put')}>
      <Field key="kuda" label={tr('Kuda ideš')} value={edit.title} onChangeText={title => setEdit(e => e && { ...e, title })} maxLength={60} placeholder={tr('Na primer: Beč')} />
      <View key="kad"><View style={x.two}>{(['from', 'to'] as const).map(k => <View key={k} style={{ flex: 1 }}><Text style={f.label}>{k === 'from' ? tr('Polazak') : tr('Povratak')}</Text><Btn label={dayMonth(edit[k])} onPress={() => setCal(c => (c === k ? null : k))} /></View>)}</View>{cal && <View style={{ marginTop: 12 }}><Mesec key={cal} value={edit[cal]} now={now} pick={d => { setEdit(e => e && { ...span(e, { [cal]: d }), sum: e.sum }); setCal(null); }} /></View>}</View>
      <Field key="budzet" label={tr('Budžet, ako hoćeš')} value={edit.sum} onChangeText={sum => setEdit(e => e && { ...e, sum })} keyboardType="decimal-pad" maxLength={12} placeholder="300" />
      <View key="valuta" style={[f.row, { gap: 8 }]}>{CURRENCIES.map(c => <Chip key={c} label={c} on={edit.cur === c} onPress={() => (edit.paid.length && c !== edit.cur ? toast(tr('Valuta se ne menja kad već ima troškova.')) : setEdit(e => e && { ...e, cur: c }))} />)}</View>
      <View key="dugmad" style={{ marginTop: 24 }}><Lime wide label={tr('Sačuvaj')} onPress={save} /></View>
      {old && <View key="brisi" style={f.row}><Btn red label={tr('Obriši put')} onPress={() => { const was = value; set(v => ({ list: v.list.filter(t => t.id !== edit.id) })); setEdit(null); setId(null); toastUndo(tr`Obrisano: ${edit.title}`, () => set(() => was)); }} /></View>}
    </Page>); }
  if (trip) { const days = daysOfTrip(trip), d = days.includes(day) ? day : days[0], stops = stopsOn(trip, d), sum = spent(trip), left = perDay(trip, now), over = !!trip.budget && sum > trip.budget;
    const send = () => { Share.share({ message: [`${trip.title}, ${range(trip)}`, ...days.flatMap(k => { const l = stopsOn(trip, k); return l.length ? ['', `${dayName(k)}, ${dayMonth(k)}`, ...l.map(q => `• ${q.time ? `${q.time} ` : ''}${q.t}`)] : []; })].join('\n') }).catch(() => {}); };
    return (
    <Page open={open} close={() => setId(null)} title={trip.title}>
      <Text key="kad" style={f.text}>{[range(trip), say(trip)].join(', ')}</Text>
      <View key="dani" style={x.days}>{days.map(k => <Chip key={k} label={`${+k.slice(8)}. ${+k.slice(5, 7)}.${stopsOn(trip, k).length ? ' •' : ''}`} on={k === d} onPress={() => setDay(k)} />)}</View>
      <View key="plan"><Heading title={`${dayName(d)}, ${dayMonth(d)}`} /><View key={d} style={{ marginTop: 10 }}><AddBar label={tr('Dodaj u plan')} hint={tr('Dodaj: u 10h muzej')} onAdd={q => { const p = parseStop(q, d, now); if (!p) return false; change(t => ({ ...t, plan: [...t.plan, { ...p, id: `${Date.now()}` }].slice(-400) })); return true; }} /></View>
        <Card>{stops.map(q => <View key={q.id} style={x.row}>{!!q.time && <Text style={[s.title, { width: 58 }]}>{q.time}</Text>}<Text style={[s.itemText, { flex: 1 }]}>{q.t}</Text><Pressable hitSlop={10} onPress={() => { change(t => ({ ...t, plan: t.plan.filter(p => p.id !== q.id) })); toastUndo(tr`Obrisano: ${q.t}`, () => set(v => ({ list: v.list.map(t => (t.id === trip.id ? { ...t, plan: [...t.plan, q] } : t)) }))); }} accessibilityRole="button" accessibilityLabel={tr`Obriši ${q.t}`}><Icon name="zatvori" size={18} color={C.soft} /></Pressable></View>)}{!stops.length && <Text style={s.text}>{tr('Za ovaj dan još nema plana.')}</Text>}</Card></View>
      <View key="novac"><Heading title={tr('Troškovi puta')} /><View style={{ marginTop: 10 }}><AddBar label={tr('Dodaj trošak puta')} hint={tr`Dodaj: večera 25 ${trip.cur}`} onAdd={q => { const p = parsePaid(q, trip.cur); if (p === 'valuta') { toast(tr`Ovaj put se vodi u ${trip.cur}. Upiši iznos u toj valuti.`); return false; } if (!p) { toast(tr('Upiši na šta i koliko, na primer: večera 25.')); return false; } change(t => ({ ...t, paid: [...t.paid, { ...p, id: `${Date.now()}` }].slice(-1000) })); return true; }} /></View>
        <Card><Text style={s.title}>{trip.budget ? tr`${money(sum, trip.cur)} od ${money(trip.budget, trip.cur)}` : money(sum, trip.cur)}</Text>{!!trip.budget && <View style={x.track}><Fill style={[x.fill, over && { backgroundColor: C.red }]} part={Math.min(1, sum / trip.budget)} /></View>}{over ? <Text style={[s.sub, { color: C.red }]}>{tr`Preko budžeta za ${money(sum - trip.budget!, trip.cur)}`}</Text> : left !== null && <Text style={s.sub}>{tr`Ostaje ${money(Math.floor(left), trip.cur)} dnevno`}</Text>}
          {trip.paid.slice(-8).reverse().map(q => <View key={q.id} style={x.row}><Text style={[s.itemText, { flex: 1 }]}>{q.t}</Text><Text style={s.text}>{money(q.n, trip.cur)}</Text><Pressable hitSlop={10} onPress={() => { change(t => ({ ...t, paid: t.paid.filter(p => p.id !== q.id) })); toastUndo(tr`Obrisano: ${q.t}`, () => set(v => ({ list: v.list.map(t => (t.id === trip.id ? { ...t, paid: [...t.paid, q] } : t)) }))); }} accessibilityRole="button" accessibilityLabel={tr`Obriši ${q.t}`}><Icon name="zatvori" size={18} color={C.soft} /></Pressable></View>)}</Card></View>
      <Field key={`beleska${trip.id}`} tall label={tr('Adrese i rezervacije')} defaultValue={trip.note ?? ''} onChangeText={note => change(t => ({ ...t, note }))} maxLength={2000} placeholder={tr('Hotel, broj rezervacije, broj leta')} />
      <View key="dugmad" style={f.row}><Btn label={tr('Spakuj se')} onPress={pack} /><Btn label={tr('Pošalji plan')} onPress={send} /><Btn label={tr('Izmeni put')} onPress={() => start(trip)} /></View>
      <Text key="nota" style={f.note}>{tr('Stavke sa vremenom se vide i u tvom danu. Sve ostaje na telefonu.')}</Text>
    </Page>); }
  return (
    <Page open={open} close={close} title={tr('Putovanja')}>
      {sorted(value, now).map(t => <Card key={t.id}><Pressable onPress={() => show(t)} style={x.row} accessibilityRole="button"><View style={{ flex: 1 }}><Text style={s.title}>{t.title}</Text><Text style={s.sub}>{[range(t), say(t)].join(', ')}</Text>{t.plan.length + t.paid.length > 0 && <Text style={s.sub}>{[t.plan.length && `${plural(t.plan.length, 'stavka', 'stavke', 'stavki')}`, t.paid.length && money(spent(t), t.cur)].filter(Boolean).join(', ')}</Text>}</View><Icon name="strelica" size={18} color={C.soft} /></Pressable></Card>)}
      {!value.list.length && <Card key="prazno"><Text style={s.text}>{tr('Ceo put na jednom mestu: šta se gleda kog dana, koliko je potrošeno i gde je rezervacija.')}</Text></Card>}
      <View key="novo" style={f.row}><Lime label={tr('Novi put')} onPress={() => start()} /></View>
    </Page>);
}
const x = sheet(() => ({ two: { flexDirection: 'row', gap: 12 }, days: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 }, track: { height: 8, borderRadius: 4, backgroundColor: C.high, overflow: 'hidden', marginVertical: 10 }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent } }));
