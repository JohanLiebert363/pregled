// Vitamini i lekovi: jedan dodir upiše u koliko sati je uzeto, a drugi poništi.
import { Text, View } from 'react-native';
import { dayKey } from './brief';
import { tr } from './i18n';
import { Icon } from './icons';
import { addPill, dropPill, MOST_PILLS, type Pills, take, takenToday, tookAt } from './lekovi';
import { f, Page } from './Page';
import { Pressable } from './press';
import { C, sheet } from './theme';
import { AddBar, Card, Check, Heading, s } from './ui';

type SetPills = (f: (p: Pills) => Pills) => void;
const rowsOf = ({ p, set, now, edit }: { p: Pills; set: SetPills; now: Date; edit?: boolean }) => p.list.map(q => { const at = tookAt(p, q.id, dayKey(now)); return (
  <View key={q.id} style={x.row}><Pressable onPress={() => set(v => take(v, q.id, new Date()))} style={x.main} accessibilityRole="checkbox" accessibilityState={{ checked: !!at }} accessibilityLabel={q.title}><Check on={!!at} /><View style={{ flex: 1 }}><Text style={s.itemText}>{q.title}</Text>{!!at && <Text style={s.sub}>{tr`Uzeto u ${at}, dodirni da poništiš`}</Text>}</View></Pressable>
    {edit && <Pressable onPress={() => set(v => dropPill(v, q.id))} style={s.hit} accessibilityRole="button" accessibilityLabel={tr`Obriši: ${q.title}`}><Icon name="zatvori" size={16} color={C.soft} /></Pressable>}</View>); });
export function LekoviSheet({ open, close, value, set, now }: { open: boolean; close: () => void; value: Pills; set: SetPills; now: Date }) {
  const full = value.list.length >= MOST_PILLS;
  return <Page open={open} close={close} title={tr('Vitamini i lekovi')}>
    <AddBar label={tr('Nov vitamin ili lek')} hint={tr('Dodaj: vitamin D')} tip={full ? tr('Spisak je pun. Obriši nešto staro.') : tr('To je već na spisku.')} onAdd={t => { const next = addPill(value, t, `${Date.now()}`); if (next === value) return false; set(() => next); return true; }} />
    <Card>{rowsOf({ p: value, set, now, edit: true })}{!value.list.length && <Text key="prazno" style={s.note}>{tr('Upiši šta uzimaš svaki dan, pa samo štikliraj.')}</Text>}</Card>
    <Text style={f.note}>{tr('Pregled samo beleži šta je uzeto. Za doze i kombinacije pitaj lekara ili farmaceuta. Ostaje na telefonu i AI ga ne vidi.')}</Text></Page>;
}
export const LekoviCard = ({ value, set, now, open }: { value: Pills; set: SetPills; now: Date; open: () => void }) => <View><Heading title={tr`Vitamini i lekovi, ${takenToday(value, now)} od ${value.list.length}`} link={tr('Otvori')} onLink={open} /><Card>{rowsOf({ p: value, set, now })}</Card></View>;
const x = sheet(() => ({ row: { flexDirection: 'row', alignItems: 'center', minHeight: 56 }, main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 52 } }));
