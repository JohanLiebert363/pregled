// Moj dan: krugovi, tri najvažnije stvari, medalje za navike i biljka koja raste od svake kvačice.
import { useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { dayKey, shortDay, type Task } from './brief';
import { closed, type Facts, FLOWERS, type Garden, medals, MOST_TOP, type Plant, plantOf, pickTop, RING, type Ring, ringsOf, setEasy, stageText, type Today, topOf } from './danas';
import { energyOn, type Energy } from './energija';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Fill } from './motion';
import type { Habit } from './navike';
import { f, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { Card, Check, Chip, Heading, s, Toggle } from './ui';

type SetToday = (f: (t: Today) => Today) => void;
const TONES = () => [C.accent, '#5AA9FF', '#FF8FB8', '#FFB23E', '#5BD0A0'];
const say = (r: Ring) => (r.id === 'san' ? tr`${r.n} od ${r.goal} h` : r.id === 'fokus' ? tr`${r.n} od ${r.goal} min` : tr`${r.n} od ${r.goal}`).replace(/(\d)\.(\d)/g, '$1,$2');

function Rings({ rings, size }: { rings: Ring[]; size: number }) {
  const w = size / 13, tones = TONES();
  return <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>{rings.map((r, i) => { const rad = size / 2 - w / 2 - i * (w + 2.5), len = 2 * Math.PI * rad; return <G key={r.id} transform={`rotate(-90 ${size / 2} ${size / 2})`}><Circle cx={size / 2} cy={size / 2} r={rad} stroke={C.high} strokeWidth={w} fill="none" />{r.part > 0 && <Circle cx={size / 2} cy={size / 2} r={rad} stroke={tones[i]} strokeWidth={w} strokeLinecap="round" strokeDasharray={`${Math.max(0.1, len * r.part)} ${len}`} fill="none" />}</G>; })}</Svg>;
}

/** Cvetovi su crtani za Pregled, iste boje u obe teme. */
const PETAL = ['#BFD9FF', '#FF6B7D', '#FFC22E', '#A98BFF', '#FF8FB8'], HEART = ['#FFC22E', '#B93A4E', '#7A4A1E', '#7C5FE0', '#D9517F'], LEAF = '#4FAF6A', STEM = '#3C9558', POT = '#D98355', EARTH = '#8A5433';
function Bloom({ kind, x, y, r }: { kind: number; x: number; y: number; r: number }) {
  const p = PETAL[kind], h = HEART[kind];
  if (kind === 1) return <G><Path d={`M${x - r * 0.8} ${y - r * 0.5}q${r * 0.3} ${r * 0.5} ${r * 0.8} ${-r * 0.6}q${r * 0.5} ${r * 1.1} ${r * 0.8} ${r * 0.6}q${r * 0.2} ${r * 1.5} ${-r * 0.8} ${r * 1.5}t${-r * 0.8} ${-r * 1.5}z`} fill={p} /><Path d={`M${x} ${y - r * 1.1}q${r * 0.45} ${r * 0.9} 0 ${r * 1.9}q${-r * 0.45} ${-r} 0 ${-r * 1.9}z`} fill={h} /></G>;
  if (kind === 3) return <G>{Array.from({ length: 7 }, (_, i) => <Ellipse key={i} cx={x + (i % 2 ? 1 : -1) * r * (i > 4 ? 0.18 : 0.32)} cy={y + r * 0.8 - i * r * 0.36} rx={r * 0.34} ry={r * 0.28} fill={i % 3 ? p : h} />)}</G>;
  const n = kind === 2 ? 14 : kind === 4 ? 6 : 10, long = kind === 4 ? 0.62 : 0.5;
  return <G>{Array.from({ length: n }, (_, i) => { const a = (i * 360) / n; return <Ellipse key={i} cx={x} cy={y - r * 0.68} rx={r * (kind === 4 ? 0.46 : kind === 2 ? 0.17 : 0.2)} ry={r * long} fill={p} transform={`rotate(${a} ${x} ${y})`} />; })}<Circle cx={x} cy={y} r={r * (kind === 2 ? 0.48 : 0.34)} fill={h} /></G>;
}
export function PlantView({ p, size }: { p: Plant; size: number }) {
  const top = 78 - [0, 12, 24, 36, 44, 50][p.stage], leaf = (y: number, d: 1 | -1, k: number) => <Path key={`${y}${d}`} d={`M50 ${y}c${d * 4 * k} ${-8 * k} ${d * 14 * k} ${-9 * k} ${d * 18 * k} ${-6 * k}c${-d * 2 * k} ${7 * k} ${-d * 12 * k} ${9 * k} ${-d * 18 * k} ${6 * k}z`} fill={LEAF} />;
  return <Svg width={size} height={size} viewBox="0 0 100 110">
    {p.stage > 0 && <Path d={`M50 82C49 ${(82 + top) / 2} 51 ${(82 + top) / 2} 50 ${top}`} stroke={STEM} strokeWidth={3.5} strokeLinecap="round" fill="none" />}
    {p.stage === 1 && <>{leaf(top + 2, 1, 0.5)}{leaf(top + 2, -1, 0.5)}</>}{p.stage > 1 && <>{leaf(74, 1, 0.9)}{leaf(68, -1, 0.9)}</>}{p.stage > 2 && <>{leaf(58, 1, 0.8)}{leaf(52, -1, 0.7)}</>}
    {p.stage === 4 && <Ellipse cx={50} cy={top - 3} rx={5} ry={8} fill={HEART[p.kind]} />}{p.stage === 5 && <Bloom kind={p.kind} x={50} y={top - 4} r={13} />}
    <Path d="M30 82h40l-4 21a4 4 0 0 1-4 3H38a4 4 0 0 1-4-3z" fill={POT} /><Path d="M27 78h46a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H27a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2z" fill={POT} /><Ellipse cx={50} cy={79} rx={20} ry={2.4} fill={EARTH} />{p.stage === 0 && <Circle cx={50} cy={76.5} r={2.6} fill={HEART[2]} />}</Svg>;
}

export type Dan = { value: Today; set: SetToday; facts: Facts; tasks: Task[]; habits: Habit[]; garden: Garden; now: Date; toggle: (t: Task) => void; energy: Energy; go: (w: 'energija' | 'voda' | 'fokus') => void };
const Top = ({ t, toggle }: { t: Task; toggle: (t: Task) => void }) => <View style={x.top}><Text style={[s.itemText, { flex: 1 }, t.done && { color: C.soft, textDecorationLine: 'line-through' }]} numberOfLines={2}>{t.title}{t.time ? `, ${t.time}` : ''}</Text><Pressable onPress={() => toggle(t)} style={s.hit} accessibilityRole="checkbox" accessibilityState={{ checked: t.done }} accessibilityLabel={t.title}><Check on={t.done} /></Pressable></View>;

export function DanasSheet({ open, close, ...d }: Dan & { open: boolean; close: () => void }) {
  const { value, set, facts, tasks, habits, garden, now } = d, key = dayKey(now), rings = ringsOf(facts, value, key), tones = TONES(), easy = value.easy === key, top = topOf(value, tasks, key), plant = plantOf(garden), week = medals(habits, now), [all, setAll] = useState(false);
  const rest = tasks.filter(t => !t.done && (t.date === key || t.date < key) && !top.some(q => q.id === t.id)), got = week.filter(m => m.on).length, flowers = Array.from({ length: Math.min(30, plant.grown) }, (_, i) => (plant.grown - 1 - i) % FLOWERS.length);
  return (
    <Page open={open} close={close} title={tr('Moj dan')}>
      <Card><View style={x.rings}><Rings rings={rings} size={148} /><View style={{ flex: 1, gap: 8 }}>{rings.map((r, i) => <View key={r.id} style={x.legend} accessible accessibilityLabel={`${tr(RING[r.id])}: ${say(r)}`}><View style={[x.dot, { backgroundColor: tones[i] }]} /><View style={{ flex: 1 }}><Text style={x.ring}>{tr(RING[r.id])}</Text><Text style={s.sub}>{say(r)}</Text></View>{r.part >= 1 && <Icon name="kvaka" size={18} color={C.accent} />}</View>)}</View></View>
        <View style={x.line}><View style={{ flex: 1 }}><Text style={s.title}>{tr('Lakši dan')}</Text><Text style={s.text}>{tr('Ciljevi za danas su upola manji, osim sna.')}</Text></View><Toggle label={tr('Lakši dan')} value={easy} onChange={() => set(t => setEasy(t, key))} /></View></Card>
      <Heading title={tr('Tri najvažnije')} />
      <Card>{top.map(t => <View key={t.id} style={x.picked}><Pressable onPress={() => set(v => pickTop(v, t.id, key, tasks))} style={s.hit} accessibilityRole="button" accessibilityLabel={tr`Skini: ${t.title}`}><Icon name="zatvori" size={16} color={C.soft} /></Pressable><View style={{ flex: 1 }}><Top t={t} toggle={d.toggle} /></View></View>)}
        {!top.length && <Text key="prazno" style={s.note}>{rest.length ? tr('Izaberi do tri stvari zbog kojih bi dan bio dobar.') : tr('Dodaj obaveze za danas, pa izaberi najvažnije.')}</Text>}
        {top.length < MOST_TOP && rest.length > 0 && <View key="izbor" style={x.wrap}>{rest.slice(0, all ? 40 : 6).map(t => <Chip key={t.id} raised label={t.title.length > 34 ? `${t.title.slice(0, 33)}…` : t.title} on={false} onPress={() => set(v => pickTop(v, t.id, key, tasks))} />)}{rest.length > 6 && !all && <Chip raised label={tr`Još ${rest.length - 6}`} on={false} onPress={() => setAll(true)} />}</View>}</Card>
      <Heading title={tr('Bašta')} />
      <Card><View style={x.plant}><PlantView p={plant} size={130} /><View style={{ flex: 1 }}><Text style={s.title}>{tr(FLOWERS[plant.kind])}</Text><Text style={s.text}>{stageText(plant)}</Text><View style={x.track}><Fill style={x.fill} part={plant.part} /></View><Text style={s.sub}>{tr`Do cveta još: ${plural(plant.left, 'kvačica', 'kvačice', 'kvačica')}`}</Text></View></View>
        {plant.grown > 0 && <View style={x.garden} accessible accessibilityLabel={tr`U bašti: ${plural(plant.grown, 'cvet', 'cveta', 'cvetova')}`}>{flowers.map((k, i) => <Svg key={i} width={44} height={56} viewBox="0 0 44 56"><Path d="M22 24v30" stroke={STEM} strokeWidth={3} strokeLinecap="round" /><Path d="M22 44c4-7 11-7 14-5-2 6-9 8-14 5z" fill={LEAF} /><Bloom kind={k} x={22} y={17} r={13} /></Svg>)}</View>}</Card>
      <Text style={f.note}>{tr('Svaka završena obaveza i svaka navika je jedna kvačica. Propušten dan ništa ne oduzima.')}</Text>
      {week.some(m => m.on || !m.ahead) && habits.length > 0 && <View key="medalje"><Heading title={tr('Medalje za navike')} /><Card><View style={x.week}>{week.map(m => <View key={m.key} style={x.day}><Text style={s.sub}>{shortDay(m.key)}</Text><View style={[x.medal, m.on ? { backgroundColor: '#FFC22E' } : m.ahead && { opacity: 0.4 }]}>{m.on && <Icon name="kvaka" size={20} color="#3A2A00" />}</View></View>)}</View><Text style={s.text}>{got ? tr`Ove nedelje: ${plural(got, 'medalja', 'medalje', 'medalja')}` : tr('Obeleži sve dnevne navike i dan dobija medalju.')}</Text></Card></View>}
      <Text style={f.label}>{tr('Cilj za fokus, minuta dnevno')}</Text><View style={x.wrap}>{[15, 25, 50, 90, 120].map(n => <Chip key={n} label={`${n}`} on={value.goals.fokus === n} onPress={() => set(t => ({ ...t, goals: { ...t.goals, fokus: n } }))} />)}</View>
      <Text style={f.label}>{tr('Cilj za san, sati')}</Text><View style={x.wrap}>{[6, 7, 7.5, 8, 9].map(n => <Chip key={n} label={`${n}`.replace('.', ',')} on={value.goals.san === n} onPress={() => set(t => ({ ...t, goals: { ...t.goals, san: n } }))} />)}</View>
      <Text style={f.note}>{facts.sleep === null ? tr('San i koraci se pojave kad ih povežeš na kartici Koraci i san. Sve ostaje na telefonu.') : tr('Sve ostaje na telefonu.')}</Text>
    </Page>);
}
/** Na pregledu, ispod rezimea. */
export function DanasCard({ open, ...d }: Dan & { open: () => void }) {
  const key = dayKey(d.now), rings = ringsOf(d.facts, d.value, key), top = topOf(d.value, d.tasks, key), plant = plantOf(d.garden), e = energyOn(d.energy, d.now);
  return <View><Heading title={tr('Moj dan')} link={tr('Otvori')} onLink={open} /><Card>
    <Pressable key="glavno" onPress={open} style={x.home} accessibilityRole="button" accessibilityLabel={`${tr('Moj dan')}. ${rings.map(r => `${tr(RING[r.id])}: ${say(r)}`).join(', ')}`}><Rings rings={rings} size={84} /><View style={{ flex: 1 }}><Text style={s.title}>{closed(rings) === rings.length ? tr('Svi krugovi su zatvoreni') : tr`Zatvoreno: ${closed(rings)} od ${rings.length}`}</Text><Text style={s.text}>{tr`${tr(FLOWERS[plant.kind])}: do cveta još ${plant.left}`}</Text></View><PlantView p={plant} size={76} /></Pressable>
    {top.map(t => <Top key={t.id} t={t} toggle={d.toggle} />)}
    <Pressable key="energija" onPress={() => d.go('energija')} style={x.energy} accessibilityRole="button"><Icon name="baterija" color={C.accent} /><Text style={[s.itemText, { flex: 1 }]}>{e === undefined ? tr('Koliko energije imaš danas?') : tr`Energija: ${e}%`}</Text><Icon name="strelica" size={16} color={C.soft} /></Pressable></Card></View>;
}
const x = sheet(() => ({
  rings: { flexDirection: 'row', alignItems: 'center', gap: 18 }, legend: { flexDirection: 'row', alignItems: 'center', gap: 10 }, dot: { width: 12, height: 12, borderRadius: 6 }, ring: { color: C.text, fontFamily: F.strong, fontSize: 15 }, line: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16 },
  top: { flexDirection: 'row', alignItems: 'center', minHeight: 50 }, picked: { flexDirection: 'row', alignItems: 'center' }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4, marginBottom: 4 },
  plant: { flexDirection: 'row', alignItems: 'center', gap: 14 }, track: { height: 10, borderRadius: 5, backgroundColor: C.high, marginTop: 12, marginBottom: 6, overflow: 'hidden' }, fill: { height: 10, borderRadius: 5, backgroundColor: LEAF }, garden: { flexDirection: 'row', flexWrap: 'wrap', borderTopWidth: 1, borderColor: C.line, marginTop: 14, paddingTop: 12 },
  week: { flexDirection: 'row', marginBottom: 8 }, day: { flex: 1, alignItems: 'center', gap: 6 }, medal: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.high, alignItems: 'center', justifyContent: 'center' },
  home: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 88 }, energy: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, borderTopWidth: 1, borderColor: C.line, marginTop: 8, paddingTop: 6 },
}));
