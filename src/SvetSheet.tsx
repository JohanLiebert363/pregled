// Svet: satovi gradova i kad je svima zgodno za poziv.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { tr } from './i18n';
import { Icon, WxIcon } from './icons';
import { f, Page } from './Page';
import { Pressable } from './press';
import { common, gap, there, TOWNS, type World } from './svet';
import { C, F, sheet } from './theme';
import { toastUndo } from './toast';
import { Card, Chip, s } from './ui';

const clock = (h: number, m = 0) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
export function SvetSheet({ open, close, now, value, set }: { open: boolean; close: () => void; now: Date; value: World; set: (f: (v: World) => World) => void }) {
  const [shift, setShift] = useState(0), at = now.getTime() + shift * 36e5, mine = new Date(at), towns = value.list.flatMap(z => TOWNS.filter(t => t.zone === z)), rest = TOWNS.filter(t => !value.list.includes(t.zone)), free = towns.length ? common(value.list, new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) : [];
  useEffect(() => { if (open) setShift(0); }, [open]);
  return (
    <Page open={open} close={close} title={tr('Svet')}>
      <Card key="ja"><Text style={s.sub}>{shift ? tr('Kad je kod tebe') : tr('Kod tebe je sada')}</Text><Text style={f.big}>{clock(mine.getHours(), mine.getMinutes())}</Text>
        <View style={x.wrap}><Chip raised label={tr('Sat ranije')} on={false} onPress={() => setShift(n => Math.max(-24, n - 1))} /><Chip raised label={tr('Sat kasnije')} on={false} onPress={() => setShift(n => Math.min(24, n + 1))} />{shift !== 0 && <Chip raised label={tr('Sada')} on onPress={() => setShift(0)} />}</View></Card>
      {towns.length > 0 && <Card key="gradovi">{towns.map(t => { const q = there(t.zone, at); return <View key={t.zone} style={x.row}><WxIcon name={q && q.h >= 7 && q.h < 19 ? 'sunce' : 'mesec'} size={22} color={q?.awake ? C.accent : C.soft} /><View style={{ flex: 1 }}><Text style={s.title}>{tr(t.name)}</Text><Text style={s.sub}>{q ? [q.diff ? gap(q.diff) : tr('Isto vreme'), q.day && tr(q.day > 0 ? 'sutra' : 'juče'), !q.awake && tr('verovatno spava')].filter(Boolean).join(', ') : tr('Telefon ne zna ovu zonu.')}</Text></View><Text style={x.time}>{q ? clock(q.h, q.m) : '?'}</Text>
        <Pressable style={x.off} onPress={() => { const was = value; set(v => ({ list: v.list.filter(z => z !== t.zone) })); toastUndo(tr`Obrisano: ${tr(t.name)}`, () => set(() => was)); }} accessibilityRole="button" accessibilityLabel={tr`Skloni: ${tr(t.name)}`}><Icon name="zatvori" size={18} color={C.soft} /></Pressable></View>; })}</Card>}
      {towns.length > 0 && <Card key="poziv"><Text style={s.sub}>{tr('Svi su budni, po tvom vremenu')}</Text><Text style={[s.title, { marginTop: 4 }]}>{free.length ? free.map(q => `${clock(q.from)}-${q.to === 24 ? '24:00' : clock(q.to)}`).join(', ') : tr('Danas nema sata koji svima odgovara.')}</Text><Text style={[s.sub, { marginTop: 4 }]}>{tr('Računa se od 8 do 22h u svakom gradu.')}</Text></Card>}
      <View key="dodaj"><Text style={f.label}>{tr('Dodaj grad')}</Text><View style={x.wrap}>{rest.map(t => <Chip key={t.zone} label={tr(t.name)} on={false} onPress={() => set(v => ({ list: [...v.list, t.zone].slice(-12) }))} />)}</View></View>
      <Text key="nota" style={f.note}>{tr('Letnje i zimsko računanje je uračunato. Radi bez interneta.')}</Text>
    </Page>);
}
const x = sheet(() => ({ row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 6 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, time: { color: C.text, fontFamily: F.head, fontSize: 26, lineHeight: 34 }, off: { width: 40, height: 48, alignItems: 'center', justifyContent: 'center' } }));
