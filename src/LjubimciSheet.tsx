// Ljubimci: šta je kad na redu, za svakog posebno.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { dayKey } from './brief';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { CARE, type Care, did, EVERY, leftTo, type Pet, type Pets, readKg, upcoming, upPet, weigh } from './ljubimci';
import { Mesec } from './Mesec';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Chip, Lime, s } from './ui';

const KINDS = [['pas', 'Pas'], ['macka', 'Mačka'], ['drugo', 'Drugo#ljubimac']] as const, KEYS = Object.keys(CARE) as Care[], num = (n: number) => `${n}`.replace('.', ',');
export function LjubimciSheet({ open, close, now, value, set }: { open: boolean; close: () => void; now: Date; value: Pets; set: (f: (v: Pets) => Pets) => void }) {
  const [at, setAt] = useState<string | null>(null), [form, setForm] = useState<{ name: string; kind: Pet['kind'] } | null>(null), [pick, setPick] = useState<Care | null>(null), one = value.list.find(p => p.id === at), today = dayKey(now);
  useEffect(() => { if (open) { setAt(null); setForm(null); setPick(null); } }, [open]);
  const say = (n: number) => (n < 0 ? tr`Kasni ${plural(-n, 'dan', 'dana', 'dana')}` : n === 0 ? tr('Danas') : tr`Za ${plural(n, 'dan', 'dana', 'dana')}`), tone = (n: number) => (n < 0 ? C.red : n <= 7 ? C.warn : C.soft);
  const mark = (id: string, k: Care) => { const was = value; set(v => did(v, id, k, today)); toastUndo(tr`Upisano: ${tr(CARE[k][0])}`, () => set(() => was)); };
  if (form) return (
    <Page open={open} close={() => setForm(null)} form title={tr('Novi ljubimac')}>
      <Field key="ime" label={tr('Ime')} value={form.name} onChangeText={name => setForm(q => q && { ...q, name })} maxLength={30} placeholder={tr('Na primer: Maza')} />
      <View key="vrsta"><Text style={f.label}>{tr('Ko je')}</Text><View style={x.wrap}>{KINDS.map(([k, l]) => <Chip key={k} label={tr(l)} on={form.kind === k} onPress={() => setForm(q => q && { ...q, kind: k })} />)}</View></View>
      <View key="cuvaj" style={{ marginTop: 24 }}><Lime wide label={tr('Sačuvaj')} onPress={() => { const n = form.name.trim(); if (!n) return toast(tr('Upiši ime ljubimca.')); const id = `${Date.now()}`; set(v => ({ list: [...v.list, { id, name: n[0].toUpperCase() + n.slice(1), kind: form.kind, care: {}, kg: [] }].slice(-12) })); setForm(null); setAt(id); }} /></View>
    </Page>);
  if (one) { const last = one.kg.at(-1), prev = one.kg.at(-2), diff = last && prev ? `${last.v >= prev.v ? '+' : '-'}${num(Math.abs(Math.round((last.v - prev.v) * 100) / 100))} kg` : ''; return (
    <Page open={open} close={() => { setAt(null); setPick(null); }} title={one.name}>
      <Card key="briga">{KEYS.map(k => { const j = one.care[k], left = j ? leftTo(j, now) : 0, on = pick === k; return <View key={k} style={x.item}><View style={x.row}><Pressable style={{ flex: 1, minHeight: 48, justifyContent: 'center' }} onPress={() => setPick(on ? null : k)} accessibilityRole="button" accessibilityState={{ expanded: on }}><Text style={x.name}>{tr(CARE[k][0])}</Text><Text style={[s.sub, !!j && { color: tone(left) }]}>{j ? tr`${say(left)}, poslednji put ${dayMonth(j.last)}` : tr('Još nije upisano')}</Text></Pressable><Btn inset label={tr('Danas')} onPress={() => mark(one.id, k)} /></View>
        {on && <View style={{ marginTop: 10, gap: 12 }}><Text style={s.sub}>{tr('Poslednji put')}</Text><Mesec past value={j?.last ?? today} now={now} pick={d => set(v => did(v, one.id, k, d))} /><Text style={s.sub}>{tr('Ponavlja se na')}</Text><View style={x.wrap}>{EVERY.map(n => <Chip raised key={n} label={n === 365 ? tr('Godinu dana') : plural(n, 'dan', 'dana', 'dana')} on={(j?.every ?? CARE[k][1]) === n} onPress={() => set(v => upPet(v, one.id, p => ({ ...p, care: { ...p.care, [k]: { last: j?.last ?? today, every: n } } })))} />)}</View>{!!j && <Btn inset red label={tr('Ne prati ovo')} onPress={() => { const was = value; set(v => upPet(v, one.id, p => { const { [k]: _, ...care } = p.care; return { ...p, care }; })); setPick(null); toastUndo(tr`Obrisano: ${tr(CARE[k][0])}`, () => set(() => was)); }} />}</View>}</View>; })}</Card>
      <View key="kg" style={{ marginTop: 14 }}><AddBar label={tr('Težina u kilogramima')} hint={tr('Težina: 4,2 kg')} tip={tr('Upiši broj, na primer 4,2.')} onAdd={t => { const n = readKg(t); if (!n) return false; set(v => weigh(v, one.id, today, n)); return true; }} />
        {last && <View style={{ marginTop: 10 }}><Card><Text style={s.sub}>{tr`Težina, ${dayMonth(last.d)}`}</Text><Text style={f.big}>{`${num(last.v)} kg`}</Text>{!!diff && <Text style={s.sub}>{tr`Od prethodnog merenja: ${diff}`}</Text>}</Card></View>}</View>
      <View key="brisi" style={f.row}><Btn red label={tr('Obriši')} onPress={() => { const was = value; set(v => ({ list: v.list.filter(p => p.id !== one.id) })); setAt(null); toastUndo(tr`Obrisano: ${one.name}`, () => set(() => was)); }} /></View>
      <Text key="nota" style={f.note}>{tr('Razmaci su okvirni. Veterinar zna šta važi za tvog ljubimca.')}</Text>
    </Page>); }
  const next = upcoming(value, now).filter(q => q.left <= 30);
  return (
    <Page open={open} close={close} title={tr('Ljubimci')}>
      {next.length > 0 && <Card key="uskoro"><Text style={s.title}>{tr('Uskoro')}</Text>{next.slice(0, 6).map(q => <View key={q.p.id + q.k} style={x.row}><View style={{ flex: 1 }}><Text style={x.name}>{`${q.p.name}: ${tr(CARE[q.k][0])}`}</Text><Text style={[s.sub, { color: tone(q.left) }]}>{say(q.left)}</Text></View><Btn inset label={tr('Urađeno')} onPress={() => mark(q.p.id, q.k)} /></View>)}</Card>}
      {value.list.map(p => <Card key={p.id}><Pressable style={x.row} onPress={() => setAt(p.id)} accessibilityRole="button"><Icon name="sapa" size={24} color={C.accent} /><View style={{ flex: 1 }}><Text style={s.title}>{p.name}</Text><Text style={s.sub}>{[tr(KINDS.find(k => k[0] === p.kind)![1]), p.kg.length > 0 && `${num(p.kg.at(-1)!.v)} kg`].filter(Boolean).join(', ')}</Text></View><Icon name="strelica" size={18} color={C.soft} /></Pressable></Card>)}
      {!value.list.length && <Card key="prazno"><Text style={s.text}>{tr('Vakcina, zaštita od krpelja i težina, za svakog ljubimca posebno. Podsetnik stiže na vreme.')}</Text></Card>}
      <View key="nov" style={f.row}><Lime label={tr('Novi ljubimac')} onPress={() => setForm({ name: '', kind: 'pas' })} /></View>
      <Text key="nota" style={f.note}>{tr('Ostaje na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 4 }, item: { paddingVertical: 2 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, name: { color: C.text, fontFamily: F.strong, fontSize: 16, lineHeight: 22 } }));
