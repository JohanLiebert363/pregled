// Beba: velika dugmad za jednu ruku, a ispod šta je bilo danas.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { AMOUNTS, type Baby, BEBA, between, days, drop, type Event, isMeal, type Kind, lastMeal, nap, NO_BABY, note, shift, side } from './beba';
import { dayKey, hhmm } from './brief';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { useStored } from './store';
import { toastUndo } from './toast';
import { Card, Chip, Heading, Lime, s } from './ui';

const NAMES: Record<Kind, string> = { leva: 'Leva', desna: 'Desna', flasica: 'Flašica', mokra: 'Mokra pelena', puna: 'Puna pelena', san: 'San#beba' };
const long = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}`);
export function BebaSheet({ open, close }: { open: boolean; close: () => void }) {
  const [v, set] = useStored<Baby>(BEBA, NO_BABY), [at, setAt] = useState(Date.now()), [pick, setPick] = useState<Event | null>(null), [name, setName] = useState(false);
  useEffect(() => { if (!open) return; setAt(Date.now()); setPick(null); setName(false); const t = setInterval(() => setAt(Date.now()), 20e3); return () => clearInterval(t); }, [open]);
  const now = new Date(at), meal = lastMeal(v), gap = between(v, at), turn = side(v), all = days(v, now), today = all[0], ago = (t: number) => long(Math.max(0, Math.floor((at - t) / 6e4)));
  const go = (k: Exclude<Kind, 'san'>, ml?: number) => { const n = Date.now(); setAt(n); set(q => note(q, k, n, ml)); toastUndo(tr`Upisano: ${tr(NAMES[k])}`, () => set(q => ({ ...q, list: q.list.filter(e => e.t !== n || e.k !== k) }))); };
  const big = (k: Exclude<Kind, 'san'>, sub?: string) => <Pressable key={k} style={[x.big, turn === k && { borderColor: C.accent }]} onPress={() => go(k)} accessibilityRole="button"><Text style={x.bigText}>{tr(NAMES[k])}</Text>{!!sub && <Text style={s.sub}>{sub}</Text>}</Pressable>;
  const recent = [...v.list].reverse().filter(e => at - e.t < 36 * 36e5).slice(0, 14);
  return (
    <Page open={open} close={close} title={v.name?.trim() || tr('Beba')}>
      <Card key="obrok"><Text style={s.sub}>{meal ? tr('Od poslednjeg obroka') : tr('Dodirni dugme i vreme se upiše samo.')}</Text>{meal && <><Text style={f.big}>{ago(meal.t)}</Text><Text style={s.sub}>{[`${tr(NAMES[meal.k])} ${hhmm(meal.t)}`, gap !== null && tr`obično na ${long(gap)}`].filter(Boolean).join(', ')}</Text></>}</Card>
      <View key="dojenje" style={x.pair}>{big('leva', turn === 'leva' ? tr('na redu') : undefined)}{big('desna', turn === 'desna' ? tr('na redu') : undefined)}</View>
      <Card key="flasica"><Text style={s.title}>{tr('Flašica')}</Text><View style={[x.wrap, { marginTop: 10 }]}>{AMOUNTS.map(n => <Chip raised key={n} label={`${n} ml`} on={v.ml === n} onPress={() => go('flasica', n)} />)}</View></Card>
      <View key="pelene" style={x.pair}>{big('mokra')}{big('puna')}</View>
      <Card key="san"><Text style={s.title}>{v.sleep ? tr`Spava od ${hhmm(v.sleep)}` : tr('San#beba')}</Text><Text style={s.sub}>{v.sleep ? ago(v.sleep) : tr`Danas: ${long(today.sleep)}`}</Text><View style={{ marginTop: 12 }}><Lime label={v.sleep ? tr('Budna je') : tr('Zaspala je')} onPress={() => { const n = Date.now(); setAt(n); set(q => nap(q, n)); }} /></View></Card>
      {recent.length > 0 && <View key="skoro"><Heading title={tr('Poslednje')} /><Card>{recent.map(e => <Pressable key={`${e.t}${e.k}`} style={x.row} onPress={() => setPick(pick === e ? null : e)} accessibilityRole="button" accessibilityState={{ expanded: pick === e }}><View style={{ flex: 1 }}><Text style={x.name}>{[tr(NAMES[e.k]), e.ml && `${e.ml} ml`, e.to && long(Math.round((e.to - e.t) / 6e4))].filter(Boolean).join(', ')}</Text>
        {pick === e && <View style={f.row}><Btn inset label={tr('10 min ranije')} onPress={() => { set(q => shift(q, e, 10)); setPick(null); }} /><Btn inset red label={tr('Obriši')} onPress={() => { const was = v; set(q => drop(q, e)); setPick(null); toastUndo(tr`Obrisano: ${tr(NAMES[e.k])}`, () => set(() => was)); }} /></View>}</View><Text style={s.sub}>{[dayKey(new Date(e.t)) !== dayKey(now) && tr('juče'), hhmm(e.t)].filter(Boolean).join(' ')}</Text></Pressable>)}</Card></View>}
      <View key="dani"><Heading title={tr('Po danima')} /><Card>{all.map((d, i) => <View key={d.k} style={x.day}><Text style={x.name}>{i ? dayMonth(d.k) : tr('Danas')}</Text><Text style={s.sub}>{[plural(d.meals, 'obrok', 'obroka', 'obroka'), d.ml && `${d.ml} ml`, tr`pelene ${d.wet + d.full}`, tr`san ${long(d.sleep)}`].filter(Boolean).join(', ')}</Text></View>)}</Card></View>
      <View key="ime" style={{ marginTop: 14 }}>{name ? <Field label={tr('Ime')} defaultValue={v.name ?? ''} onChangeText={n => set(q => ({ ...q, name: n }))} maxLength={30} /> : <Btn label={v.name ? tr('Promeni ime') : tr('Upiši ime')} onPress={() => setName(true)} />}</View>
      <Text key="nota" style={f.note}>{tr('Ovo je dnevnik, a ne savet. Ako te nešto brine, pozovi pedijatra. Ostaje na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ pair: { flexDirection: 'row', gap: 10, marginTop: 12 }, big: { flex: 1, minHeight: 84, borderRadius: 26, backgroundColor: C.raised, borderWidth: 2, borderColor: C.raised, alignItems: 'center', justifyContent: 'center', padding: 10 }, bigText: { color: C.text, fontFamily: F.strong, fontSize: 18, lineHeight: 24, textAlign: 'center' }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingVertical: 6 }, day: { paddingVertical: 8 }, name: { color: C.text, fontFamily: F.strong, fontSize: 16, lineHeight: 22 } }));
