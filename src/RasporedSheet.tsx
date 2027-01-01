// Raspored: dan kao traka sa satima. Obaveza se hvata za ručicu i prevlači, a preklapanje se vidi odmah. Nedelja je uz Pro.
import { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, ScrollView, Text, View } from 'react-native';
import { addDays, type CalEvent, dayKey, dayName, shortDay, type Task } from './brief';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { behind, type Block, blocksOf, clashes, clockOf, DAY, freeFrom, GRID, lanes, late, moveTask, pairs, shiftAll, snap, undo } from './raspored';
import { lengthOf } from './slozi';
import { C, F, sheet } from './theme';
import { Card, Chip, Lime, s } from './ui';

const PX = 1.1, LEFT = 50, SMALL = 0.42;
type Save = (f: (ts: Task[]) => Task[]) => void;
type P = { open: boolean; close: () => void; now: Date; events: CalEvent[]; /** Razvijena ponavljanja. */ tasks: Task[]; stored: Task[]; save: Save; edit: (t: Task) => void; plus: boolean; plans: () => void };
const long = (min: number) => (min % 60 ? (min > 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`) : `${min / 60} h`);

export function RasporedSheet({ open, close, now, events, tasks, stored, save, edit, plus, plans }: P) {
  const today = dayKey(now), [day, setDay] = useState(today), [week, setWeek] = useState(false), [preview, setPreview] = useState(false), [back, setBack] = useState<{ text: string; go: () => void } | null>(null);
  useEffect(() => { if (open) { setDay(dayKey(new Date())); setWeek(false); setPreview(false); setBack(null); } }, [open]);
  const days = useMemo(() => Array.from({ length: 8 }, (_, i) => dayKey(addDays(now, i))), [today]), all = useMemo(() => blocksOf(events, tasks, day), [events, tasks, day]), both = pairs(all).filter(p => p.a.task || p.b.task), min = now.getHours() * 60 + now.getMinutes();
  const loose = tasks.filter(t => !t.done && !t.time && (t.date === day || (day === today && t.date < today))), plan = preview ? late(events, tasks, now) : null;
  /** Svaka izmena može da se vrati, a ono što je u međuvremenu urađeno ostaje. */
  const put = (text: string, f: (ts: Task[]) => Task[]) => { const was = stored, next = f(was); if (next === was) return; save(() => next); setBack({ text, go: () => { save(ts => undo(ts, was, next)); setBack(null); } }); };
  const place = (t: Task, from: number, to = day) => put(tr`${t.title}: ${clockOf(from)}`, ts => moveTask(ts, t, to, from, `${Date.now()}`));
  const free = (t: Task, len: number, skip?: string) => { const at = freeFrom(len, Math.max(day === today ? min : 0, 8 * 60), all, skip); if (at === null) return setBack({ text: tr('Tog dana više nema slobodnog mesta.'), go: () => setBack(null) }); place(t, at); };
  return (
    <Page open={open} close={close} title={tr('Raspored#dan')}>
      <View style={x.bar}><View style={x.wrap} accessibilityRole="tablist"><Chip label={tr('Dan')} on={!week} onPress={() => setWeek(false)} /><Chip label={plus ? tr('Nedelja') : tr('Nedelja uz Pro')} on={week} onPress={() => (plus ? setWeek(true) : plans())} /></View></View>
      {!week && <ScrollView horizontal showsHorizontalScrollIndicator={false} style={x.bleed} contentContainerStyle={x.chips} accessibilityRole="tablist">{days.map((k, i) => <Chip key={k} label={i === 0 ? tr('Danas') : i === 1 ? tr('Sutra') : `${shortDay(k)} ${+k.slice(8)}.`} on={day === k} onPress={() => setDay(k)} />)}</ScrollView>}
      {back && <View key="vrati" style={x.undo}><Text style={x.undoText} numberOfLines={2}>{back.text}</Text><Pressable onPress={back.go} style={x.undoBtn} accessibilityRole="button"><Text style={x.undoLabel}>{tr('Vrati')}</Text></Pressable></View>}
      {week ? <Week key="nedelja" days={days.slice(0, 7)} now={now} events={events} tasks={tasks} go={k => { setDay(k); setWeek(false); }} move={(t, k, from) => place(t, from, k)} /> : <View key="dan">
        {day === today && behind(tasks, now) && <Card>{!plan ? <View style={x.line}><View style={{ flex: 1 }}><Text style={s.title}>{tr('Dan je krenuo bez tebe?')}</Text><Text style={s.text}>{tr('Pomeri sve što čeka od sada, istim redom.')}</Text></View><Lime label={tr('Pomeri dan')} onPress={() => setPreview(true)} /></View>
          : <><Text style={s.title}>{tr('Novi raspored')}</Text>{plan.moved.map(m => <View key={m.task.id} style={x.shift}><Text style={x.was}>{clockOf(m.was)}</Text><Icon name="strelica" size={14} color={C.soft} /><Text style={x.at}>{clockOf(m.from)}</Text><Text style={[s.itemText, { flex: 1 }]} numberOfLines={1}>{m.task.title}</Text></View>)}
            {plan.left.length > 0 && <Text style={s.text}>{tr`Ne staje danas, prelazi na sutra: ${plan.left.map(t => t.title).join(', ')}`}</Text>}
            <View style={f.row}><Lime label={tr('Pomeri')} onPress={() => { const n = new Date(); put(tr('Dan je pomeren.'), ts => shiftAll(ts, late(events, tasks, n), n, `${n.getTime()}`)); setPreview(false); }} /><Btn inset label={tr('Odustani')} onPress={() => setPreview(false)} /></View></>}</Card>}
        {both.slice(0, 3).map(({ a, b, min: m }) => { const mine = b.task ? b : a; return <View key={`${a.id} ${b.id}`} style={x.warn}><Icon name="opasnost" color={C.red} /><View style={{ flex: 1 }}><Text style={s.title}>{tr`Preklapa se ${long(m)}`}</Text><Text style={s.text}>{`${a.title}, ${b.title}`}</Text><View style={f.row}><Btn inset label={tr('Nađi slobodno vreme')} onPress={() => free(mine.task!, mine.to - mine.from, mine.id)} /></View></View></View>; })}
        {loose.length > 0 && <Card><Text style={s.title}>{tr('Bez vremena')}</Text><Text style={s.text}>{tr('Dodirni da stane u prvo slobodno mesto.')}</Text><View style={[x.wrap, { marginTop: 10 }]}>{loose.slice(0, 12).map(t => <Chip key={t.id} raised label={`${t.title}, ${lengthOf(t)} min`} on={false} onPress={() => free(t, lengthOf(t))} />)}</View></Card>}
        <Line all={all} live={day === today ? min : null} drop={(b, from) => place(b.task!, from)} edit={edit} />
        <Text style={f.note}>{tr('Uhvati obavezu za ručicu desno i prevuci je. Dodir na nju otvara izmenu. Ono iz kalendara telefona se ne pomera.')}</Text></View>}
    </Page>);
}
function Line({ all, live, drop, edit }: { all: Block[]; live: number | null; drop: (b: Block, from: number) => void; edit: (t: Task) => void }) {
  const [drag, setDrag] = useState<{ id: string; from: number } | null>(null), [w, setW] = useState(0), first = Math.min(7 * 60, Math.floor(Math.min(DAY, ...all.map(b => b.from), live ?? DAY) / 60) * 60), at = lanes(all);
  const hours = Array.from({ length: (DAY - first) / 60 + 1 }, (_, i) => first + i * 60), room = Math.max(0, w - LEFT);
  return <View style={x.day} onLayout={e => setW(e.nativeEvent.layout.width - 24)}><View style={{ height: (DAY - first) * PX + 20 }}>
    {hours.map(h => <View key={h} pointerEvents="none" style={[x.hour, { top: (h - first) * PX }]}><Text style={x.hourText}>{h < DAY ? clockOf(h) : ''}</Text><View style={x.rule} /></View>)}
    {all.map(b => { const mine = drag?.id === b.id ? drag.from : b.from, l = at.get(b.id)!, hit = b.task?.done ? [] : clashes({ id: b.id, from: mine, to: mine + b.to - b.from }, all), wide = mine !== b.from ? { at: 0, of: 1 } : l;
      return <Piece key={b.id} b={b} from={mine} held={drag?.id === b.id} clash={hit.reduce((a, c) => Math.max(a, c.min), 0)} style={{ top: (mine - first) * PX, height: Math.max(30, (b.to - b.from) * PX - 3), left: LEFT + (room / wide.of) * wide.at, width: Math.max(40, room / wide.of - 4) }} move={from => setDrag({ id: b.id, from })} end={from => { setDrag(null); if (from !== b.from) drop(b, from); }} tap={() => b.task && edit(b.task)} />; })}
    {live !== null && <View pointerEvents="none" style={[x.now, { top: (live - first) * PX }]}><View style={x.nowDot} /><View style={x.nowLine} /></View>}</View></View>;
}
function Piece({ b, from, held, clash, style, move, end, tap }: { b: Block; from: number; held: boolean; clash: number; style: { top: number; height: number; left: number; width: number }; move: (from: number) => void; end: (from: number) => void; tap: () => void }) {
  const len = b.to - b.from, cur = useRef({ b, move, end, last: b.from }); Object.assign(cur.current, { b, move, end }); const short = style.height < 46, over = clash > 0;
  const pan = useMemo(() => {
    const done = () => { cur.current.end(cur.current.last); };
    return PanResponder.create({ onStartShouldSetPanResponder: () => true, onStartShouldSetPanResponderCapture: () => true, onMoveShouldSetPanResponder: () => true, onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => { cur.current.last = cur.current.b.from; cur.current.move(cur.current.b.from); }, onPanResponderMove: (_, g) => { const q = cur.current, n = Math.abs(g.dy) < 6 ? q.b.from : snap(q.b.from + g.dy / PX, q.b.to - q.b.from); if (n !== q.last) { q.last = n; q.move(n); } }, onPanResponderRelease: done, onPanResponderTerminate: done });
  }, []);
  const ink = b.task && !b.task.done ? C.ink : C.text, name = `${clockOf(from)} – ${clockOf(Math.min(DAY - 1, from + len))}`;
  return <View style={[x.piece, style, b.task ? (b.task.done ? { backgroundColor: C.high, opacity: 0.6 } : { backgroundColor: C.lime }) : x.fixed, over && { borderWidth: 2, borderColor: C.red }, held && { zIndex: 5, boxShadow: '0px 6px 18px rgba(0,0,0,0.35)' }]}>
    <Pressable onPress={b.task ? tap : undefined} style={{ flex: 1, paddingVertical: short ? 3 : 7, paddingLeft: 12 }} accessibilityRole={b.task ? 'button' : undefined} accessibilityLabel={`${b.title}, ${name}`}>
      <Text style={[x.pieceTitle, { color: ink }, b.task?.done && { textDecorationLine: 'line-through' }]} numberOfLines={short ? 1 : 2}>{short ? `${clockOf(from)} ${b.title}` : b.title}</Text>{!short && !(over && style.height < 76) && <Text style={[x.pieceTime, { color: ink }]} numberOfLines={1}>{name}</Text>}</Pressable>
    {over && !short && <View style={x.badge} pointerEvents="none"><Text style={x.badgeText}>{tr`preklapa ${long(clash)}`}</Text></View>}
    {b.task && !b.task.done && <View {...pan.panHandlers} style={x.grip} accessible accessibilityRole="adjustable" accessibilityLabel={tr`Pomeri: ${b.title}`} accessibilityValue={{ text: clockOf(from) }} accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={e => end(snap(b.from + (e.nativeEvent.actionName === 'increment' ? GRID : -GRID), len))}>{[0, 1, 2].map(i => <View key={i} style={[x.gripLine, { backgroundColor: ink }]} />)}</View>}</View>;
}
/** Sedam kolona. Dodir na obavezu je podigne, a dodir na dan je tu spusti. */
function Week({ days, now, events, tasks, go, move }: { days: string[]; now: Date; events: CalEvent[]; tasks: Task[]; go: (k: string) => void; move: (t: Task, k: string, from: number) => void }) {
  const [up, setUp] = useState<Block | null>(null), cols = days.map(k => ({ k, all: blocksOf(events, tasks, k) })), first = Math.min(7 * 60, ...cols.flatMap(c => c.all.map(b => Math.floor(b.from / 60) * 60))), tall = (DAY - first) * SMALL;
  const sum = cols.reduce((a, c) => a + c.all.reduce((n, b) => n + b.to - b.from, 0), 0);
  return <><Card><View style={x.head}><View style={{ width: 30 }} />{cols.map(c => <Pressable key={c.k} onPress={() => (up?.task ? (move(up.task, c.k, up.from), setUp(null)) : go(c.k))} style={[x.name, !!up && { backgroundColor: C.high }]} accessibilityRole="button" accessibilityLabel={up ? tr`Prebaci na: ${dayName(c.k)}` : `${dayName(c.k)}: ${plural(c.all.length, 'obaveza', 'obaveze', 'obaveza')}`}><Text style={[s.sub, c.k === dayKey(now) && { color: C.accent, fontFamily: F.strong }]}>{shortDay(c.k)}</Text><Text style={x.num}>{+c.k.slice(8)}</Text></Pressable>)}</View>
    <View style={{ flexDirection: 'row', height: tall + 8, marginTop: 6 }}><View style={{ width: 30 }}>{Array.from({ length: Math.ceil((DAY - first) / 180) }, (_, i) => first + i * 180).map(h => <Text key={h} style={[x.tiny, { position: 'absolute', top: (h - first) * SMALL - 6 }]}>{Math.floor(h / 60)}</Text>)}</View>
      {cols.map(c => { const at = lanes(c.all); return <View key={c.k} style={x.col}>{c.all.map(b => { const l = at.get(b.id)!; return <Pressable key={b.id} disabled={!b.task || b.task.done} onPress={() => setUp(up?.id === b.id ? null : b)} hitSlop={4} style={[x.cell, { top: (b.from - first) * SMALL, height: Math.max(14, (b.to - b.from) * SMALL - 2), left: `${(l.at / l.of) * 100}%`, width: `${100 / l.of}%` }, b.task && !b.task.done ? { backgroundColor: C.lime } : { backgroundColor: C.line }, up?.id === b.id && { borderWidth: 2, borderColor: C.text }]} accessibilityRole="button" accessibilityLabel={`${b.title}, ${clockOf(b.from)}`}><Text style={[x.tiny, { color: b.task && !b.task.done ? C.ink : C.text }]} numberOfLines={2}>{b.title}</Text></Pressable>; })}</View>; })}</View></Card>
    <Text style={f.note}>{up ? tr`${up.title}: dodirni dan na koji ide.` : tr('Dodirni obavezu, pa dan na koji ide. Dodir na dan otvara njegov raspored.')}</Text>
    <Text style={f.note}>{tr`Ukupno zakazano, ${dayMonth(days[0])} – ${dayMonth(days[6])}: ${long(Math.round(sum / 15) * 15)}`}</Text></>;
}
const x = sheet(() => ({
  bar: { marginTop: 4 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, bleed: { marginHorizontal: -20, marginTop: 12, flexGrow: 0 }, chips: { gap: 8, paddingHorizontal: 20 }, line: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  undo: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, borderRadius: 24, backgroundColor: C.text, paddingLeft: 18, paddingRight: 6, marginTop: 12 }, undoText: { flex: 1, color: C.ground, fontFamily: F.strong, fontSize: 15, paddingVertical: 10 }, undoBtn: { height: 38, borderRadius: 19, paddingHorizontal: 16, justifyContent: 'center', backgroundColor: C.lime }, undoLabel: { color: C.ink, fontFamily: F.strong, fontSize: 15 },
  shift: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 40 }, was: { color: C.soft, fontFamily: F.body, fontSize: 15, textDecorationLine: 'line-through' }, at: { color: C.accent, fontFamily: F.head, fontSize: 16, width: 50 },
  warn: { flexDirection: 'row', gap: 12, backgroundColor: C.raised, borderRadius: 26, borderWidth: 2, borderColor: C.red, paddingHorizontal: 16, paddingVertical: 14, marginTop: 12 },
  day: { backgroundColor: C.raised, borderRadius: 26, paddingVertical: 16, paddingHorizontal: 12, marginTop: 12 }, hour: { position: 'absolute', left: 0, right: 0, height: 20, marginTop: -10, flexDirection: 'row', alignItems: 'center' }, hourText: { width: LEFT - 6, color: C.soft, fontFamily: F.body, fontSize: 13, lineHeight: 20 }, rule: { flex: 1, height: 1, backgroundColor: C.line },
  piece: { position: 'absolute', borderRadius: 14, flexDirection: 'row', overflow: 'hidden' }, fixed: { backgroundColor: C.high, borderLeftWidth: 4, borderColor: C.soft }, pieceTitle: { fontFamily: F.strong, fontSize: 15, lineHeight: 19 }, pieceTime: { fontFamily: F.body, fontSize: 13, opacity: 0.8 },
  badge: { position: 'absolute', left: 8, bottom: 6, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, backgroundColor: C.red }, badgeText: { color: C.ground, fontFamily: F.strong, fontSize: 12 }, grip: { width: 44, alignItems: 'center', justifyContent: 'center', gap: 4 }, gripLine: { width: 16, height: 2, borderRadius: 1, opacity: 0.7 },
  now: { position: 'absolute', left: LEFT - 8, right: 0, height: 2, flexDirection: 'row', alignItems: 'center', zIndex: 4 }, nowDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.red }, nowLine: { flex: 1, height: 2, backgroundColor: C.red },
  head: { flexDirection: 'row' }, name: { flex: 1, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }, num: { color: C.text, fontFamily: F.strong, fontSize: 15 }, col: { flex: 1, borderLeftWidth: 1, borderColor: C.line }, cell: { position: 'absolute', borderRadius: 5, paddingHorizontal: 2, overflow: 'hidden' }, tiny: { color: C.soft, fontFamily: F.strong, fontSize: 10, lineHeight: 12 },
}));
