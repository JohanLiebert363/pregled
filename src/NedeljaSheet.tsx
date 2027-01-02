// Plan nedelje u tri koraka, a posle toga pregled sa ciljevima.
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { addDays, atTime, type CalEvent, dayKey, dayName, type Task } from './brief';
import { dayMonth } from './dates';
import { hours } from './fokus';
import { plural, tr } from './i18n';
import { DROP, FULL, KEEP, loadOf, type Pick, settle } from './kraj';
import { Fill } from './motion';
import { type Aim, behind, daysOf, MOST_AIMS, pastWeeks, setAims, thisMonday, tick, type Weeks, weekStart } from './nedelja';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { expand } from './repeat';
import { C, F, sheet } from './theme';
import { AddBar, Card, Check, Chip, Heading, Lime, s } from './ui';
import type { Someday } from './vise';

type Props = { open: boolean; close: () => void; now: Date; events: CalEvent[]; /** Sačuvane obaveze, bez primeraka ponavljanih. */ tasks: Task[]; value: Weeks; set: (f: (v: Weeks) => Weeks) => void; plus: boolean; plans: () => void; move: (picks: Record<string, Pick>, count: number) => void; add: (text: string, day: string) => boolean; /** Ideje bez datuma, da dobiju dan. */ someday: Someday; plan: (id: string, day: string) => void };
export function NedeljaSheet({ open, close, now, events, tasks, value, set, plus, plans, move, add, someday, plan }: Props) {
  const [step, setStep] = useState(0), [picks, setPicks] = useState<Record<string, Pick>>({}), [aims, setDraft] = useState<string[]>(['', '', '']), monday = weekStart(now), days = daysOf(monday, now), [day, setDay] = useState(days[0]);
  const begin = () => { setPicks({}); setDraft(Array.from({ length: MOST_AIMS }, (_, i) => value[monday]?.[i]?.t ?? '')); setDay(days[0]); setStep(left.length ? 1 : 2); };
  const left = useMemo(() => behind(tasks, monday, now), [tasks, monday]), pickOf = (t: Task) => picks[t.id] ?? days[0], all = Object.fromEntries(left.map(t => [t.id, pickOf(t)]));
  useEffect(() => { if (open) setStep(0); }, [open]);
  const shown = useMemo(() => expand(step === 1 ? settle(tasks, all) : tasks, now), [tasks, picks, step]), loads = days.map(k => ({ k, ...loadOf(events, shown, k) })), most = Math.max(FULL, ...loads.map(l => l.min));
  const chart = (pick?: boolean) => loads.map(l => <Pressable key={l.k} disabled={!pick} onPress={() => setDay(l.k)} style={x.row} accessibilityRole={pick ? 'radio' : undefined} accessibilityState={pick ? { checked: l.k === day } : undefined} accessibilityLabel={`${dayName(l.k)}: ${plural(l.n, 'stavka', 'stavke', 'stavki')}`}><View style={{ width: 104 }}><Text style={[s.itemText, pick && l.k === day && { color: C.accent, fontFamily: F.strong }]} numberOfLines={1}>{dayName(l.k)}</Text><Text style={s.sub}>{dayMonth(l.k)}</Text></View><View style={x.track}><Fill style={[x.fill, l.min > FULL && { backgroundColor: C.red }]} part={Math.min(1, l.min / most)} /></View><Text style={[s.sub, { width: 62, textAlign: 'right' }]}>{l.n ? hours(l.min) : tr('prazno')}</Text></Pressable>);
  const span = `${dayMonth(monday)} – ${dayMonth(dayKey(addDays(new Date(atTime(monday, '12:00')), 6)))}`, out = { label: tr('Zatvori'), go: close };
  if (step === 1) return (
    <Page open={open} close={() => setStep(0)} title={tr('Šta je ostalo?')} steps={{ at: 1, of: 3, out, back: () => setStep(0), next: { label: tr('Dalje'), go: () => { const n = left.filter(t => pickOf(t) !== KEEP).length; if (n) move(all, n); setStep(2); } } }}>
      <Card key="ostalo">{left.map(t => <View key={t.id} style={{ paddingVertical: 12 }}><Text style={s.itemText}>{t.title}</Text><Text style={s.sub}>{tr`Zakazano za ${dayMonth(t.date)}`}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={x.bleed} contentContainerStyle={x.chips} accessibilityLabel={t.title}>{[...days.map((k): [Pick, string] => [k, dayName(k)]), [KEEP, tr('Ostavi')] as [Pick, string], [DROP, tr('Obriši')] as [Pick, string]].map(([k, l]) => <Chip key={k} raised label={l} on={pickOf(t) === k} onPress={() => (plus || k === days[0] || k === KEEP ? setPicks(v => ({ ...v, [t.id]: k })) : plans())} />)}</ScrollView></View>)}</Card>
      {!plus && <Text key="nota" style={f.note}>{tr`Besplatno sve ide u jedan dan: ${dayName(days[0])}. Uz Pro za svaku obavezu biraš dan.`}</Text>}
    </Page>);
  if (step === 2) return (
    <Page open={open} close={() => setStep(0)} title={tr('Koliko je koji dan pun?')} steps={{ at: 2, of: 3, out, back: () => setStep(left.length ? 1 : 0), next: { label: tr('Dalje'), go: () => setStep(3) } }}>
      <Card key="dani">{chart(true)}</Card>
      <View key="dodaj" style={{ marginTop: 14 }}><AddBar label={tr`Nova obaveza: ${dayName(day)}`} hint={tr`${dayName(day)}: u 18h trening`} onAdd={q => add(q, day)} /></View>
      {someday.list.length > 0 && <View key="jednom"><Heading title={tr('Jednog dana')} /><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>{someday.list.slice(0, 8).map(q => <Chip key={q.id} label={q.t} on={false} onPress={() => plan(q.id, day)} />)}</View></View>}
      <Text key="nota" style={f.note}>{tr('Dodirni dan, pa upiši šta ide u njega. Crveno znači više od osam sati posla.')}</Text>
    </Page>);
  if (step === 3) return (
    <Page open={open} close={() => setStep(0)} title={tr('Tri cilja za nedelju')} steps={{ at: 3, of: 3, out, back: () => setStep(2), next: { label: tr('Sačuvaj plan'), go: () => { const had = value[monday] ?? []; set(v => setAims(v, monday, aims.map(t => t.trim()).filter(Boolean).map((t): Aim => ({ t, done: !!had.find(a => a.t === t)?.done })))); setStep(0); } } }}>
      {aims.map((t, i) => <Field key={`cilj${i}`} label={tr`Cilj ${i + 1}`} value={t} onChangeText={q => setDraft(l => l.map((w, j) => (j === i ? q : w)))} maxLength={80} placeholder={[tr('Šta bi nedelju učinilo dobrom?'), tr('Može i bez ovog'), tr('I bez ovog')][i]} />)}
      <Text key="nota" style={f.note}>{tr('Manje je bolje. I jedan cilj je plan.')}</Text>
    </Page>);
  const now1 = thisMonday(now), list = [now1, ...(monday === now1 ? [] : [monday])].filter(k => value[k]), past = pastWeeks(value, now);
  return (
    <Page open={open} close={close} title={tr('Plan nedelje')}>
      {list.map(k => <View key={k}><Heading title={k === now1 ? tr('Ova nedelja') : tr('Sledeća nedelja')} /><Card>{value[k].map((a, i) => <Pressable key={i} onPress={() => set(v => tick(v, k, i))} style={x.row} accessibilityRole="checkbox" accessibilityState={{ checked: a.done }}><Text style={[s.itemText, { flex: 1 }, a.done && x.gone]}>{a.t}</Text><Check on={a.done} /></Pressable>)}</Card></View>)}
      <Card key="kreni"><Text style={s.title}>{span}</Text><Text style={s.text}>{left.length ? tr`Ostalo je nezavršeno: ${left.length}. Plan ide u tri koraka i traje par minuta.` : tr('Plan ide u tri koraka i traje par minuta.')}</Text><View style={f.row}><Lime label={value[monday] ? tr('Planiraj ponovo') : tr('Isplaniraj nedelju')} onPress={begin} /></View></Card>
      <View key="dani"><Heading title={tr('Koliko je koji dan pun')} /><Card>{chart()}</Card></View>
      {past.length > 0 && <View key="ranije"><Heading title={tr('Ranije nedelje')} /><Card>{past.map(([k, l]) => <View key={k} style={{ paddingVertical: 8 }}><Text style={s.sub}>{tr`Od ${dayMonth(k)}, ispunjeno ${l.filter(a => a.done).length} od ${l.length}`}</Text>{l.map((a, i) => <Text key={i} style={[s.itemText, a.done && x.gone]}>{a.t}</Text>)}</View>)}</Card></View>}
      <Text key="nota" style={f.note}>{tr('Ciljevi ostaju na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 }, track: { flex: 1, height: 10, borderRadius: 5, backgroundColor: C.high, overflow: 'hidden' }, fill: { height: 10, borderRadius: 5, backgroundColor: C.accent }, bleed: { marginHorizontal: -18, marginTop: 10, flexGrow: 0 }, chips: { gap: 8, paddingHorizontal: 18 }, gone: { color: C.soft, textDecorationLine: 'line-through' } }));
