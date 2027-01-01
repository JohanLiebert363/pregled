// „Poslednji put”: koliko je prošlo otkad je nešto urađeno i kad je opet vreme.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { addDays, dayKey } from './brief';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Fill } from './motion';
import { Btn, f, Page } from './Page';
import { EVERY, IDEAS, mark, nextDay, sorted, type Since, type Things } from './poslednji';
import { Pressable } from './press';
import { C, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Chip, Heading, Lime, s } from './ui';

const LATE = '#FF6B7D', SOON = '#FFC22E', GOOD = '#5FCFA2';
export function PoslednjiSheet({ open, close, now, value, set, task }: { open: boolean; close: () => void; now: Date; value: Things; set: (f: (v: Things) => Things) => void; /** Upisuje obavezu za taj dan. */ task: (title: string, date: string) => void }) {
  const [pick, setPick] = useState<string | null>(null), today = dayKey(now), rows = sorted(value, now), ago = (q: Since) => (q.ago === null ? tr('još nije upisano') : q.ago === 0 ? tr('danas') : q.ago === 1 ? tr('juče') : tr`pre ${plural(q.ago, 'dan', 'dana', 'dana')}`), due = (q: Since) => (q.left === null ? '' : q.left < 0 ? tr`kasni ${plural(-q.left, 'dan', 'dana', 'dana')}` : q.left === 0 ? tr('vreme je') : tr`još ${plural(q.left, 'dan', 'dana', 'dana')}`);
  const add = (title: string, every: number) => { const t = title.trim().slice(0, 80); if (!t) return false; const id = `${Date.now()}`; set(v => ({ list: [...v.list, { id, title: t[0].toUpperCase() + t.slice(1), every, log: [] }].slice(-200) })); setPick(id); return true; }, span = (n: number) => (n === 0 ? tr('Bez roka') : n === 365 ? tr('Godina') : plural(n, 'dan', 'dana', 'dana'));
  return (
    <Page open={open} close={close} title={tr('Poslednji put')}>
      <AddBar label={tr('Šta pratiš')} hint={tr('Dodaj: zamena filtera')} onAdd={q => add(q, 0)} />
      {rows.map(({ t, s: q }) => { const on = pick === t.id, color = q.left === null ? C.accent : q.left < 0 ? LATE : q.left <= Math.max(1, t.every / 10) ? SOON : GOOD; return <Card key={t.id}><View style={x.top}><Pressable onPress={() => setPick(on ? null : t.id)} style={{ flex: 1, minHeight: 48, justifyContent: 'center' }} accessibilityRole="button" accessibilityState={{ expanded: on }}><Text style={s.title}>{t.title}</Text><Text style={s.sub}>{[ago(q), due(q)].filter(Boolean).join(', ')}</Text></Pressable><Lime label={t.log.includes(today) ? tr('Upisano') : tr('Sada#uradjeno')} onPress={() => { set(v => mark(v, t.id, today)); if (!t.log.includes(today)) toastUndo(`${t.title}: ${tr('danas')}`, () => set(v => mark(v, t.id, today))); }} /></View>
        {t.every > 0 && q.ago !== null && <View style={x.track}><Fill style={[x.fill, { backgroundColor: color }]} part={Math.min(1, q.ago / t.every)} /></View>}
        {on && <><Text style={f.label}>{tr('Na koliko')}</Text><View style={x.wrap}>{EVERY.map(n => <Chip key={n} raised label={span(n)} on={t.every === n} onPress={() => set(v => ({ list: v.list.map(w => (w.id === t.id ? { ...w, every: n } : w)) }))} />)}</View>
          <Text style={f.label}>{tr('Kad je bilo')}</Text><View style={x.wrap}>{[1, 7, 30].map(n => { const k = dayKey(addDays(now, -n)); return <Chip key={n} raised label={n === 1 ? tr('Juče') : tr`Pre ${plural(n, 'dan', 'dana', 'dana')}`} on={t.log.includes(k)} onPress={() => set(v => mark(v, t.id, k))} />; })}</View>{t.log.length > 0 && <Text style={[s.sub, { marginTop: 10 }]}>{t.log.slice(-6).reverse().map(d => dayMonth(d)).join(', ')}{q.usual ? `. ${tr`U proseku na ${plural(q.usual, 'dan', 'dana', 'dana')}.`}` : ''}</Text>}
          <View style={f.row}>{t.every > 0 && <Btn inset label={tr('Dodaj u obaveze')} onPress={() => { const k = nextDay(t, now); task(t.title, k); toast(tr`Zapisano: ${t.title}, ${k === today ? tr('danas') : dayMonth(k)}.`); }} />}<Btn inset red label={tr('Obriši')} onPress={() => set(v => ({ list: v.list.filter(w => w.id !== t.id) }))} /></View></>}</Card>; })}
      {!rows.length && <Card key="prazno"><Text style={s.text}>{tr('Kad je poslednji put zamenjen filter? A zubar? Upiši jednom, pa više ne moraš da pamtiš.')}</Text></Card>}
      <View key="ideje"><Heading title={tr('Ideje')} /><View style={x.wrap}>{IDEAS.filter(([n]) => !value.list.some(t => t.title === tr(n))).map(([n, e]) => <Chip key={n} label={`+ ${tr(n)}`} on={false} onPress={() => add(tr(n), e)} />)}</View></View>
      <Text key="nota" style={f.note}>{tr('Ostaje na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ top: { flexDirection: 'row', alignItems: 'center', gap: 12 }, track: { height: 8, borderRadius: 4, backgroundColor: C.high, overflow: 'hidden', marginTop: 10 }, fill: { height: 8, borderRadius: 4 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 } }));
