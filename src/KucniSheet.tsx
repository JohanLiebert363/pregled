// Kućni poslovi: sobe, šta je na redu, ko radi i koliko.
import { useEffect, useRef, useState } from 'react';
import { Share, Text, View } from 'react-native';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { Fill } from './motion';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { type Chore, done, due, type Effort, fit, type Home, left, MINUTES, MOST, OFTEN, ROOMS, rooms, save, setPeople, tidy, turn, week } from './kucni';
import { C, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { Card, Chip, Heading, Lime, s } from './ui';

export function KucniSheet({ open, close, now, value, set }: { open: boolean; close: () => void; now: Date; value: Home; set: (f: (v: Home) => Home) => void }) {
  const [edit, setEdit] = useState<Chore | null>(null), [min, setMin] = useState<number | null>(null), [ideas, setIdeas] = useState<string | null>(null), up = (p: Partial<Chore>) => setEdit(e => e && { ...e, ...p });
  const typed = useRef<string | null>(null);
  useEffect(() => { if (!open) { setEdit(null); setMin(null); setIdeas(null); } }, [open]);
  const span = (n: number) => (n === 1 ? tr('Svaki dan') : n === 7 ? tr('Jednom nedeljno') : n === 30 ? tr('Jednom mesečno') : tr`Na ${plural(n, 'dan', 'dana', 'dana')}`), when = (c: Chore) => { const n = left(c, now); return !c.log.length ? tr('još nije rađeno') : n < 0 ? tr`kasni ${plural(-n, 'dan', 'dana', 'dana')}` : n === 0 ? tr('danas') : tr`za ${plural(n, 'dan', 'dana', 'dana')}`; };
  const names = (room: string) => (ROOMS.some(r => r[0] === room) ? tr(room) : room), start = () => setEdit({ id: `${Date.now()}`, title: '', room: 'Kuhinja', every: 7, size: 2, log: [] });
  const finish = (c: Chore) => { const was = value, w = turn(c, value.people); set(v => done(v, c.id, new Date(), w)); toastUndo(w && value.people.length > 1 ? tr`Gotovo: ${c.title}, ${w}.` : tr`Gotovo: ${c.title}.`, () => set(() => was)); };
  const row = (c: Chore) => { const w = value.people.length > 1 ? turn(c, value.people) : undefined, n = left(c, now); return <View key={c.id} style={x.row}><Pressable onPress={() => setEdit(c)} style={{ flex: 1, minHeight: 48, justifyContent: 'center' }} accessibilityRole="button"><Text style={s.itemText}>{c.title}</Text><Text style={[s.sub, n < 0 && { color: C.warn }]}>{[when(c), `${MINUTES[c.size]} min`, w].filter(Boolean).join(', ')}</Text></Pressable><Chip raised label={n <= 0 ? tr('Uradi') : tr('Gotovo')} on={n <= 0} onPress={() => finish(c)} /></View>; };
  if (edit) { const old = value.list.some(c => c.id === edit.id); return (
    <Page open={open} close={() => setEdit(null)} form title={old ? edit.title || tr('Posao') : tr('Nov posao')}>
      <Field key="sta" label={tr('Šta se radi')} value={edit.title} onChangeText={title => up({ title })} maxLength={60} placeholder={tr('Na primer: usisavanje')} />
      <View key="soba"><Text style={f.label}>{tr('Gde')}</Text><View style={x.wrap}>{[...new Set([...ROOMS.map(r => r[0]), ...value.list.map(c => c.room)])].map(r => <Chip key={r} label={names(r)} on={edit.room === r} onPress={() => up({ room: r })} />)}</View></View>
      <View key="razmak"><Text style={f.label}>{tr('Koliko često')}</Text><View style={x.wrap}>{OFTEN.map(n => <Chip key={n} label={span(n)} on={edit.every === n} onPress={() => up({ every: n })} />)}</View></View>
      <View key="koliko"><Text style={f.label}>{tr('Koliko traje')}</Text><View style={x.wrap}>{([1, 2, 3] as Effort[]).map(n => <Chip key={n} label={`${MINUTES[n]} min`} on={edit.size === n} onPress={() => up({ size: n })} />)}</View></View>
      {edit.log.length > 0 && <Text key="ranije" style={f.note}>{tr`Ranije: ${edit.log.slice(-5).reverse().map(q => [dayMonth(q.d), q.w].filter(Boolean).join(' ')).join(', ')}`}</Text>}
      <View key="cuvaj" style={{ marginTop: 24 }}><Lime wide label={tr('Sačuvaj')} onPress={() => { const t = edit.title.trim(); if (!t) return toast(tr('Upiši šta se radi.')); set(v => save(v, { ...edit, title: t[0].toUpperCase() + t.slice(1) })); setEdit(null); }} /></View>
      {old && <View key="brisi" style={f.row}><Btn red label={tr('Obriši')} onPress={() => { const was = value; set(v => ({ ...v, list: v.list.filter(c => c.id !== edit.id) })); setEdit(null); toastUndo(tr`Obrisano: ${edit.title}`, () => set(() => was)); }} /></View>}
    </Page>); }
  const now1 = min ? fit(value, min, now) : due(value, now).slice(0, 5), all = rooms(value, now), part = tidy(value.list, now), split = week(value, now), top = Math.max(1, ...split.map(q => q.min)), more = ROOMS.find(r => r[0] === ideas);
  return (
    <Page open={open} close={close} title={tr('Kućni poslovi')}>
      {value.list.length > 0 && <Card key="kuca"><Text style={s.sub}>{tr('Kuća je sređena')}</Text><Text style={f.big}>{Math.round(part * 100)}%</Text><View style={x.track}><Fill style={x.fill} part={part} /></View></Card>}
      {value.list.length > 0 && <View key="sad"><Heading title={tr('Na redu')} /><View style={[x.wrap, { marginTop: 10 }]}>{[5, 15, 30, 60].map(n => <Chip key={n} label={tr`Imam ${n} min`} on={min === n} onPress={() => setMin(m => (m === n ? null : n))} />)}</View><Card>{now1.map(row)}{!now1.length && <Text style={s.text}>{min && due(value, now).length ? tr('Ništa ne staje u to vreme. Probaj duže.') : tr('Sve je sređeno. Odmori.')}</Text>}</Card></View>}
      {all.map(r => <View key={r.room}><Heading title={names(r.room)} /><Card><View style={[x.track, { marginTop: 4 }]}><Fill style={[x.fill, r.part < 0.34 && { backgroundColor: '#FFC22E' }]} part={Math.max(0.02, r.part)} /></View>{r.list.map(row)}</Card></View>)}
      <View key="dodaj"><Heading title={value.list.length ? tr('Dodaj') : tr('Od koje sobe krećeš?')} /><View style={[x.wrap, { marginTop: 10 }]}>{ROOMS.map(([r]) => <Chip key={r} label={names(r)} on={ideas === r} onPress={() => setIdeas(i => (i === r ? null : r))} />)}</View>
        {more && <View style={[x.wrap, { marginTop: 14 }]}>{more[1].filter(([t]) => !value.list.some(c => c.room === more[0] && c.title === tr(t))).map(([t, every, size]) => <Chip key={t} label={`+ ${tr(t)}`} on={false} onPress={() => (value.list.length >= MOST ? toast(tr('Spisak je pun. Obriši nešto staro.')) : set(v => save(v, { id: `${Date.now()}`, title: tr(t), room: more[0], every, size, log: [] })))} />)}</View>}
        <View style={f.row}><Btn label={tr('Nov posao')} onPress={start} /></View></View>
      {value.list.length > 0 && <View key="ljudi"><Field label={tr('Ko živi u kući')} defaultValue={value.people.join(', ')} onChangeText={t => { typed.current = t; }} onBlur={() => { const t = typed.current; if (t !== null) set(v => setPeople(v, t)); }} maxLength={160} placeholder={tr('Ana, Marko')} /><Text style={f.note}>{tr('Kad upišeš dvoje ili više, poslovi idu u krug.')}</Text>
        {value.people.length > 1 && <Card><Text style={s.sub}>{tr('Poslednjih 7 dana')}</Text>{split.map(q => <View key={q.w} style={x.who}><Text style={[s.itemText, { width: 90 }]} numberOfLines={1}>{q.w}</Text><View style={[x.track, { flex: 1, marginTop: 0 }]}><Fill style={x.fill} part={q.min / top} /></View><Text style={[s.sub, { width: 60, textAlign: 'right' }]}>{`${q.min} min`}</Text></View>)}</Card>}</View>}
      {due(value, now).length > 0 && <View key="salji" style={f.row}><Btn label={tr('Pošalji šta je na redu')} onPress={() => { Share.share({ message: due(value, now).map(c => `• ${c.title}${value.people.length > 1 ? `: ${turn(c, value.people)}` : ''}`).join('\n') }).catch(() => {}); }} /></View>}
      {!value.list.length && <Card key="prazno"><Text style={s.text}>{tr('Dodaj poslove po sobama. Vidiš koja soba čeka, a kad imaš malo vremena, dobiješ ono što u njega staje.')}</Text></Card>}
      <Text key="nota" style={f.note}>{tr('Ostaje na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, track: { height: 8, borderRadius: 4, backgroundColor: C.high, overflow: 'hidden', marginTop: 10 }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent }, who: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 } }));
