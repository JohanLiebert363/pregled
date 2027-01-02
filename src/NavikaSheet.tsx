// Jedna navika: mesec u kom se svaki dan ispravlja, upisane količine, beleška i statistika za poslednjih 26 nedelja.
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { dayKey, weekdayName } from './brief';
import { dayMonth, MONTHS } from './dates';
import { tr } from './i18n';
import { Icon } from './icons';
import { Count } from './motion';
import { addGot, amounts, BACK, doneOn, dueOn, gotOn, type Habit, inMonth, lastMonths, mark, needText, patchHabit, progress, stepOf } from './navike';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { statsOf, WEEKS } from './statistika';
import { C, F, sheet } from './theme';
import { Card, s } from './ui';

const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
const WEEK = [1, 2, 3, 4, 5, 6, 0], num = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');
type Set = (f: (l: Habit[]) => Habit[]) => void;
function Kalendar({ h, now, set }: { h: Habit; now: Date; set: Set }) {
  const today = dayKey(now), here = now.getFullYear() * 12 + now.getMonth(), [at, setAt] = useState(here), [day, setDay] = useState(today), y = Math.floor(at / 12), m = at % 12, sum = inMonth(h, y, m), step = h.need ? stepOf(h.need) : 1;
  const count = new Date(y, m + 1, 0).getDate(), cells = [...Array<null>((new Date(y, m, 1).getDay() + 6) % 7).fill(null), ...Array.from({ length: count }, (_, i) => dayKey(new Date(y, m, i + 1)))]; while (cells.length % 7) cells.push(null);
  const go = (by: number) => { const n = at + by; setAt(n); setDay(n === here ? today : dayKey(new Date(Math.floor(n / 12), n % 12, 1))); }, older = at > here - BACK, newer = at < here;
  return (
    <Card>
      <View style={x.top}><Pressable style={[x.arrow, !older && x.off]} disabled={!older} onPress={() => go(-1)} accessibilityRole="button" accessibilityLabel={tr('Prethodni mesec')}><View style={{ transform: [{ rotate: '180deg' }] }}><Icon name="strelica" size={18} /></View></Pressable>
        <View style={{ alignItems: 'center' }}><Text style={x.name}>{cap(tr(MONTHS[m]))} {y}</Text><Text style={s.sub} accessibilityLiveRegion="polite">{tr`Urađeno dana: ${sum.days}`}{h.need && sum.sum > 0 ? `, ${num(sum.sum)}${h.unit ? ` ${h.unit}` : ''}` : ''}</Text></View>
        <Pressable style={[x.arrow, !newer && x.off]} disabled={!newer} onPress={() => go(1)} accessibilityRole="button" accessibilityLabel={tr('Sledeći mesec')}><Icon name="strelica" size={18} /></Pressable></View>
      <View style={x.line}>{WEEK.map(d => <Text key={d} style={x.head}>{weekdayName(d)[0]}</Text>)}</View>
      {Array.from({ length: cells.length / 7 }, (_, w) => <View key={w} style={x.line}>{cells.slice(w * 7, w * 7 + 7).map((k, i) => { if (!k) return <View key={i} style={x.slot} />; const on = doneOn(h, k), late = k > today, part = !on && gotOn(h, k) > 0; return (
        <Pressable key={k} style={x.slot} disabled={late} onPress={() => (h.need ? setDay(k) : set(l => mark(l, h.id, k)))} accessibilityRole={h.need ? 'button' : 'checkbox'} accessibilityState={h.need ? { selected: k === day, disabled: late } : { checked: on, disabled: late }} accessibilityLabel={dayMonth(k)}>
          <View style={[x.day, part && { backgroundColor: C.high }, on && { backgroundColor: C.lime }, !!h.need && k === day && { borderColor: on ? C.text : C.accent }]}><Text style={[x.num, (late || !dueOn(h, k)) && { color: C.soft }, late && { opacity: 0.5 }, k === today && { color: C.accent }, on && { color: C.ink }]}>{+k.slice(8)}</Text></View></Pressable>); })}</View>)}
      {h.need ? <View style={x.edit}><View style={{ flex: 1 }}><Text style={s.sub}>{day === today ? tr('Danas') : dayMonth(day)}</Text><Text style={x.name}>{needText(h, day)}</Text></View>
        <Btn inset label={`−${step}`} tip={tr`${h.title}, oduzmi ${step}`} onPress={() => set(l => addGot(l, h.id, day, -step))} /><Btn inset label={`+${step}`} tip={tr`${h.title}, dodaj ${step}`} onPress={() => set(l => addGot(l, h.id, day, step))} /></View> : <Text style={[s.sub, { marginTop: 10 }]}>{tr('Dodirni dan koji je ostao bez kvačice ili je ima greškom.')}</Text>}
    </Card>);
}
/** Stubići jedan pored drugog, sa najvećim kao punom visinom. */
const Stubici = ({ list, goal, label }: { list: { k: string; n: number; under: string; on: boolean }[]; /** Crta cilja. */ goal?: number; label: string }) => { const top = Math.max(goal ?? 0, 1, ...list.map(q => q.n)); return (
  <View accessible accessibilityLabel={`${label}: ${list.map(q => num(q.n)).join(', ')}`}><View style={x.chart}>{list.map(q => <View key={q.k} style={[x.bar, { height: `${Math.max(3, (q.n / top) * 100)}%`, backgroundColor: !q.n ? C.line : q.on ? C.accent : C.soft }]} />)}{!!goal && <View style={[x.goal, { bottom: `${(goal / top) * 100}%` }]} />}</View>
    <View style={x.unders}>{list.map(q => <Text key={q.k} style={x.under}>{q.under}</Text>)}</View></View>); };
export function NavikaSheet({ value, close, now, set, plus, pro }: { value: Habit | null; close: () => void; now: Date; set: Set; plus: boolean; pro: () => void }) {
  const last = useRef(value); if (value) last.current = value; // ostaje nacrtana dok se prozor zatvara
  const h = last.current, [note, setNote] = useState(h?.note ?? ''); useEffect(() => { if (value) setNote(value.note ?? ''); }, [value?.id]);
  if (!h) return null;
  const q = statsOf(h, now), facts = [[`${q.total}`, tr('ukupno puta')], q.rate !== null && [`${q.rate}%`, tr('od cilja, za 30 dana')], q.top !== null && [weekdayName(q.top), tr('najčešći dan')]].filter(v => !!v) as [string, string][];
  // Mesec se piše iznad nedelje u kojoj je njegov prvi dan.
  const month = (w: (typeof q.weeks)[number]) => { const first = w.find(d => d?.key.endsWith('-01')); return first ? tr(MONTHS[+first.key.slice(5, 7) - 1]).slice(0, 3) : ''; };
  const days = h.need ? amounts(h, now) : [], got = days.reduce((a, d) => a + d.n, 0), months = lastMonths(h, now);
  return (
    <Page open={!!value} close={close} title={h.title}>
      <Text style={s.sub}>{progress(h, now)}</Text>
      <View style={{ height: 12 }} /><Kalendar key={h.id} h={h} now={now} set={set} />
      {h.need && got > 0 && <View key="kolicina"><Text style={f.h}>{tr('Poslednjih 14 dana')}</Text><Card><Text style={s.title}>{tr`U proseku ${num(got / days.length)}${h.unit ? ` ${h.unit}` : ''} dnevno`}</Text><Stubici label={tr('Poslednjih 14 dana')} goal={h.need} list={days.map(d => ({ k: d.key, n: d.n, on: d.n >= h.need!, under: `${+d.key.slice(8)}` }))} /></Card></View>}
      <Field key="beleska" label={tr('Zašto ti je ovo važno')} value={note} onChangeText={t => { setNote(t); set(l => patchHabit(l, h.id, { note: t.trim() ? t : undefined })); }} placeholder={tr('Na primer: da imam snage za decu')} maxLength={200} />
      <Text style={f.note}>{tr('Ovo piše i u podsetniku za naviku.')}</Text>
      {plus ? <View key="statistika"><Text style={f.h}>{tr('Statistika')}</Text>
        <Card><Count style={x.big} n={q.best} /><Text style={s.title}>{tr('najviše dana zaredom')}</Text></Card>
        <View style={x.facts}>{facts.map(([v, l]) => <View key={l} style={x.fact}><Text style={x.value} numberOfLines={1} adjustsFontSizeToFit>{v}</Text><Text style={s.sub}>{l}</Text></View>)}</View>
        <Text style={f.h}>{tr('Po mesecima')}</Text><Card><Stubici label={tr('Po mesecima')} list={months.map((d, i) => ({ k: `${d.y}-${d.m}`, n: d.n, on: i === months.length - 1, under: `${tr(MONTHS[d.m]).slice(0, 3)} ${d.n}` }))} /></Card>
        <Text style={f.h}>{tr('Poslednjih 26 nedelja')}</Text>
        <Card><View style={x.months}>{q.weeks.map((w, i) => { const m = month(w); return !!m && <Text key={i} style={[x.month, { left: `${(i / WEEKS) * 100}%` }]}>{m}</Text>; })}</View>
          <View style={x.grid} accessible accessibilityLabel={tr`Kvačica za 26 nedelja: ${q.weeks.flat().filter(d => d?.on).length}`}>{q.weeks.map((w, i) => <View key={i} style={x.week}>{w.map((d, n) => <View key={n} style={[x.cell, !d && { backgroundColor: 'transparent' }, d?.on && { backgroundColor: C.accent }]} />)}</View>)}</View></Card>
        <Text style={f.note}>{tr('Svaka kolona je jedna nedelja, od ponedeljka gore do nedelje dole.')}</Text></View>
        : <Card key="pro"><Text style={s.title}>{tr('Statistika je uz Pro')}</Text><Text style={s.sub}>{tr('Najduži niz, koliko držiš cilj, poređenje meseci i poslednjih 26 nedelja.')}</Text><View style={f.row}><Btn inset label={tr('Pogledaj planove')} onPress={pro} /></View></Card>}
    </Page>);
}
const x = sheet(() => ({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, arrow: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }, off: { opacity: 0.35 }, name: { color: C.text, fontFamily: F.strong, fontSize: 17 },
  line: { flexDirection: 'row' }, head: { flex: 1, textAlign: 'center', color: C.soft, fontFamily: F.body, fontSize: 13, paddingVertical: 6 }, slot: { flex: 1, height: 48, alignItems: 'center', justifyContent: 'center' }, day: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' }, num: { color: C.text, fontFamily: F.strong, fontSize: 15 },
  edit: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 }, chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 5, height: 110, marginTop: 16 }, bar: { flex: 1, borderRadius: 6 }, goal: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: C.text, opacity: 0.4 }, unders: { flexDirection: 'row', gap: 5, marginTop: 6 }, under: { flex: 1, textAlign: 'center', color: C.soft, fontFamily: F.body, fontSize: 12 },
  big: { color: C.text, fontFamily: F.head, fontSize: 64, lineHeight: 70 }, facts: { flexDirection: 'row', gap: 10, marginTop: 12 }, fact: { flex: 1, backgroundColor: C.raised, borderRadius: 26, padding: 16 }, value: { color: C.text, fontFamily: F.head, fontSize: 24 },
  grid: { flexDirection: 'row', gap: 3, paddingBottom: 6 }, week: { flex: 1, gap: 3 }, cell: { width: '100%', aspectRatio: 1, borderRadius: 3, backgroundColor: C.line }, months: { height: 18, marginTop: 6 }, month: { position: 'absolute', color: C.soft, fontFamily: F.body, fontSize: 12 },
}));
