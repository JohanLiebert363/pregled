// Ostani u kontaktu: kome se dugo nije javljalo, sa pozivom i porukom na dodir.
import { useEffect, useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { dayKey } from './brief';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { addFriend, byTurn, type Circle, type Friend, MOST_FRIENDS, PACE, patchFriend, sinceTalk, talked, telOf, toCall } from './krug';
import { Fill } from './motion';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { C, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Chip, Lime, s } from './ui';

const go = (url: string, n: string) => { Linking.openURL(url).catch(() => toast(tr`Pozovi broj ${n}.`)); };
export function KrugSheet({ open, close, now, value, set }: { open: boolean; close: () => void; now: Date; value: Circle; set: (f: (v: Circle) => Circle) => void }) {
  const [pick, setPick] = useState<string | null>(null), today = dayKey(now), rows = byTurn(value, now), due = toCall(value, now); useEffect(() => { if (open) setPick(null); }, [open]);
  const add = (t: string) => { if (value.list.length >= MOST_FRIENDS) { toast(tr('Spisak je pun. Obriši nešto staro.')); return false; } const id = `${Date.now()}`; if (!addFriend(value, t, id, now)) { if (t.trim()) toast(tr('To ime je već na spisku.')); return false; } set(v => addFriend(v, t, id, now) ?? v); setPick(id); return true; };
  const put = (id: string, p: Partial<Friend>) => set(v => patchFriend(v, id, p)), done = (q: Friend) => { set(v => talked(v, [q.id], today)); toastUndo(tr`Upisan razgovor: ${q.name}`, () => put(q.id, { log: q.log })); };
  return (
    <Page open={open} close={close} title={tr('Ostani u kontaktu')}>
      <AddBar label={tr('Ime')} hint={tr('Dodaj: baka')} onAdd={add} />
      {value.list.length > 0 && <Card key="danas"><Text style={s.sub}>{due.length ? tr('Javi se') : tr('Sa svima si u toku')}</Text><Text style={f.big}>{due.length ? due.slice(0, 4).map(q => q.name).join(', ') : tr`Sledeći razgovor: ${rows[0].f.name}, za ${plural(rows[0].left, 'dan', 'dana', 'dana')}`}</Text></Card>}
      {rows.map(({ f: q, left }) => { const on = pick === q.id, n = sinceTalk(q, now); return <Card key={q.id}>
        <View style={x.top}><Pressable onPress={() => setPick(on ? null : q.id)} style={x.name} accessibilityRole="button" accessibilityState={{ expanded: on }}><Text style={s.title}>{q.name}</Text><Text style={[s.sub, left < 0 && { color: C.warn }]}>{n === null ? tr('još nema upisanog razgovora') : n === 0 ? tr('razgovor je bio danas') : tr`poslednji razgovor pre ${plural(n, 'dan', 'dana', 'dana')}`}</Text></Pressable>
          {n === 0 ? <Icon name="kvaka" size={22} color={C.good} /> : left <= 0 ? <Lime label={tr('Čuli smo se')} onPress={() => done(q)} /> : <Btn inset label={tr('Čuli smo se')} tip={tr`Čuli smo se: ${q.name}`} onPress={() => done(q)} />}</View>
        <View style={x.track}><Fill style={[x.fill, left < 0 && { backgroundColor: C.warn }]} part={Math.max(0, Math.min(1, left / q.every))} /></View>
        {!!q.ask && !on && <Text style={[s.text, { marginTop: 10 }]}>{q.ask}</Text>}
        {!!q.tel && telOf(q.tel) && <View style={f.row}><Btn inset label={tr('Pozovi')} tip={tr`Pozovi: ${q.name}`} onPress={() => go(`tel:${telOf(q.tel!)}`, q.tel!)} /><Btn inset label={tr('Poruka')} tip={tr`Poruka: ${q.name}`} onPress={() => go(`sms:${telOf(q.tel!)}`, q.tel!)} /></View>}
        {on && <><Text style={f.label}>{tr('Na koliko želiš da se čujete')}</Text><View style={x.wrap}>{PACE.map(p => <Chip key={p} raised label={plural(p, 'dan', 'dana', 'dana')} on={q.every === p} onPress={() => put(q.id, { every: p })} />)}</View>
          <Field inset label={tr('Telefon')} value={q.tel ?? ''} onChangeText={t => put(q.id, { tel: t || undefined })} keyboardType="phone-pad" maxLength={20} placeholder="064 123 4567" />
          <Field inset label={tr('Šta pitati sledeći put')} value={q.ask ?? ''} onChangeText={t => put(q.id, { ask: t || undefined })} maxLength={120} placeholder={tr('Na primer: kako je prošao ispit')} />
          {q.log.length > 0 && <Text style={[s.sub, { marginTop: 12 }]}>{q.log.slice(-6).reverse().map(d => dayMonth(d)).join(', ')}</Text>}
          <View style={f.row}><Btn inset red label={tr('Obriši')} onPress={() => { setPick(null); set(v => ({ list: v.list.filter(w => w.id !== q.id) })); toastUndo(tr`Obrisano: ${q.name}`, () => set(v => ({ list: [...v.list, q] }))); }} /></View></>}</Card>; })}
      {!value.list.length && <Card key="prazno"><Text style={s.text}>{tr('Dodaj ljude do kojih ti je stalo i na koliko želiš da se čujete. Pregled javi kad prođe previše vremena.')}</Text></Card>}
      <Text key="nota" style={f.note}>{tr('Pregled ne čita pozive, poruke ni imenik. Zna samo ono što ovde upišeš, i to ostaje na telefonu. Podsetnik stiže u 18h i ne piše ime.')}</Text>
    </Page>);
}
const x = sheet(() => ({ top: { flexDirection: 'row', alignItems: 'center', gap: 12 }, name: { flex: 1, minHeight: 48, justifyContent: 'center' }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, track: { height: 8, borderRadius: 4, backgroundColor: C.high, overflow: 'hidden', marginTop: 10 }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent } }));
