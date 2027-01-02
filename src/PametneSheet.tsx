// Pametne liste: pravila se biraju dodirom, a broj pored naziva pokazuje koliko obaveza trenutno odgovara.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import type { Task } from './brief';
import { addSmart, flip, HAS, MAXES, putSmart, READY, rules, type Smart, smartList, type Smarts, WHEN } from './filteri';
import { plural, tr } from './i18n';
import { lists } from './liste';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Chip, Heading, Lime, s } from './ui';

export function PametneSheet({ open, close, now, tasks, value, set, show }: { open: boolean; close: () => void; now: Date; tasks: Task[]; value: Smarts; set: (f: (v: Smarts) => Smarts) => void; /** Otvara listu među obavezama. */ show: (id: string) => void }) {
  const [pick, setPick] = useState<string | null>(null), tags = lists(tasks), left = READY.filter(r => !value.list.some(q => q.name === tr(r.name)));
  useEffect(() => { if (open) setPick(null); }, [open]);
  const add = (q: Omit<Smart, 'id'>, edit: boolean) => { const id = `${Date.now()}`; if (!addSmart(value, q, id)) { toast(tr('Može najviše 12 pametnih lista.')); return false; } set(v => addSmart(v, q, id) ?? v); if (edit) setPick(id); return true; };
  const drop = (q: Smart) => { setPick(null); set(v => ({ list: v.list.filter(a => a.id !== q.id) })); toastUndo(tr`Obrisano: ${q.name}`, () => set(v => ({ list: [...v.list, q] }))); };
  const one = (q: Smart) => { const on = pick === q.id, hit = smartList(tasks, q, now), put = (p: Partial<Smart>) => set(v => putSmart(v, q.id, p)); return <Card key={q.id}>
    <View style={x.top}><Pressable onPress={() => setPick(on ? null : q.id)} style={x.name} accessibilityRole="button" accessibilityState={{ expanded: on }}><Text style={s.title}>{q.name}</Text><Text style={s.sub}>{rules(q)}</Text></Pressable>
      <Lime label={`${hit.length}`} tip={tr`Otvori ${q.name}, ${plural(hit.length, 'obaveza', 'obaveze', 'obaveza')}`} onPress={() => show(q.id)} /></View>
    {on && <><Field inset label={tr('Naziv')} value={q.name} onChangeText={name => put({ name })} maxLength={30} />
      <Text style={f.label}>{tr('Kada')}</Text><View style={x.wrap}><Chip raised label={tr('Bilo kad')} on={!q.when} onPress={() => put({ when: undefined })} />{WHEN.map(([k, l]) => <Chip key={k} raised label={tr(l)} on={q.when === k} onPress={() => put({ when: q.when === k ? undefined : k })} />)}</View>
      <Text style={f.label}>{tr('Kakve')}</Text><View style={x.wrap}>{HAS.map(([k, l]) => <Chip key={k} raised label={tr(l)} on={!!q.has?.includes(k)} onPress={() => put({ has: flip(q.has, k) })} />)}</View>
      <Text style={f.label}>{tr('Koliko traje')}</Text><View style={x.wrap}>{MAXES.map(m => <Chip key={m} raised label={tr`Do ${m} min`} on={q.max === m} onPress={() => put({ max: q.max === m ? undefined : m })} />)}</View>
      {(tags.length > 0 || q.tag) && <><Text style={f.label}>{tr('Lista')}</Text><View style={x.wrap}>{[...new Set([...(q.tag ? [q.tag] : []), ...tags.map(t => t.tag)])].slice(0, 12).map(t => <Chip key={t} raised label={`#${t}`} on={q.tag === t} onPress={() => put({ tag: q.tag === t ? undefined : t })} />)}</View></>}
      <Field inset label={tr('Sadrži reč')} value={q.word ?? ''} onChangeText={word => put({ word: word || undefined })} maxLength={30} placeholder={tr('Na primer: klijent')} />
      <View style={f.row}><Btn inset red label={tr('Obriši')} onPress={() => drop(q)} /></View></>}</Card>; };
  return (
    <Page open={open} close={close} title={tr('Pametne liste')}>
      <AddBar key="nova" label={tr('Nova pametna lista')} hint={tr('Dodaj: telefonski pozivi')} onAdd={t => !!t.trim() && add({ name: t.trim().slice(0, 30) }, true)} />
      {value.list.map(one)}
      {!value.list.length && <Card key="prazno"><Text style={s.text}>{tr('Izabereš pravila, a lista se dalje sama puni. Stoji kao dugme iznad obaveza.')}</Text></Card>}
      {left.length > 0 && <View key="gotove"><Heading title={tr('Gotove')} /><View style={[x.wrap, { marginTop: 10 }]}>{left.map(r => <Chip key={r.name} label={`+ ${tr(r.name)}`} on={false} onPress={() => add({ ...r, name: tr(r.name) }, false)} />)}</View></View>}
      <Text key="nota" style={f.note}>{tr('„Važno” je ono što nosi 20 ili više poena, ili podseća dok ne završiš. „Koliko traje” gleda samo obaveze kojima je trajanje upisano.')}</Text>
    </Page>);
}
const x = sheet(() => ({ top: { flexDirection: 'row', alignItems: 'center', gap: 12 }, name: { flex: 1, minHeight: 48, justifyContent: 'center' }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 } }));
