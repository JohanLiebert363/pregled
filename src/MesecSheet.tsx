// Mesec: ceo mesec odjednom, a dodir na dan pokazuje sve što je tog dana.
import { useEffect, useMemo, useState } from 'react';
import { Share, Text, View } from 'react-native';
import { type CalEvent, dayKey, dayName, type Task, weekdayName } from './brief';
import { fetchEvents } from './data';
import { dayMonth, MONTHS } from './dates';
import { MOODS } from './dnevnik';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { asText, brief, cellsOf, heat, type Item, itemsOn, type Look, LOOKS, type Sources } from './mesecni';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { type Currency, money } from './racuni';
import { WEEK } from './repeat';
import { C, F, sheet } from './theme';
import { AddBar, Card, Check, Chip, s } from './ui';

const cap = (q: string) => q[0].toUpperCase() + q.slice(1);
const COLOR: Record<Item['kind'], string> = { obaveza: '#E4F91C', dogadjaj: '#7FB2FF', datum: '#FF8FC7', racun: '#FF9B62', smena: '#FFC22E', cas: '#8F7BFF', uradjeno: '#5FCFA2' }, NAME: Record<Item['kind'], string> = { obaveza: 'Obaveza', dogadjaj: 'Kalendar', datum: 'Datum', racun: 'Račun', smena: 'Smena', cas: 'Čas', uradjeno: 'Urađeno' };
export function MesecSheet({ open, close, now, src, cur, add, toggle, edit }: { open: boolean; close: () => void; now: Date; src: Omit<Sources, 'events'> & { events: CalEvent[] }; cur: Currency; /** Upisuje obavezu za izabrani dan. */ add: (text: string, day: string) => boolean; toggle: (t: Task) => void; edit: (t: Task) => void }) {
  const today = dayKey(now), [at, setAt] = useState({ y: now.getFullYear(), m: now.getMonth() }), [day, setDay] = useState(today), [look, setLook] = useState<Look>('obaveze'), [far, setFar] = useState<{ id: string; list: CalEvent[] } | null>(null), id = `${at.y}-${at.m}`;
  useEffect(() => { if (open) { const n = new Date(); setAt({ y: n.getFullYear(), m: n.getMonth() }); setDay(dayKey(n)); } }, [open]);
  // Glavni ekran zna samo za narednih osam dana, pa se kalendar telefona ovde čita za ceo mesec.
  useEffect(() => { if (!open) return; let live = true; fetchEvents(false, { from: new Date(at.y, at.m, 1), to: new Date(at.y, at.m + 1, 1) }).then(list => { if (live && list) setFar({ id, list }); }).catch(() => {}); return () => { live = false; }; }, [open, id]);
  const all = useMemo<Sources>(() => ({ ...src, events: far?.id === id ? far.list : src.events }), [src, far, id]), cells = useMemo(() => cellsOf(at.y, at.m), [id]), days = cells.filter((k): k is string => !!k);
  const items = useMemo(() => Object.fromEntries(days.map(k => [k, itemsOn(all, k, today)])), [all, cells, today]), warm = useMemo(() => (look === 'obaveze' ? {} : heat(all, look, days, cur)), [all, cells, look, cur]), mine = items[day] ?? [];
  const move = (by: number) => { const d = new Date(at.y, at.m + by, 1), y = d.getFullYear(), m = d.getMonth(); setAt({ y, m }); setDay(y === now.getFullYear() && m === now.getMonth() ? today : dayKey(d)); };
  const under = (k: string) => { const q = warm[k]; return !q ? '' : look === 'troskovi' ? brief(q.n) : look === 'navike' ? `${q.n}` : MOODS[q.n - 1]?.[1] ?? ''; }, sum = Object.values(warm).reduce((a, q) => a + q.n, 0), title = day === today ? tr('Danas') : `${dayName(day)}, ${dayMonth(day)}`;
  const line = look === 'troskovi' ? tr`Ukupno ${money(sum, cur)}` : look === 'navike' ? tr`Ukupno ${plural(sum, 'put', 'puta', 'puta')}` : look === 'dnevnik' ? (Object.keys(warm).length ? tr`Upisano ${plural(Object.keys(warm).length, 'dan', 'dana', 'dana')}` : tr('Ovog meseca nema upisanih dana.')) : tr`Ukupno ${plural(days.reduce((a, k) => a + items[k].length, 0), 'stavka', 'stavke', 'stavki')}`;
  return (
    <Page open={open} close={close} title={tr('Mesec#kalendar')}>
      <View key="pogled" style={x.wrap} accessibilityRole="tablist">{(Object.keys(LOOKS) as Look[]).map(k => <Chip key={k} label={tr(LOOKS[k])} on={k === look} onPress={() => setLook(k)} />)}</View>
      <Card key="mreza"><View style={x.top}><Pressable style={x.arrow} onPress={() => move(-1)} accessibilityRole="button" accessibilityLabel={tr('Prethodni mesec')}><View style={{ transform: [{ rotate: '180deg' }] }}><Icon name="strelica" size={18} /></View></Pressable><Text style={s.title}>{cap(tr(MONTHS[at.m]))} {at.y}</Text><Pressable style={x.arrow} onPress={() => move(1)} accessibilityRole="button" accessibilityLabel={tr('Sledeći mesec')}><Icon name="strelica" size={18} /></Pressable></View>
        <View style={x.week}>{WEEK.map(d => <Text key={d} style={x.wd}>{weekdayName(d)[0]}</Text>)}</View>
        {Array.from({ length: cells.length / 7 }, (_, w) => <View key={w} style={x.week}>{cells.slice(w * 7, w * 7 + 7).map((k, i) => { if (!k) return <View key={i} style={x.day} />; const on = k === day, kinds = [...new Set(items[k].map(q => q.kind))].slice(0, 4), q = warm[k]; return <Pressable key={k} onPress={() => setDay(k)} style={x.day} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`${dayMonth(k)}, ${look === 'obaveze' ? plural(items[k].length, 'stavka', 'stavke', 'stavki') : under(k) || tr('ništa')}`}>
          <View style={[x.cell, on && x.on]}>{q && look !== 'dnevnik' && <View style={[x.warm, { opacity: 0.18 + q.part * 0.5 }]} />}<Text style={[x.num, k === today && { color: C.accent }, k < today && look === 'obaveze' && !on && { color: C.soft }]}>{+k.slice(8)}</Text>{look === 'obaveze' ? <View style={x.dots}>{kinds.map(t => <View key={t} style={[x.dot, { backgroundColor: COLOR[t] }]} />)}</View> : <Text style={x.under} numberOfLines={1}>{under(k)}</Text>}</View></Pressable>; })}</View>)}
        <Text style={[s.sub, { marginTop: 8 }]}>{line}</Text></Card>
      {day >= today && <View key={`dodaj${day}`} style={{ marginTop: 12 }}><AddBar label={tr('Nova obaveza za taj dan')} hint={tr('Dodaj: u 18h trening')} onAdd={q => add(q, day)} /></View>}
      <Card key="dan"><Text style={s.title}>{title}</Text>{mine.map(q => <View key={q.id} style={x.row}><View style={[x.bar, { backgroundColor: COLOR[q.kind] }]} /><Pressable disabled={!q.task} onPress={() => q.task && edit(q.task)} style={{ flex: 1, minHeight: 48, justifyContent: 'center' }} accessibilityRole={q.task ? 'button' : undefined}><Text style={[s.itemText, (q.kind === 'uradjeno' || q.task?.done) && x.gone]}>{q.title}</Text><Text style={s.sub}>{[q.time, tr(NAME[q.kind])].filter(Boolean).join(', ')}</Text></Pressable>{q.task && day <= today && <Pressable onPress={() => toggle(q.task!)} style={s.hit} accessibilityRole="checkbox" accessibilityState={{ checked: q.task.done }} accessibilityLabel={q.title}><Check on={q.task.done} /></Pressable>}</View>)}
        {!mine.length && <Text style={s.note}>{day < today ? tr('Za ovaj dan nema ničega.') : tr('Slobodan dan.')}</Text>}{mine.length > 0 && <View style={f.row}><Btn inset label={tr('Pošalji dan')} onPress={() => { Share.share({ message: asText(title, mine) }).catch(() => {}); }} /></View>}</Card>
      <Text key="nota" style={f.note}>{tr('Prošli dani pokazuju šta je tada urađeno.')}</Text>
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, arrow: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }, week: { flexDirection: 'row' }, wd: { flex: 1, textAlign: 'center', color: C.soft, fontFamily: F.body, fontSize: 13, paddingVertical: 6 }, day: { flex: 1, minHeight: 54, padding: 2 }, cell: { flex: 1, minHeight: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: 2, borderColor: 'transparent' }, on: { borderColor: C.accent }, warm: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: C.accent }, num: { color: C.text, fontFamily: F.head, fontSize: 16, lineHeight: 21 }, dots: { flexDirection: 'row', gap: 3, minHeight: 14, alignItems: 'center' }, dot: { width: 6, height: 6, borderRadius: 3 }, under: { color: C.text, fontFamily: F.body, fontSize: 11, lineHeight: 16 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60 }, bar: { width: 4, height: 34, borderRadius: 2 }, gone: { color: C.soft, textDecorationLine: 'line-through' } }));
