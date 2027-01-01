// Dnevnik: kakav je bio dan, mesec u bojama i šta ide uz bolje dane. Ostaje na telefonu.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { addDays, dayKey, shortDay } from './brief';
import { dayMonth, MONTHS } from './dates';
import { asks, average, erase, findings, grid, inYear, type Journal, type Mood, MOODS, needed, NOTE, row, write, yearGrid } from './dnevnik';
import type { Focus } from './fokus';
import type { History } from './istorija';
import type { Habit } from './navike';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { Card, Chip, Heading, Lime, s } from './ui';
import { plural, tr } from './i18n';

/** Od crvenog do zelenog, a lice i opis kažu isto i onome ko boje ne razlikuje. */
const TONE: Record<Mood, string> = { 1: '#D9604F', 2: '#E0955A', 3: '#A9A79C', 4: '#8DB96A', 5: '#4FA36A' };
export function Faces({ value, pick }: { value?: Mood; pick: (m: Mood) => void }) {
  return <View style={x.faces} accessibilityRole="radiogroup">{MOODS.map(([m, face, name]) => <Pressable key={m} style={[x.face, value === m && { backgroundColor: TONE[m] }]} onPress={() => pick(m)} accessibilityRole="radio" accessibilityState={{ checked: value === m }} accessibilityLabel={tr(name)}><Text style={x.emoji}>{face}</Text></Pressable>)}</View>;
}
type SetJournal = (f: (j: Journal) => Journal) => void;
type Props = { /** Dan koji se otvara, iz pretrage. */ first?: string; open: boolean; close: () => void; journal: Journal; set: SetJournal; history: History; habits: Habit[]; focus: Focus; now: Date; plus: boolean; plans: () => void };
export function DnevnikSheet({ first, open, close, journal, set, history, habits, focus, now, plus, plans }: Props) {
  const today = dayKey(now), [day, setDay] = useState(today), [ago, setAgo] = useState(0), [back, setBack] = useState(0), e = journal[day];
  useEffect(() => { if (open) { setDay(first ?? dayKey(new Date())); setAgo(0); setBack(0); } }, [open, first]);
  const g = grid(now, ago), mean = average(journal, g.weeks.flat().filter((k): k is string => !!k)), found = plus ? findings(journal, history, habits, focus, now) : [], more = needed(journal, now), n = row(journal, now), yesterday = dayKey(addDays(now, -1));
  const cell = (k: string | null, i: number) => { const m = k && journal[k]?.m, off = !k || k > today; return k ? <Pressable key={k} disabled={off} onPress={() => setDay(k)} style={[x.cell, !!m && { backgroundColor: TONE[m] }, day === k && { borderColor: C.text }, off && { opacity: 0.35 }]} accessibilityRole="button" accessibilityLabel={`${dayMonth(k)}${m ? `, ${tr(MOODS[m - 1][2])}` : ''}`}><Text style={[x.num, !!m && { color: '#14150F' }]}>{+k.slice(8)}</Text></Pressable> : <View key={i} style={[x.cell, { backgroundColor: 'transparent' }]} />; };
  const year = now.getFullYear() - back, kept = inYear(journal, year), yearMean = average(journal, kept);
  return (
    <Page open={open} close={close} title={tr('Dnevnik')}>
      <Text style={f.text}>{day === today ? tr('Kakav je bio dan?') : tr`Kakav je bio dan, ${dayMonth(day)}?`}</Text>
      <Faces value={e?.m} pick={m => set(j => write(j, day, { m }))} />
      <View style={f.row}>{[[today, tr('Danas')], [yesterday, tr('Juče')]].map(([k, l]) => <Chip key={k} label={l} on={day === k} onPress={() => setDay(k)} />)}</View>
      {e && <><Field key={day} tall label={tr('Rečenica o danu')} defaultValue={e.t ?? ''} onChangeText={t => set(j => write(j, day, { t }))} maxLength={NOTE} placeholder={tr(asks(day))} /><View style={f.row}><Btn red label={tr('Obriši ovaj dan')} onPress={() => set(j => erase(j, day))} /></View></>}
      {n > 1 && <Text style={f.note}>{tr`Upisuješ ${plural(n, 'dan', 'dana', 'dana')} zaredom.`}</Text>}
      {plus ? <>
        <Text style={f.h}>{tr('Mesec u bojama')}</Text>
        <Card><View style={x.head}><Btn inset label="‹" onPress={() => setAgo(a => Math.min(24, a + 1))} /><Text style={[s.title, { flex: 1, textAlign: 'center' }]}>{`${tr(MONTHS[g.m])} ${g.y}`}</Text><View style={!ago && { opacity: 0.35 }}><Btn inset label="›" onPress={() => setAgo(a => Math.max(0, a - 1))} /></View></View>
          <View style={x.week}>{g.weeks[1].map(k => <Text key={k} style={x.name}>{shortDay(k!)}</Text>)}</View>{g.weeks.map((w, i) => <View key={`${g.m}-${i}`} style={x.week}>{w.map(cell)}</View>)}
          {mean !== null && <Text style={[s.text, { marginTop: 10 }]}>{tr`Prosek: ${`${mean}`.replace('.', ',')} od 5`}</Text>}</Card>
        <Text style={f.h}>{tr('Godina u bojama')}</Text>
        <Card><View style={x.head}><Btn inset label="‹" onPress={() => setBack(b => Math.min(3, b + 1))} /><Text style={[s.title, { flex: 1, textAlign: 'center' }]}>{year}</Text><View style={!back && { opacity: 0.35 }}><Btn inset label="›" onPress={() => setBack(b => Math.max(0, b - 1))} /></View></View>
          <View accessible accessibilityLabel={tr`Upisanih dana u ${year}: ${kept.length}`}><View style={x.line}>{MONTHS.map(m => <Text key={m} style={x.letter}>{tr(m)[0].toUpperCase()}</Text>)}</View>
            {yearGrid(year).map((l, d) => <View key={d} style={x.line}>{l.map((k, m) => { const mood = k && journal[k]?.m; return <View key={m} style={[x.pixel, !k && { backgroundColor: 'transparent' }, !!k && k > today && { opacity: 0.4 }, !!mood && { backgroundColor: TONE[mood] }]} />; })}</View>)}</View>
          <Text style={[s.text, { marginTop: 10 }]}>{yearMean === null ? tr('U ovoj godini još nema upisa.') : tr`Upisanih dana: ${kept.length}, prosek ${`${yearMean}`.replace('.', ',')} od 5`}</Text></Card>
        <Text style={f.h}>{tr('Šta ti prija')}</Text>
        <Card>{found.map(q => <Text key={q.text} style={[s.itemText, { paddingVertical: 8 }]}>{q.text}</Text>)}{!found.length && <Text style={s.note}>{more ? tr`Upiši još ${plural(more, 'dan', 'dana', 'dana')}, pa Pregled poredi bolje i lošije dane.` : tr('Za sada nema jasne razlike između boljih i lošijih dana.')}</Text>}</Card>
        {found.length > 0 && <Text style={f.note}>{tr('Ovo je poređenje iz tvojih upisa, a ne dokaz da jedno izaziva drugo.')}</Text>}
      </> : <Card><Text style={s.title}>{tr('Vidi šta ti prija')}</Text><Text style={s.text}>{tr('Pro pokazuje mesec u bojama i koje navike, obaveze i dani idu uz tvoje bolje raspoloženje.')}</Text><View style={{ flexDirection: 'row', marginTop: 14 }}><Lime label={tr('Pogledaj planove')} onPress={plans} /></View></Card>}
      <Text style={f.note}>{tr('Dnevnik ostaje na telefonu. AI ga ne vidi.')}</Text>
    </Page>);
}
/** Uveče na pregledu, dok dan nije upisan. */
export const DnevnikCard = ({ set, now, open }: { set: SetJournal; now: Date; open: () => void }) => <View><Heading title={tr('Kakav je bio dan?')} link={tr('Dnevnik')} onLink={open} /><Card><Faces pick={m => { set(j => write(j, dayKey(now), { m })); open(); }} /></Card></View>;
const x = sheet(() => ({
  faces: { flexDirection: 'row', justifyContent: 'space-between', gap: 6, marginVertical: 8 }, face: { flex: 1, maxWidth: 64, height: 60, borderRadius: 24, backgroundColor: C.high, alignItems: 'center', justifyContent: 'center' }, emoji: { fontSize: 30, lineHeight: 38 },
  head: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 }, week: { flexDirection: 'row', gap: 5, marginTop: 5 }, name: { flex: 1, textAlign: 'center', color: C.soft, fontFamily: F.body, fontSize: 13 },
  line: { flexDirection: 'row', gap: 3, marginTop: 3 }, pixel: { flex: 1, height: 11, borderRadius: 3, backgroundColor: C.high }, letter: { flex: 1, textAlign: 'center', color: C.soft, fontFamily: F.body, fontSize: 12 },
  cell: { flex: 1, height: 42, borderRadius: 13, backgroundColor: C.high, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' }, num: { color: C.text, fontFamily: F.strong, fontSize: 14 },
}));
