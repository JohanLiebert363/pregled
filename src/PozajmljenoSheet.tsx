// Pozajmljeno: šta je kod koga, do kada, i poruka sa podsećanjem.
import { useEffect, useState } from 'react';
import { Share, Text, View } from 'react-native';
import { dayKey } from './brief';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { Mesec } from './Mesec';
import { Btn, f, Field, Page } from './Page';
import { addLent, backAt, type Lent, type Lents, leftOf, lentText, moved, outNow, parseLent, TERMS } from './pozajmljeno';
import { Pressable } from './press';
import { C, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Chip, Heading, Lime, s } from './ui';

export function PozajmljenoSheet({ open, close, now, value, set, debts }: { open: boolean; close: () => void; now: Date; value: Lents; set: (f: (v: Lents) => Lents) => void; debts: () => void }) {
  const [mine, setMine] = useState(false), [pick, setPick] = useState<string | null>(null), [cal, setCal] = useState(false), rows = outNow(value, now), old = value.list.filter(l => l.done).sort((a, b) => b.done!.localeCompare(a.done!)).slice(0, 15);
  useEffect(() => { if (open) { setPick(null); setCal(false); } }, [open]);
  const add = (t: string) => { const p = parseLent(t, now); if (!p) return false; const q = addLent(value, { ...p, ...(mine && { mine }) }, new Date()); if (!q) { toast(tr('Spisak je pun. Obriši nešto staro.')); return false; } set(v => addLent(v, { ...p, ...(mine && { mine }) }, new Date()) ?? v); return true; };
  const put = (id: string, p: Partial<Lent>) => set(v => moved(v, id, p)), back = (l: Lent) => { setPick(null); put(l.id, { done: dayKey(now) }); toastUndo(tr`Vraćeno: ${l.what}`, () => put(l.id, { done: undefined })); };
  const remind = (l: Lent) => { void Share.share({ message: l.back ? tr`Zdravo! Da te podsetim: ${l.what}. Dogovor je bio do ${dayMonth(l.back)}.` : tr`Zdravo! Da te podsetim: ${l.what}. Kad ti odgovara da mi vratiš?` }).catch(() => {}); };
  const drop = (l: Lent) => { setPick(null); set(v => ({ list: v.list.filter(q => q.id !== l.id) })); toastUndo(tr`Obrisano: ${l.what}`, () => set(v => ({ list: [...v.list, l] }))); };
  const one = (l: Lent) => { const on = pick === l.id, n = leftOf(l, now); return <Card key={l.id}>
    <View style={x.top}><Pressable onPress={() => { setPick(on ? null : l.id); setCal(false); }} style={x.name} accessibilityRole="button" accessibilityState={{ expanded: on }}><Text style={s.title}>{l.what}</Text><Text style={[s.sub, n !== null && n < 0 && { color: C.warn }]}>{lentText(l, now)}</Text></Pressable>
      {n !== null && n <= 0 ? <Lime label={tr('Vraćeno')} onPress={() => back(l)} /> : <Btn inset label={tr('Vraćeno')} onPress={() => back(l)} />}</View>
    {on && <><Field inset label={l.mine ? tr('Od koga je') : tr('Kod koga je')} value={l.who} onChangeText={who => put(l.id, { who })} maxLength={40} placeholder={tr('Na primer: Marko')} />
      <Text style={f.label}>{tr('Do kada')}</Text><View style={x.wrap}>{TERMS.map(t => <Chip key={t} raised label={plural(t, 'dan', 'dana', 'dana')} on={l.back === backAt(l, now, t)} onPress={() => put(l.id, { back: backAt(l, now, t) })} />)}<Chip raised label={tr('Drugi dan')} on={cal} onPress={() => setCal(!cal)} /><Chip raised label={tr('Bez roka')} on={!l.back} onPress={() => put(l.id, { back: undefined })} /></View>
      {cal && <View style={{ marginTop: 10 }}><Mesec value={l.back ?? dayKey(now)} now={now} pick={k => { put(l.id, { back: k }); setCal(false); }} /></View>}
      <View style={f.row}>{!l.mine && <Btn inset label={tr('Podseti porukom')} onPress={() => remind(l)} />}<Btn inset red label={tr('Obriši')} onPress={() => drop(l)} /></View></>}</Card>; };
  const given = rows.filter(l => !l.mine), taken = rows.filter(l => l.mine);
  return (
    <Page open={open} close={close} title={tr('Pozajmljeno')}>
      <View key="smer" style={x.wrap}><Chip label={tr('Dajem nekome')} on={!mine} onPress={() => setMine(false)} /><Chip label={tr('Uzimam od nekoga')} on={mine} onPress={() => setMine(true)} /></View>
      <View key="novo" style={{ marginTop: 12 }}><AddBar label={tr('Šta se pozajmljuje')} hint={tr('Dodaj: bušilica, Marko do petka')} onAdd={add} /></View>
      {given.length > 0 && <View key="dato"><Heading title={tr('Kod drugih')} />{given.map(one)}</View>}
      {taken.length > 0 && <View key="uzeto"><Heading title={tr('Kod mene')} />{taken.map(one)}</View>}
      {!rows.length && <Card key="prazno"><Text style={s.text}>{tr('Knjiga, alat, punjač. Upiši stvar i kod koga je, pa Pregled javi kad je vreme da se vrati.')}</Text></Card>}
      {old.length > 0 && <View key="vraceno"><Heading title={tr('Vraćeno')} /><Card>{old.map(l => <View key={l.id} style={s.item}><View style={{ flex: 1 }}><Text style={s.itemText}>{l.what}</Text><Text style={s.sub}>{[l.who, dayMonth(l.done!)].filter(Boolean).join(', ')}</Text></View><Btn inset label={tr('Ipak nije')} tip={tr`Nije vraćeno: ${l.what}`} onPress={() => put(l.id, { done: undefined })} /></View>)}</Card></View>}
      <View key="novac" style={f.row}><Btn label={tr('Novac je u „Ko kome duguje”')} onPress={debts} /></View>
      <Text key="nota" style={f.note}>{tr('Podsetnik stiže dan ranije i na dan vraćanja. Spisak ostaje na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ top: { flexDirection: 'row', alignItems: 'center', gap: 12 }, name: { flex: 1, minHeight: 48, justifyContent: 'center' }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 } }));
