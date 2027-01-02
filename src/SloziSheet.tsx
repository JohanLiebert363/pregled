// „Složi mi dan": predlog rasporeda koji se vidi pre upisa. Trajanje i izbor obaveza menjaju ga odmah.
import { useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { type CalEvent, dayKey, hhmm, type Task } from './brief';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { apply, arrange, FIRST, frame, gaps, LENGTHS, lengthOf, movable, type Saved, tomorrow, TRIES } from './slozi';
import { useStored } from './store';
import { C, F, sheet } from './theme';
import { Card, Check, Chip, Lime, s } from './ui';
import { plural, tr } from './i18n';

const FROM = ['07:00', '08:00', '09:00', '10:00'], TO = ['17:00', '19:00', '21:00', '23:00'];
type Props = { open: boolean; close: () => void; now: Date; events: CalEvent[]; tasks: Task[]; plus: boolean; plans: () => void; save: (f: (l: Task[]) => Task[], count: number) => void };
export function SloziSheet({ open, close, now, events, tasks, plus, plans, save }: Props) {
  const [mem, setMem] = useStored<Saved>('slozi', FIRST), today = dayKey(now), late = now.getHours() >= 20;
  const [day, setDay] = useState(late ? tomorrow(now) : today), [off, setOff] = useState<string[]>([]), [len, setLen] = useState<Record<string, number>>({});
  useEffect(() => { if (open) { setDay(new Date().getHours() >= 20 ? tomorrow(new Date()) : dayKey(new Date())); setOff([]); setLen({}); } }, [open]);
  const list = useMemo(() => movable(tasks, day, now), [tasks, day, now]), on = (t: Task) => !off.includes(t.id), lenOf = (t: Task) => len[t.id] ?? lengthOf(t);
  const span = frame(day, now, mem.from, mem.to), picked = list.filter(on), ids = new Set(picked.map(t => t.id));
  const { placed, left } = arrange(picked.map(t => ({ id: t.id, len: lenOf(t) })), gaps(events, tasks, ids, span.from, span.to));
  const name = (id: string) => list.find(t => t.id === id)?.title ?? '', free = Math.max(0, TRIES - mem.used), may = plus || free > 0;
  const fixed = [...events.filter(e => !e.allDay && dayKey(new Date(e.start)) === day).map(e => ({ id: `e${e.id}`, at: e.start, title: e.title || tr('Bez naslova'), len: Math.round((e.end - e.start) / 60e3) })),
    ...tasks.filter(t => t.time && t.date === day && !t.done && !ids.has(t.id)).map(t => ({ id: `t${t.id}`, at: new Date(`${day}T${t.time}:00`).getTime(), title: t.title, len: lengthOf(t) }))].filter(r => r.at + r.len * 60e3 > span.from);
  const rows = [...fixed.map(r => ({ ...r, mine: false })), ...placed.map(p => ({ id: p.id, at: p.at, title: name(p.id), len: p.len, mine: true }))].sort((a, b) => a.at - b.at);
  const next = (t: Task) => { const n = LENGTHS.find(l => l > lenOf(t)) ?? LENGTHS[0]; setLen(l => ({ ...l, [t.id]: n })); };
  const done = () => { if (!may) return plans(); if (!plus) setMem(m => ({ ...m, used: m.used + 1 })); save(l => apply(l, placed), placed.length); close(); };
  return (
    <Page open={open} close={close} title={tr('Složi mi dan')}>
      <Text style={f.text}>{tr('Obaveze bez vremena staju u slobodno vreme između onoga što je već zakazano. Ništa se ne menja dok ne dodirneš Upiši.')}</Text>
      <View style={f.row} accessibilityRole="tablist">{!late && <Chip label={tr('Danas')} on={day === today} onPress={() => setDay(today)} />}<Chip label={tr('Sutra')} on={day !== today} onPress={() => setDay(tomorrow(now))} /></View>
      {(day !== today || now.getHours() < 10) && <><Text style={f.label}>{tr('Počinjem u')}</Text><View style={x.wrap}>{FROM.map(v => <Chip key={v} label={v} on={mem.from === v} onPress={() => setMem(m => ({ ...m, from: v }))} />)}</View></>}
      <Text style={f.label}>{tr('Završavam do')}</Text><View style={x.wrap}>{TO.map(v => <Chip key={v} label={v} on={mem.to === v} onPress={() => setMem(m => ({ ...m, to: v }))} />)}</View>

      <Text style={f.h}>{tr('Šta treba da stane')}</Text>
      <Card>{list.map(t => (
        <View key={t.id} style={[s.item, { gap: 8, minHeight: 60 }]}>
          <View style={{ flex: 1, opacity: on(t) ? 1 : 0.45 }}><Text style={s.itemText}>{t.title}</Text>{t.date < today && <Text style={s.sub}>{tr('Ostalo od ranije')}</Text>}</View>
          <Pressable onPress={() => next(t)} style={x.len} accessibilityRole="button" accessibilityLabel={tr`Trajanje: ${lenOf(t)} min`} accessibilityHint={tr('Menja trajanje')}><Text style={x.lenText}>{tr`${lenOf(t)} min`}</Text></Pressable>
          <Pressable onPress={() => setOff(o => (on(t) ? [...o, t.id] : o.filter(i => i !== t.id)))} style={s.hit} accessibilityRole="checkbox" accessibilityState={{ checked: on(t) }} accessibilityLabel={t.title}><Check on={on(t)} /></Pressable>
        </View>))}
        {!list.length && <Text style={s.note}>{tr('Nema obaveza bez vremena. Dodaj ih u Obaveze, pa se vrati.')}</Text>}</Card>
      {list.length > 0 && <Text style={f.note}>{tr('Dodirni minute da promeniš koliko traje.')}</Text>}

      {placed.length > 0 && <><Text style={f.h}>{tr('Predlog rasporeda')}</Text>
        <Card>{rows.map(r => <View key={r.id} style={x.row} accessible>
          <Text style={[x.time, !r.mine && { color: C.soft }]}>{hhmm(r.at)}</Text><View style={[x.bar, { backgroundColor: r.mine ? C.accent : C.line }]} />
          <View style={{ flex: 1 }}><Text style={[s.itemText, !r.mine && { color: C.soft }]}>{r.title}</Text><Text style={s.sub}>{r.mine ? tr`do ${hhmm(r.at + r.len * 60e3)}` : tr('Već zakazano')}</Text></View></View>)}</Card></>}
      {left.length > 0 && <Text style={f.bad}>{tr`Nije stalo: ${left.map(name).join(', ')}. Skrati trajanje, završi kasnije ili ostavi za sutra.`}</Text>}
      {placed.length > 0 && <View style={f.stack}><Lime wide label={may ? tr`Upiši (${placed.length})` : tr('Upiši uz Pro')} onPress={done} /></View>}
      {!plus && <Text style={f.note}>{free > 0 ? tr`Besplatno još: ${plural(free, 'put', 'puta', 'puta')}. Uz Pro nema ograničenja.` : tr('Besplatna slaganja su potrošena. Uz Pro nema ograničenja.')}</Text>}
      {!plus && !free && placed.length > 0 && <View style={f.row}><Btn label={tr('Pogledaj planove')} onPress={plans} /></View>}
    </Page>);
}
const x = sheet(() => ({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, len: { height: 40, minWidth: 76, borderRadius: 20, paddingHorizontal: 12, backgroundColor: C.high, alignItems: 'center', justifyContent: 'center' }, lenText: { color: C.accent, fontFamily: F.strong, fontSize: 15 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58 }, time: { width: 54, color: C.accent, fontFamily: F.head, fontSize: 16 }, bar: { width: 4, alignSelf: 'stretch', marginVertical: 8, borderRadius: 2 },
}));
