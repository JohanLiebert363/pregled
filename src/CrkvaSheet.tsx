// Crkveni kalendar: šta je danas, da li je posno, šta sledi i kad je slava.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { addDays, dayKey, dayName } from './brief';
import { ahead, type Church, fasts, fixed, foodOn, foodText, nextOf, on, type Side } from './crkva';
import { dayMonth, daysTo, inDays, type Special } from './dates';
import { tr } from './i18n';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { C, sheet } from './theme';
import { Card, Chip, Heading, Lime, s } from './ui';

const flat = (t: string) => t.toLowerCase().replace(/đ/g, 'dj').normalize("NFD").replace(/\p{M}/gu, '');
export function CrkvaSheet({ open, close, now, value, set, add }: { open: boolean; close: () => void; now: Date; value: Church; set: (f: (v: Church) => Church) => void; /** Samo na dodir: datumi se usklađuju, a izbor kalendara ne. */ add: (d: Omit<Special, 'id'>) => void }) {
  const [pick, setPick] = useState<string | null>(null), [q, setQ] = useState(''), side = value.side, today = dayKey(now);
  useEffect(() => { if (open) { setPick(null); setQ(''); } }, [open]);
  const sides = (o: { mt?: number }) => <View style={[x.wrap, { marginTop: o.mt ?? 0 }]}>{([['istok', tr('Pravoslavni')], ['zapad', tr('Katolički')]] as [Side, string][]).map(([k, l]) => <Chip key={k} label={l} on={side === k} onPress={() => set(v => (v.side === k ? v : { side: k }))} />)}</View>;
  if (!side) return <Page open={open} close={close} title={tr('Crkveni kalendar')}><Card key="izbor"><Text style={s.text}>{tr('Izaberi kalendar, pa vidiš praznike, postove i svoju slavu. Izbor ostaje na telefonu.')}</Text></Card>{sides({ mt: 14 })}</Page>;
  const here = on(side, today), eat = foodOn(side, today), slava = value.slava ? nextOf(side, value.slava, now) : undefined, all = ahead(side, now, 90), shown = q.trim().length > 1 ? all.filter(h => flat(tr(h.name)).includes(flat(q.trim())) || flat(h.name).includes(flat(q.trim()))) : all.slice(0, 14);
  const posts = [...fasts(side, now.getFullYear() - 1), ...fasts(side, now.getFullYear()), ...fasts(side, now.getFullYear() + 1)].filter(p => p.to >= today).slice(0, 4), week = Array.from({ length: 7 }, (_, i) => dayKey(addDays(now, i)));
  return (
    <Page open={open} close={close} title={tr('Crkveni kalendar')}>
      <Card key="danas"><Text style={s.sub}>{`${dayName(today)}, ${dayMonth(today)}`}</Text><Text style={f.big}>{here.length ? here.map(h => tr(h.name)).join(', ') : foodText(eat)}</Text>{here.length > 0 && <Text style={s.text}>{foodText(eat)}</Text>}{eat.fish && <Text style={s.sub}>{tr('Dozvoljena je riba.')}</Text>}
        {slava && <Text style={[s.text, { marginTop: 6 }]}>{tr`Slava: ${tr(slava.name)}, ${inDays(daysTo(slava.date, now))}`}</Text>}</Card>
      <View key="sedmica"><Heading title={tr('Narednih sedam dana')} /><Card>{week.map(k => { const e = foodOn(side, k); return <View key={k} style={x.day}><Text style={[s.itemText, { flex: 1 }]}>{dayName(k)}</Text><Text style={[s.sub, { flexShrink: 1, textAlign: 'right' }, e.kind === 'post' && { color: C.accent }]}>{foodText(e)}</Text></View>; })}</Card></View>
      <View key="trazi"><Heading title={tr('Praznici')} /><Field label={tr('Nađi praznik ili slavu')} value={q} onChangeText={setQ} placeholder={side === 'istok' ? tr('Na primer: Nikoljdan') : tr('Na primer: Velika Gospa')} maxLength={40} /></View>
      {shown.length > 0 ? <Card key="lista">{shown.map(h => { const id = `${h.date}${h.name}`, open1 = pick === id, mine = value.slava === h.name; return <View key={id}><Pressable onPress={() => setPick(open1 ? null : id)} style={x.row} accessibilityRole="button" accessibilityState={{ expanded: open1 }}><View style={{ flex: 1 }}><Text style={[s.itemText, h.red && { color: C.red }]}>{tr(h.name)}</Text><Text style={s.sub}>{[`${dayName(h.date)}, ${dayMonth(h.date)}`, mine && tr('Tvoja slava')].filter(Boolean).join(', ')}</Text></View><Text style={s.sub}>{inDays(daysTo(h.date, now))}</Text></Pressable>
        {open1 && <View style={[f.row, { marginTop: 0, marginBottom: 12 }]}>{mine ? <><Btn inset label={tr('Dodaj u datume')} onPress={() => { add({ title: `${tr('Slava')}: ${tr(h.name)}`, md: h.date.slice(5), yearly: true }); setPick(null); }} /><Btn inset red label={tr('Nije moja slava')} onPress={() => { set(({ slava: _, ...v }) => v); setPick(null); }} /></> : side === 'zapad' || !fixed(h.name) ? <Btn inset label={tr('Dodaj u datume')} onPress={() => { add({ title: tr(h.name), md: h.date.slice(5), yearly: false, year: +h.date.slice(0, 4) }); setPick(null); }} /> : <Lime label={tr('Ovo je moja slava')} onPress={() => { set(v => ({ ...v, slava: h.name })); }} />}</View>}</View>; })}</Card>
        : <Card key="nista"><Text style={s.text}>{tr('Nema praznika sa tim nazivom.')}</Text></Card>}
      <View key="postovi"><Heading title={side === 'istok' ? tr('Postovi') : tr('Korizma i Advent')} /><Card>{posts.map(p => <View key={p.from} style={x.row}><View style={{ flex: 1 }}><Text style={s.itemText}>{tr(p.name)}</Text><Text style={s.sub}>{`${dayMonth(p.from)} – ${dayMonth(p.to)}`}</Text></View><Text style={s.sub}>{p.from <= today ? tr('traje') : inDays(daysTo(p.from, now))}</Text></View>)}</Card></View>
      <View key="strana">{sides({ mt: 20 })}</View>
      <Text key="nota" style={f.note}>{tr('Ovo je opšti raspored. Za ulje, ribu i posebne slučajeve pitaj u svojoj crkvi. Izbor ostaje na telefonu, a praznik koji dodaš u datume postaje običan datum.')}</Text>
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60 }, day: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 } }));
