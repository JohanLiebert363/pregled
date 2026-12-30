// Fokus: krug koji se prazni dok radiš na jednoj obavezi. Zvuk na kraju stiže i kad je aplikacija zatvorena.
import { useEffect, useState } from 'react';
import { AppState, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { dayKey, shortDay, type Task } from './brief';
import { begin, FOCUS, type Focus, FREE_MIN, hours, leftIn, LONG, minutesLeft, mmss, NONE, PAUSES, type Running, settle, stop, todayFocus, weekFocus } from './fokus';
import { Icon } from './icons';
import { Fill } from './motion';
import { askNotify, focusEnd } from './notify';
import { Btn, f, Page } from './Page';
import { useStored } from './store';
import { C, F, sheet } from './theme';
import { Card, Chip, Lime, s } from './ui';
import { tr } from './i18n';

/** Stanje fokusa. Kad vreme istekne, upiše minute i javi `ended`, odmah ili čim se aplikacija ponovo otvori. */
export function useFokus(ended: (was: Running) => void) {
  const [focus, set, ready] = useStored<Focus>(FOCUS, NONE), r = focus.now;
  useEffect(() => {
    if (!ready || !r) return; let t: ReturnType<typeof setTimeout>;
    const look = () => { clearTimeout(t); const left = r.end - Date.now(); if (left > 0) { t = setTimeout(look, Math.min(left, 60e3) + 20); return; } set(v => settle(v, Date.now())); if (left > -10 * 60e3) ended(r); };
    look(); const sub = AppState.addEventListener('change', st => { if (st === 'active') look(); }); return () => { clearTimeout(t); sub.remove(); };
  }, [ready, r]);
  const start = async (q: Omit<Running, 'end'>) => {
    set(v => begin(v, q, Date.now())); const at = Date.now() + q.min * 60e3;
    if (await askNotify().catch(() => false)) await focusEnd(q.pause ? { at, title: tr('Pauza je gotova'), body: tr('Vreme je za nastavak.') } : { at, title: tr('Fokus je gotov'), body: q.title ? tr`${q.title}: ${hours(q.min)}` : hours(q.min) });
  };
  return { focus, start, end: () => { void focusEnd(null); set(v => stop(v, Date.now())); }, clear: () => set(v => ({ ...v, last: null })) };
}
export type Fokus = ReturnType<typeof useFokus>;

/** Sekunde teku samo dok se vide. */
function useTick(on: boolean) { const [, go] = useState(0); useEffect(() => { if (!on) return; const t = setInterval(() => go(n => n + 1), 500); return () => clearInterval(t); }, [on]); return Date.now(); }
const R = 118, WAY = 2 * Math.PI * R;
function Ring({ r }: { r: Running }) {
  const now = useTick(true), left = leftIn(r, now), part = left / (r.min * 60);
  return <View style={x.ring} accessible accessibilityRole="timer" accessibilityLabel={minutesLeft(r, now)}><Svg width={260} height={260}><Circle cx={130} cy={130} r={R} stroke={C.line} strokeWidth={14} fill="none" /><Circle cx={130} cy={130} r={R} stroke={C.accent} strokeWidth={14} strokeLinecap="round" fill="none" strokeDasharray={`${WAY} ${WAY}`} strokeDashoffset={WAY * (1 - part)} transform="rotate(-90 130 130)" /></Svg>
    <View style={x.middle}><Text style={x.time}>{mmss(left)}</Text><Text style={s.sub}>{r.pause ? tr('Pauza') : tr('Fokus')}</Text></View></View>;
}
type Props = { open: boolean; close: () => void; api: Fokus; tasks: Task[]; now: Date; plus: boolean; plans: () => void; /** Štiklira obavezu. */ finish: (t: { id: string; date: string }) => void };
export function FokusSheet({ open, close, api, tasks, now, plus, plans, finish }: Props) {
  const { focus, start, end, clear } = api, [min, setMin] = useState(FREE_MIN), [pick, setPick] = useState(''), today = dayKey(now), r = focus.now, last = focus.last, w = weekFocus(focus, now), before = weekFocus(focus, now, 1);
  const list = tasks.filter(t => !t.done && (t.date <= today)).slice(0, 12), task = list.find(t => t.id === pick), top = Math.max(1, ...w.days.map(d => d.n)), open2 = last?.task && tasks.some(t => t.id === last.task!.id && t.date === last.task!.date && !t.done);
  useEffect(() => { if (open && !plus) setMin(FREE_MIN); }, [open, plus]);
  return (
    <Page open={open} close={close} title={tr('Fokus')}>
      {r ? <View key="traje"><Ring r={r} />{!!r.title && <Text style={x.task}>{r.title}</Text>}<Text style={[f.note, { textAlign: 'center' }]}>{tr('Možeš da zaključaš telefon. Javiću ti kad bude gotovo.')}</Text><View style={x.center}><Btn label={r.pause ? tr('Preskoči pauzu') : tr('Prekini')} onPress={end} /></View></View>
        : last ? <View key="kraj" style={x.done}><Icon name="kvaka" size={56} color={C.accent} /><Text style={x.big}>{tr('Bravo!')}</Text><Text style={[f.text, { textAlign: 'center' }]}>{last.title ? tr`${last.title}: ${hours(last.min)}` : hours(last.min)}</Text>
          <View style={[f.stack, { alignSelf: 'stretch' }]}>{open2 && <Lime wide label={tr('Štikliraj obavezu')} onPress={() => { finish(last.task!); clear(); }} />}
            {PAUSES.map(n => <Btn wide key={n} label={plus ? tr`Pauza ${n} min` : tr`Pauza ${n} min, uz Pro`} onPress={() => { if (plus) void start({ min: n, title: '', pause: true }); else plans(); }} />)}<Btn wide label={tr('Novi fokus')} onPress={clear} /></View></View>
        : <View key="izbor"><Text style={f.text}>{tr('Izaberi jednu stvar i radi samo nju dok se krug ne isprazni.')}</Text>
          <Text style={f.label}>{tr('Koliko dugo')}</Text><View style={x.wrap}>{LONG.map(n => <Chip key={n} label={tr`${n} min`} on={min === n} onPress={() => (plus || n === FREE_MIN ? setMin(n) : plans())} />)}</View>
          {!plus && <Text style={f.note}>{tr('Besplatno je 25 minuta. Druga trajanja, pauze i pregled nedelje su uz Pro.')}</Text>}
          {list.length > 0 && <><Text style={f.label}>{tr('Na čemu radiš')}</Text><View style={x.wrap}>{list.map(t => <Chip key={t.id} label={t.title.length > 34 ? `${t.title.slice(0, 33)}…` : t.title} on={pick === t.id} onPress={() => setPick(p => (p === t.id ? '' : t.id))} />)}</View></>}
          <View style={f.stack}><Lime wide label={tr('Počni')} onPress={() => { void start({ min, title: task?.title ?? '', ...(task && { task: { id: task.id, date: task.date } }) }); }} /></View></View>}
      <Text style={f.h}>{tr('Ova nedelja')}</Text>
      {plus ? <Card><Text style={x.sum}>{hours(w.sum)}</Text><Text style={s.sub}>{before.sum ? tr`Prošle nedelje: ${hours(before.sum)}` : tr`Danas: ${hours(todayFocus(focus, now))}`}</Text>
        <View style={x.chart} accessible accessibilityLabel={w.days.map(d => `${shortDay(d.key)}: ${hours(d.n)}`).join(', ')}>{w.days.map(d => <View key={d.key} style={x.col}><Text style={x.n}>{d.n || ''}</Text><Fill tall={90} part={Math.max(0.03, d.n / top)} style={[x.bar, !d.n && { backgroundColor: C.line }]} /><Text style={s.sub}>{shortDay(d.key)}</Text></View>)}</View></Card>
        : <Card><Text style={s.title}>{tr`Danas: ${hours(todayFocus(focus, now))}`}</Text><Text style={s.text}>{tr('Pro pokazuje celu nedelju po danima i poređenje sa prošlom.')}</Text><View style={{ flexDirection: 'row', marginTop: 14 }}><Lime label={tr('Pogledaj planove')} onPress={plans} /></View></Card>}
    </Page>);
}
/** Na pregledu, samo dok traje. */
export function FokusCard({ r, open }: { r: Running; open: () => void }) {
  const now = useTick(true); return <Card><View style={x.line}><Icon name="meta" color={C.accent} /><View style={{ flex: 1 }}><Text style={s.title}>{r.pause ? tr('Pauza') : r.title || tr('Fokus')}</Text><Text style={s.text}>{minutesLeft(r, now)}</Text></View><Lime label={tr('Otvori')} onPress={open} /></View></Card>;
}
const x = sheet(() => ({
  ring: { alignSelf: 'center', width: 260, height: 260, marginTop: 24 }, middle: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }, time: { color: C.text, fontFamily: F.head, fontSize: 60, lineHeight: 70, fontVariant: ['tabular-nums'] },
  task: { color: C.text, fontFamily: F.head, fontSize: 22, textAlign: 'center', marginTop: 18 }, center: { alignItems: 'center', marginTop: 18 }, done: { alignItems: 'center', marginTop: 24 }, big: { color: C.text, fontFamily: F.head, fontSize: 34, marginTop: 8, marginBottom: 6 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, line: { flexDirection: 'row', alignItems: 'center', gap: 14 }, sum: { color: C.text, fontFamily: F.head, fontSize: 34, lineHeight: 42 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 142, marginTop: 14 }, col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' }, bar: { width: 18, borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: C.accent }, n: { color: C.text, fontFamily: F.strong, fontSize: 13, marginBottom: 4 },
}));
