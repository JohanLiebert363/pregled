// Trening: serije po vežbi uz ono od prošlog puta, mapa mišića i trčanja.
import { useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { dayKey } from './brief';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Fill } from './motion';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { Odmor, PlanTreninga } from './PlanTreninga';
import { oneMax, planNow, planState, plates, restOf, type Step as PlanStep, target, WITH_BAR } from './teretana';
import { C, F, sheet } from './theme';
import { addRun, allMoves, beats, bestBy, bestRuns, doneMoves, dropRun, lastTime, type Log, MOST_OWN, MOST_SETS, type Move, type Muscle, MUSCLES, muscleAge, nameOf, parseRun, parseSet, putSets, sayHow, sayTempo, type Set, setsOn, tempo, trained, weekKm } from './trening';
import { AddBar, Card, Chip, Heading, Lime, s } from './ui';

export type SetLog = (f: (l: Log) => Log) => void;
/** Desna polovina tela, leva je njen odraz. Crtano za Pregled. */
const BODY = 'M0 30h9c1 5 5 7 13 9 7 2 9 8 10 16l4 34c1 6 2 12 1 18-1 4-5 4-6 0l-5-22-4-20c-1 12-3 20-2 30 2 14 4 26 3 42l-2 28c-1 12-1 22-2 32 0 5 3 7 3 10H9c-1-4-1-8-1-12L5 150 0 112z';
const FRONT: [Muscle, string][] = [
  ['grudi', 'M1 46c6-3 13-3 17 1 2 5 0 11-5 13-4 2-9 2-12 0z'], ['ramena', 'M19 42c6 0 10 4 11 11-3 3-7 3-9 0-2-4-3-7-2-11z'], ['biceps', 'M24 58c3-1 7-1 8 2l2 14c-3 3-6 3-8 0z'], ['stomak', 'M1 64h9c2 10 2 22 0 34-3 5-6 8-9 9z'], ['butine', 'M3 114c6-2 13-4 18-3 2 14 1 28-3 42-4 3-8 3-10 0z'], ['listovi', 'M9 164c4-3 8-3 10 0 1 11-1 22-3 30h-5c-2-10-3-20-2-30z']];
const BACK: [Muscle, string][] = [
  ['ledja', 'M1 42c6-3 12-3 17 0 2 11 0 22-7 33-3 3-7 4-10 4z'], ['ramena', 'M19 42c6 0 10 4 11 11-3 3-7 3-9 0-2-4-3-7-2-11z'], ['triceps', 'M24 58c3-1 7-1 8 2l2 15c-3 3-6 3-8 0z'], ['krsta', 'M1 82c5 0 9-2 12-5 1 8 1 14 2 20-4 3-9 4-14 4z'], ['zadnjica', 'M1 104c6-3 13-4 19-2 3 8 2 16-2 20-6 3-12 3-17 0z'], ['loza', 'M4 126c6 2 11 2 16 0 1 10 0 20-3 30-3 2-6 2-8 0z'], ['listovi', 'M8 162c4-3 9-3 11 1 1 11-1 20-4 28h-4c-2-9-4-19-3-29z']];
const dec = (n: number) => String(n).replace('.', ',');
const tone = (ago?: number) => (ago === undefined ? C.line : C.accent), dim = (ago?: number) => (ago === undefined ? 1 : ago === 0 ? 1 : ago < 3 ? 0.6 : 0.3);
function Figure({ parts, age, at }: { parts: [Muscle, string][]; age: Partial<Record<Muscle, number>>; at: number }) {
  const half = <G><Path d={BODY} fill={C.high} />{parts.map(([m, d]) => <G key={m}><Path d={d} fill={C.ground} /><Path d={d} fill={tone(age[m])} opacity={dim(age[m])} /></G>)}</G>;
  return <G transform={`translate(${at} 0)`}><Circle cx={0} cy={15} r={12} fill={C.high} /><Rect x={-6} y={24} width={12} height={12} fill={C.high} /><G>{half}</G><G transform="scale(-1 1)">{half}</G></G>;
}
function Muscles({ log, now }: { log: Log; now: Date }) {
  const age = muscleAge(log, now), all = Object.keys(MUSCLES) as Muscle[], rested = all.filter(m => age[m] === undefined);
  return <Card><View style={{ alignItems: 'center' }}><Svg width={270} height={250} viewBox="0 0 220 204" accessibilityLabel={all.map(m => `${tr(MUSCLES[m])}: ${age[m] === undefined ? '–' : age[m] ? plural(age[m]!, 'dan', 'dana', 'dana') : tr('danas')}`).join(', ')}><Figure parts={FRONT} age={age} at={55} /><Figure parts={BACK} age={age} at={165} /></Svg></View>
    <View style={x.keys}>{[[tr('danas'), 0], [tr('pre 1 do 2 dana'), 1], [tr('ove nedelje'), 4]].map(([l, a]) => <View key={l} style={x.key}><View style={[x.dot, { backgroundColor: C.accent, opacity: dim(a as number) }]} /><Text style={s.sub}>{l}</Text></View>)}</View>
    <Text style={[s.text, { marginTop: 8 }]}>{rested.length === all.length ? tr('Upiši prvu seriju i vidi koji mišići su radili.') : rested.length ? tr`Ove nedelje još ništa: ${rested.map(m => tr(MUSCLES[m]).toLowerCase()).join(', ')}` : tr('Celo telo je radilo ove nedelje.')}</Text></Card>;
}
const Step = ({ label, value, by, set }: { label: string; value: number; by: number; set: (n: number) => void }) => <View style={x.step}><Pressable onPress={() => set(Math.max(0, value - by))} style={x.btn} accessibilityRole="button" accessibilityLabel={`${label} −${by}`}><Icon name="minus" size={18} /></Pressable><View style={x.stepMid}><Text style={x.stepNum}>{`${value}`.replace('.', ',')}</Text><Text style={x.stepLabel}>{label}</Text></View><Pressable onPress={() => set(value + by)} style={x.btn} accessibilityRole="button" accessibilityLabel={`${label} +${by}`}><Icon name="plus" size={18} /></Pressable></View>;
function Work({ m, log, day, set, step, added }: { m: Move; log: Log; day: string; set: SetLog; /** Šta plan traži za ovu vežbu. */ step?: PlanStep; /** Serija je upisana, a `n` je koja je po redu. */ added: (n: number) => void }) {
  const sets = setsOn(log, day, m.id), was = lastTime(log, m.id, day), goal = target(log, m.id, day, step), base = sets.at(-1) ?? goal?.set ?? (step && { kg: m.body ? 0 : 20, n: step.n }) ?? was?.sets[0] ?? { kg: m.body ? 0 : 20, n: 10 }, [now, setNow] = useState<Set>(base), put = (l: Set[]) => set(v => putSets(v, day, m.id, l)), top1 = oneMax([...sets, ...(was?.sets ?? [])]), side = WITH_BAR.includes(m.id) && now.kg > 20 ? plates(now.kg) : null, history = bestBy(log, m.id), top = Math.max(1, ...history.map(h => h.best.kg || h.best.n));
  return <Card><Text style={s.title}>{nameOf(m)}</Text><Text style={s.text}>{was ? tr`Prošli put, ${dayMonth(was.key)}: ${was.sets.map(sayHow).join(', ')}` : tr('Prvi put. Kreni lagano.')}</Text>
    {step && <Text key="cilj" style={s.sub}>{goal?.up && !sets.length ? tr`Plan: ${step.s} × ${step.n}. Prošli put je sve izašlo, pa probaj ${dec(goal.set.kg)} kg.` : tr`Plan: ${step.s} × ${step.n}`}</Text>}
    {sets.map((q, i) => { const up = beats(q, was?.sets[i] ?? was?.sets.at(-1)); return <View key={`s${i}`} style={x.set}><Text style={x.no}>{i + 1}</Text><Text style={[s.itemText, { flex: 1 }]}>{sayHow(q)}</Text>{up && <View style={x.up}><Text style={x.upText}>{tr('bolje')}</Text></View>}<Pressable onPress={() => put(sets.filter((_, k) => k !== i))} style={s.hit} accessibilityRole="button" accessibilityLabel={tr`Obriši seriju ${i + 1}`}><Icon name="zatvori" size={16} color={C.soft} /></Pressable></View>; })}
    {sets.length < MOST_SETS && <View key="nova"><View style={x.steps}><Step label="kg" value={now.kg} by={2.5} set={kg => setNow({ ...now, kg })} /><Step label={tr('puta')} value={now.n} by={1} set={n => setNow({ ...now, n })} /></View><View style={{ flexDirection: 'row', marginTop: 12 }}><Lime label={tr`Upiši ${sets.length + 1}. seriju`} onPress={() => { if (now.n) { put([...sets, now]); added(sets.length + 1); } }} /></View></View>}
    {(side?.length || top1) && <Text key="racun" style={[s.sub, { marginTop: 12 }]}>{[side?.length ? tr`Na šipku sa svake strane: ${side.map(dec).join(' + ')}` : '', top1 ? tr`Najviše za jedno ponavljanje, procena: ${dec(top1)} kg` : ''].filter(Boolean).join('. ')}</Text>}
    {history.length > 1 && <View key="istorija" style={x.chart} accessible accessibilityLabel={history.map(h => `${dayMonth(h.key)}: ${sayHow(h.best)}`).join(', ')}>{history.map(h => <View key={h.key} style={x.col}><Text style={x.tiny}>{h.best.kg || h.best.n}</Text><Fill tall={46} part={(h.best.kg || h.best.n) / top} style={[x.bar, { backgroundColor: h.key === day ? C.accent : C.soft }]} /></View>)}</View>}</Card>;
}
export function TreningSheet({ open, close, log, set, now, plus, plans }: { open: boolean; close: () => void; log: Log; set: SetLog; now: Date; plus: boolean; plans: () => void }) {
  const day = dayKey(now), [pick, setPick] = useState<string | null>(null), [own, setOwn] = useState(false), [name, setName] = useState(''), [parts, setParts] = useState<Muscle[]>([]), moves = allMoves(log), done = doneMoves(log, day), runs = [...(log.runs ?? [])].reverse(), best = bestRuns(log), [rest, setRest] = useState<number | null>(null), [planId, setPlanId] = useState<string | null>(null), plan = log.plans?.find(p => p.id === planId) ?? planNow(log, now), state = plan && planState(plan, log, day), at = pick ?? state?.next ?? done.at(-1) ?? null, move = moves.find(m => m.id === at), step = state?.rows.find(q => q.id === at), nextId = state?.next, nextMove = moves.find(m => m.id === nextId);
  // Posle poslednje serije iz plana otvara se sledeća vežba, a odmor se sam odbrojava.
  const added = (id: string, n: number) => { const r = restOf(log), q = state?.rows.find(y => y.id === id), i = state?.rows.findIndex(y => y.id === id) ?? -1, after = q && n >= q.s ? state!.rows.slice(i + 1).find(y => y.done < y.s) ?? state!.rows.find(y => y.id !== id && y.done < y.s) : undefined; if (after) setPick(after.id); if (r && (after || !q || n < q.s)) setRest(Date.now() + r * 1000); };
  const add = (t: string) => { const r = parseRun(t); if (r) { set(l => addRun(l, { id: `${Date.now()}`, d: dayKey(new Date()), ...r })); return true; } const q = parseSet(t, log); if (!q) return false; set(l => putSets(l, day, q.move.id, [...setsOn(l, day, q.move.id), ...q.sets])); setPick(q.move.id); return true; };
  const work = move && <Work key={`${move.id} ${setsOn(log, day, move.id).length ? 1 : 0}`} m={move} log={log} day={day} set={set} step={step} added={n => added(move.id, n)} />; // vežba iz plana stoji odmah ispod plana, a ostale ispod spiska vežbi
  return (
    <Page open={open} close={close} title={tr('Trening')} foot={rest !== null && <Odmor key={rest} end={rest} set={setRest} next={nextMove && nameOf(nextMove)} />}>
      <AddBar label={tr('Nova serija')} hint={tr('Dodaj: čučanj 60x8')} tip={tr('Napiši vežbu i brojeve: „čučanj 60x8”, „sklekovi 3x15” ili „trčanje 5 km 27 min”.')} onAdd={add} />
      <Card><View style={x.line}><Text style={x.big}>{trained(log, now)}<Text style={x.of}>/7</Text></Text><View style={{ flex: 1 }}><Text style={s.title}>{tr('dana sa treningom')}</Text><Text style={s.text}>{done.length ? tr`Danas: ${done.map(id => { const m = moves.find(q => q.id === id); return m ? nameOf(m) : ''; }).filter(Boolean).join(', ')}` : tr('Danas još ništa.')}</Text></View></View></Card>
      <PlanTreninga log={log} set={set} now={now} at={at} pick={setPick} plan={plan} setId={id => { setPlanId(id); setPick(null); }}>{step && work}</PlanTreninga>
      <Heading title={tr('Vežba')} />
      <View style={x.wrap}>{[...moves].sort((a, b) => +done.includes(b.id) - +done.includes(a.id)).map(m => <Chip key={m.id} label={nameOf(m)} on={at === m.id} onPress={() => setPick(m.id)} />)}{log.own.length < MOST_OWN && <Chip label={tr('Nova vežba')} icon={<Icon name="plus" size={16} color={C.accent} />} on={false} onPress={() => setOwn(!own)} />}</View>
      {own && <Card key="nova"><Field label={tr('Naziv vežbe')} value={name} onChangeText={setName} maxLength={40} style={[f.input, { backgroundColor: C.high }]} /><Text style={f.label}>{tr('Šta radi')}</Text><View style={x.wrap}>{(Object.keys(MUSCLES) as Muscle[]).map(m => <Chip raised key={m} label={tr(MUSCLES[m])} on={parts.includes(m)} onPress={() => setParts(l => (l.includes(m) ? l.filter(q => q !== m) : [...l, m]))} />)}</View><View style={f.row}><Lime label={tr('Sačuvaj')} onPress={() => { const t = name.trim(); if (!t) return; const id = `v${Date.now()}`; set(l => ({ ...l, own: [...l.own, { id, name: t, m: parts, body: true }] })); setPick(id); setOwn(false); setName(''); setParts([]); }} /><Btn inset label={tr('Odustani')} onPress={() => setOwn(false)} /></View></Card>}
      {!step && work}
      {move && log.own.includes(move) && <Btn key="brisi" red label={tr('Obriši vežbu')} onPress={() => { set(l => ({ ...l, own: l.own.filter(q => q.id !== move.id) })); setPick(null); }} />}
      <Heading title={tr('Mišići')} />
      {plus ? <Muscles log={log} now={now} /> : <Card><Text style={s.title}>{tr('Mapa mišića')}</Text><Text style={s.text}>{tr('Napred i pozadi: šta je radilo danas, šta pre dan ili dva, a šta čeka.')}</Text><View style={{ flexDirection: 'row', marginTop: 12 }}><Lime label={tr('Vidi uz Pro')} onPress={plans} /></View></Card>}
      <Heading title={tr('Trčanje')} />
      <Card>{best && <View key="najbolje" style={x.facts}>{[[`${weekKm(log, now)} km`, tr('ove nedelje')], [sayTempo(tempo(best.fast)), tr('najbrže')], [`${best.far.km} km`, tr('najduže')]].map(([v, l]) => <View key={l} style={{ flex: 1 }}><Text style={x.fact} numberOfLines={1} adjustsFontSizeToFit>{v.replace('.', ',')}</Text><Text style={s.sub}>{l}</Text></View>)}</View>}
        {runs.slice(0, 10).map(r => <View key={r.id} style={x.set}><View style={{ flex: 1 }}><Text style={s.itemText}>{`${`${r.km}`.replace('.', ',')} km, ${Math.round(r.min)} min`}</Text><Text style={s.sub}>{`${dayMonth(r.d)}, ${sayTempo(tempo(r))}`}</Text></View><Pressable onPress={() => set(l => dropRun(l, r.id))} style={s.hit} accessibilityRole="button" accessibilityLabel={`${tr('Obriši')}: ${r.km} km`}><Icon name="zatvori" size={16} color={C.soft} /></Pressable></View>)}
        {!runs.length && <Text key="prazno" style={s.note}>{tr('Upiši gore, na primer: trčanje 5 km 27 min.')}</Text>}</Card>
      <Text style={f.note}>{tr('Trening ostaje na telefonu i AI ga ne vidi.')}</Text>
    </Page>);
}
const x = sheet(() => ({
  line: { flexDirection: 'row', alignItems: 'center', gap: 16 }, big: { color: C.text, fontFamily: F.head, fontSize: 52, lineHeight: 58 }, of: { color: C.soft, fontSize: 24 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  set: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50 }, no: { width: 20, color: C.soft, fontFamily: F.head, fontSize: 16 }, up: { borderRadius: 11, height: 24, paddingHorizontal: 10, backgroundColor: C.lime, justifyContent: 'center' }, upText: { color: C.ink, fontFamily: F.strong, fontSize: 13 },
  steps: { flexDirection: 'row', gap: 10, marginTop: 12 }, step: { flex: 1, flexDirection: 'row', alignItems: 'center', borderRadius: 22, backgroundColor: C.high, padding: 4 }, btn: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' }, stepMid: { flex: 1, alignItems: 'center' }, stepNum: { color: C.text, fontFamily: F.head, fontSize: 20 }, stepLabel: { color: C.soft, fontFamily: F.body, fontSize: 12 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 70, marginTop: 16 }, col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' }, bar: { width: 16, borderTopLeftRadius: 4, borderTopRightRadius: 4 }, tiny: { color: C.soft, fontFamily: F.strong, fontSize: 12 },
  keys: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'center', marginTop: 6 }, key: { flexDirection: 'row', alignItems: 'center', gap: 6 }, dot: { width: 12, height: 12, borderRadius: 6 }, facts: { flexDirection: 'row', gap: 10, paddingBottom: 8 }, fact: { color: C.text, fontFamily: F.head, fontSize: 20 },
}));
