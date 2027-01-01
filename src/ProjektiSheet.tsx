// Gde ide vreme: dodir na karticu pokreće, drugi prebacuje, a nedelja pokazuje podelu.
import { useEffect, useState } from 'react';
import { Share, Text, View } from 'react-native';
import { dayKey, dayName } from './brief';
import { dayMonth } from './dates';
import { tr } from './i18n';
import { Icon } from './icons';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { addProject, addSpan, clock, dropProject, live, long, type Project, READY, report, spanText, start, stop, type Times, today, week } from './projekti';
import { C, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Chip, Heading, Lime, s } from './ui';

export function ProjektiSheet({ open, close, value, set }: { open: boolean; close: () => void; value: Times; set: (f: (v: Times) => Times) => void }) {
  const [at, setAt] = useState(Date.now()), [pick, setPick] = useState<string | null>(null), [ago, setAgo] = useState(0), on = live(value), now = new Date(at), w = week(value, now, ago), cur = ago ? week(value, now) : w, t = today(value, now), one = value.list.find(p => p.id === pick), run = on && value.list.find(p => p.id === on.p), most = Math.max(1, ...w.days);
  useEffect(() => { if (!open) return; setAt(Date.now()); setAgo(0); setPick(null); }, [open]);
  useEffect(() => { if (!open) return; const q = setInterval(() => setAt(Date.now()), on ? 1000 : 30e3); return () => clearInterval(q); }, [open, !!on]);
  const go = (g: (v: Times, n: number) => Times) => { const n = Date.now(); setAt(n); set(v => g(v, n)); };
  const add = (q: string) => { const r = addProject(value, q, `${Date.now()}`); if (!r) { toast(tr('To već postoji.')); return false; } set(v => addProject(v, q, `${Date.now()}`) ?? v); return true; };
  const enter = (p: Project) => (q: string) => { const r = addSpan(value, p.id, q, new Date()); if (typeof r === 'string') { toast(r === 'loše' ? tr('Upiši od kad do kad, na primer: juče 14-15:30.') : tr('To vreme se preklapa sa onim što je već upisano.')); return false; } set(() => r); return true; };
  const drop = (p: Project) => { const old = value; setPick(null); set(v => dropProject(v, p.id)); toastUndo(tr`Obrisano: ${p.name}`, () => set(v => ({ list: [...v.list, p], spans: [...v.spans, ...old.spans.filter(q => q.p === p.id && (q.to !== undefined || !live(v)))].sort((a, b) => a.from - b.from) }))); };
  if (one) { const mine = [...value.spans].reverse().filter(q => q.p === one.id), sum = cur.list.find(q => q.p.id === one.id)?.min ?? 0; return (
    <Page open={open} close={() => setPick(null)} title={one.name}>
      <Card key="sada"><Text style={s.sub}>{tr('Ove nedelje')}</Text><Text style={f.big}>{one.goal ? `${long(sum)} / ${one.goal} h` : long(sum)}</Text>{!!one.goal && <View style={x.track}><View style={[x.fill, { width: `${Math.min(100, (sum / 60 / one.goal) * 100)}%` }]} /></View>}
        <View style={f.row}>{on?.p === one.id ? <Lime label={tr('Zaustavi')} onPress={() => go(stop)} /> : <Lime label={tr('Kreni')} onPress={() => go((v, n) => start(v, one.id, n))} />}</View></Card>
      <View key="cilj"><Text style={f.label}>{tr('Cilj na nedelju')}</Text><View style={x.wrap}>{[1, 2, 3, 5, 10, 20, 40].map(n => <Chip key={n} label={`${n} h`} on={one.goal === n} onPress={() => set(v => ({ ...v, list: v.list.map(q => (q.id === one.id ? { ...q, goal: q.goal === n ? undefined : n } : q)) }))} />)}</View></View>
      <View key="upis" style={{ marginTop: 18 }}><AddBar label={tr('Upiši ručno')} hint={tr('juče 14-15:30')} onAdd={enter(one)} /></View>
      {mine.length > 0 && <View key="lista"><Heading title={tr('Upisano vreme')} /><Card>{mine.slice(0, 40).map(q => <View key={q.id} style={x.row}><View style={{ flex: 1 }}><Text style={s.itemText}>{dayMonth(dayKey(new Date(q.from)))}</Text><Text style={s.sub}>{spanText(q, at)}</Text></View>
        <Pressable hitSlop={10} onPress={() => { set(v => ({ ...v, spans: v.spans.filter(z => z.id !== q.id) })); toastUndo(tr`Obrisano: ${spanText(q, at)}`, () => set(v => (q.to === undefined && live(v) ? v : { ...v, spans: [...v.spans, q].sort((a, b) => a.from - b.from) }))); }} accessibilityRole="button" accessibilityLabel={tr`Obriši ${spanText(q, at)}`}><Icon name="zatvori" size={18} color={C.soft} /></Pressable></View>)}</Card></View>}
      <View key="brisi" style={f.row}><Btn red label={tr('Obriši sve ovo')} onPress={() => drop(one)} /></View>
    </Page>); }
  return (
    <Page open={open} close={close} title={tr('Gde ide vreme')}>
      <Card key="sada"><Text style={s.sub}>{run ? run.name : tr('Ništa se ne meri')}</Text><Text style={[f.big, { fontVariant: ['tabular-nums'] }]} accessibilityLabel={run ? tr`${run.name}, ${long(Math.round((at - on!.from) / 6e4))}` : undefined}>{run ? clock(at - on!.from) : long(t.all)}</Text><Text style={s.sub}>{run ? tr`Danas ukupno: ${long(t.all)}` : tr('Danas ukupno')}</Text>
        {!!run && <View style={f.row}><Lime label={tr('Zaustavi')} onPress={() => go(stop)} /></View>}</Card>
      {value.list.length > 0 && <View key="lista"><Card>{value.list.map(p => { const is = on?.p === p.id, m = cur.list.find(q => q.p.id === p.id)?.min ?? 0; return <View key={p.id} style={x.row}>
        <Pressable onPress={() => setPick(p.id)} style={{ flex: 1, justifyContent: 'center', minHeight: 56 }} accessibilityRole="button" accessibilityLabel={tr`Otvori ${p.name}`}><Text style={s.itemText}>{p.name}</Text><Text style={s.sub}>{p.goal ? tr`${long(m)} od ${p.goal} h ove nedelje` : tr`${long(m)} ove nedelje`}</Text></Pressable>
        <Btn inset label={is ? tr('Zaustavi') : tr('Kreni')} tip={is ? tr`Zaustavi ${p.name}` : tr`Kreni ${p.name}`} onPress={() => go(is ? stop : (v, n) => start(v, p.id, n))} /></View>; })}</Card></View>}
      <View key="novo" style={{ marginTop: 14 }}><AddBar label={tr('Šta još meriš')} hint={tr('Na primer: nemački')} onAdd={add} /></View>
      {value.list.length < 4 && <View key="gotovo" style={[x.wrap, { marginTop: 12 }]}>{READY.filter(r => !value.list.some(p => p.name === tr(r))).map(r => <Chip key={r} label={tr(r)} on={false} onPress={() => add(tr(r))} />)}</View>}
      {value.spans.length > 0 && <View key="nedelja"><Heading title={`${dayMonth(w.from)} - ${dayMonth(w.to)}`} /><View style={[x.wrap, { marginTop: 10 }]}><Chip label={tr('Prethodna nedelja')} on={false} onPress={() => setAgo(a => Math.min(52, a + 1))} />{ago > 0 && <Chip label={tr('Ova nedelja')} on={false} onPress={() => setAgo(0)} />}</View>
        <Card><Text style={s.title}>{long(w.all)}</Text>{w.all > 0 && <View style={x.days}>{w.days.map((n, i) => <View key={i} style={{ flex: 1, alignItems: 'center', gap: 6 }} accessible accessibilityLabel={`${dayName(w.keys[i])}: ${long(n)}`}><View style={x.col}><View style={[x.bar, { height: `${Math.max(n ? 6 : 0, (n / most) * 100)}%` }]} /></View><Text style={s.sub}>{dayName(w.keys[i]).slice(0, 2)}</Text></View>)}</View>}
          {w.list.map(q => <View key={q.p.id} style={{ marginTop: 14 }}><View style={{ flexDirection: 'row', gap: 12 }}><Text style={[s.itemText, { flex: 1 }]}>{q.p.name}</Text><Text style={s.sub}>{`${long(q.min)}, ${Math.round((q.min / w.all) * 100)}%`}</Text></View><View style={x.track}><View style={[x.fill, { width: `${(q.min / w.all) * 100}%` }]} /></View></View>)}
          {!w.all && <Text style={s.text}>{tr('Te nedelje nema ničega.')}</Text>}</Card>
        {w.all > 0 && <View style={f.row}><Btn label={tr('Pošalji izveštaj')} onPress={() => { Share.share({ message: report(w) }).catch(() => {}); }} /></View>}</View>}
      <Text key="nota" style={f.note}>{tr('Merenje ide i kad je aplikacija zatvorena. Sve ostaje na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64 }, track: { height: 8, borderRadius: 4, backgroundColor: C.high, marginTop: 8, overflow: 'hidden' }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent }, days: { flexDirection: 'row', gap: 6, marginTop: 14 }, col: { height: 80, alignSelf: 'stretch', justifyContent: 'flex-end' }, bar: { borderRadius: 6, backgroundColor: C.accent } }));
