// Niz i poeni: plamen koji raste, proslava posle prve obaveze dana, oživljavanje propuštenog dana, prekretnice i mesec.
import { useEffect, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { dayKey, dayName, shortDay } from './brief';
import { dayMonth, MONTHS } from './dates';
import { grid, yearGrid } from './dnevnik';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Modal } from './Modal';
import { Count, Fill, moves, Party } from './motion';
import { Btn, f, Page } from './Page';
import { allPoints, bestStreak, broken, did, GOALS, isGoal, lastDays, nextGoal, pointsOn, REVIVES, revivesLeft, type Score, streakOf, USUAL, weekPoints } from './poeni';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { Card, Lime, s } from './ui';

/** Boje plamena su iste u obe teme i uz svaki naglasak, da se niz uvek prepozna. */
const FIRE = '#FF8A1F', HEART = '#FFD43B', SAVED = '#5AA9FF', ON = '#1A0D00';
const points = (n: number) => plural(n, 'poen', 'poena', 'poena'), revives = (n: number) => plural(n, 'oživljavanje', 'oživljavanja', 'oživljavanja');
const inRow = (n: number) => (n ? plural(n, 'dan zaredom', 'dana zaredom', 'dana zaredom') : tr('Počni danas')), daysOf = (n: number) => plural(n, 'dan', 'dana', 'dana');
/** Ugašen je siv, dok prva obaveza dana nije završena. */
export const Flame = ({ size, on }: { size: number; on: boolean }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M12.900 1.500c.2 3.700 2 5.300 3.900 7.400 1.700 1.900 3 3.900 3 6.300a7.800 7.800 0 0 1-15.600 0c0-2.500 1.100-4.500 2.700-6.100.1 1.700.8 2.900 2 3.300-.7-4.300.6-8.300 4-10.900z" fill={on ? FIRE : C.line} /><Path d="M12.300 11.800c.3 1.700 3.200 2.600 3.200 5.300a3.500 3.500 0 0 1-7 0c0-2.200 2.300-3.100 3.800-5.300z" fill={on ? HEART : C.soft} /></Svg>);

export type Niz = { score: Score; now: Date; plus: boolean; /** Oživi niz. */ save: () => void; plans: () => void; /** Ne nudi više za ovaj prekid. */ skip: () => void };
function Days({ score, now }: { score: Score; now: Date }) {
  const today = dayKey(now), list = lastDays(score, now);
  return <View style={x.days} accessible accessibilityLabel={list.map(d => `${dayName(d.key)}: ${points(d.p)}`).join(', ')}>{list.map(d => (
    <View key={d.key} style={x.day}><Text style={[s.sub, d.key === today && { color: C.text, fontFamily: F.strong }]}>{shortDay(d.key)}</Text><View style={[x.dot, d.on ? { backgroundColor: FIRE } : d.fixed && { backgroundColor: SAVED }, d.key === today && !d.on && x.wait]}>{(d.on || d.fixed) && <Icon name={d.on ? 'kvaka' : 'plus'} size={22} color={ON} />}</View><Text style={x.p}>{d.p || ''}</Text></View>))}</View>;
}
/** Prekinut niz: koliko bi se vratilo i šta to košta. Bez dovoljno oživljavanja, besplatan plan vidi šta daje Pro. */
function Revive({ score, now, plus, save, plans, skip }: Niz) {
  const b = broken(score, now), left = revivesLeft(score, plus, now); if (!b) return null;
  const need = b.days.length, can = need <= left; if (!can && plus) return null;
  return <Card><View style={x.line}><Flame size={46} on={false} /><View style={{ flex: 1 }}><Text style={s.title}>{tr`Niz od ${daysOf(b.was)} je prekinut`}</Text><Text style={s.text}>{can ? `${tr`Oživi ga i nastavi gde si stao: ${daysOf(b.back)}.`} ` : ''}{tr`Za ovo treba ${revives(need)}, a ovog meseca imaš još ${left}.`}</Text></View></View>
    <View style={f.row}><Lime label={can ? tr('Oživi niz') : tr('Uz Pro imaš 3 mesečno')} onPress={can ? save : plans} /><Btn inset label={tr('Kreni ispočetka')} onPress={skip} /></View></Card>;
}
/** Na pregledu, dok niz traje ili dok može da se oživi. */
export function NizCard({ open, ...niz }: Niz & { open: () => void }) {
  const { score, now } = niz, n = streakOf(score, now), today = dayKey(now), p = pointsOn(score, today);
  return <><Revive {...niz} />{(n > 0 || p > 0) && <Card><Pressable onPress={open} style={x.line} accessibilityRole="button"><Flame size={46} on={did(score, today)} /><View style={{ flex: 1 }}><Text style={s.title}>{inRow(n)}</Text><Text style={s.text}>{did(score, today) ? tr`Danas: ${points(p)}` : tr('Završi jednu obavezu danas da nastaviš niz.')}</Text></View><Icon name="strelica" size={18} /></Pressable></Card>}</>;
}
function Month({ score, now }: { score: Score; now: Date }) {
  const [ago, setAgo] = useState(0), g = grid(now, ago), today = dayKey(now);
  return <Card><View style={x.head}><Btn inset label="‹" onPress={() => setAgo(a => Math.min(24, a + 1))} /><Text style={[s.title, { flex: 1, textAlign: 'center' }]}>{`${tr(MONTHS[g.m])} ${g.y}`}</Text><View style={!ago && { opacity: 0.35 }}><Btn inset label="›" onPress={() => setAgo(a => Math.max(0, a - 1))} /></View></View>
    <View style={x.week}>{g.weeks[1].map(k => <Text key={k} style={x.name}>{shortDay(k!)}</Text>)}</View>
    {g.weeks.map((w, i) => <View key={`${g.m}-${i}`} style={x.week}>{w.map((k, j) => { const on = !!k && did(score, k), fixed = !!k && !on && !!score.fix[k]; return <View key={j} style={[x.cell, on ? { backgroundColor: FIRE } : fixed && { backgroundColor: SAVED }, k === today && !on && x.wait]} accessible={!!k} accessibilityLabel={k ? `${dayMonth(k)}: ${points(pointsOn(score, k))}` : undefined}>{k && <Text style={[x.num, (on || fixed) && { color: ON }]}>{+k.slice(8)}</Text>}</View>; })}</View>)}</Card>;
}
/** Cela godina: kolone su meseci, redovi dani. */
function Year({ score, now }: { score: Score; now: Date }) {
  const y = now.getFullYear(), today = dayKey(now), rows = yearGrid(y), all = rows.flat().filter((k): k is string => !!k), on = all.filter(k => did(score, k)).length;
  return <Card><Text style={s.title}>{tr`${y}. godina`}</Text><Text style={s.text}>{on ? tr`Dana sa završenom obavezom: ${on}` : tr('Svaki kvadratić je jedan dan. Prvi čeka tebe.')}</Text>
    <View style={{ marginTop: 10 }} accessible accessibilityLabel={tr`Dana sa završenom obavezom: ${on}`}><View style={x.line2}>{MONTHS.map(m => <Text key={m} style={x.mon}>{tr(m).slice(0, 1).toUpperCase()}</Text>)}</View>{rows.map((l, d) => <View key={d} style={x.line2}>{l.map((k, m) => { const p = k ? pointsOn(score, k) : 0; return <View key={m} style={[x.pixel, !k && { backgroundColor: 'transparent' }, !!k && k > today && { opacity: 0.4 }, !!k && did(score, k) && { backgroundColor: FIRE, opacity: p >= 50 ? 1 : p >= 30 ? 0.8 : 0.6 }, !!k && !!score.fix[k] && !did(score, k) && { backgroundColor: SAVED }]} />; })}</View>)}</View></Card>;
}
export function NizSheet({ open, close, ...niz }: Niz & { open: boolean; close: () => void }) {
  const { score, now, plus, plans } = niz, n = streakOf(score, now), today = did(score, dayKey(now)), best = bestStreak(score), goal = nextGoal(n), from = [...GOALS].reverse().find(g => g <= n) ?? 0, left = revivesLeft(score, plus, now), all = REVIVES[plus ? 'plus' : 'free'];
  const facts: [string, string][] = [[`${weekPoints(score, now)}`, tr('ove nedelje')], [`${allPoints(score)}`, tr('ukupno')], [`${best}`, tr('najduži niz')]];
  return (
    <Page open={open} close={close} title={tr('Niz i poeni')}>
      <Card><View style={x.line}><Flame size={104} on={today} /><View style={{ flex: 1 }}><Count style={x.big} n={n} /><Text style={x.what}>{inRow(n).replace(/^\d+\s*/, '')}</Text></View></View>
        <Text style={[s.text, { marginTop: 10 }]}>{today ? `${tr('Današnji dan je u nizu.')} ${tr`Danas: ${points(pointsOn(score, dayKey(now)))}`}.` : n ? tr('Završi jednu obavezu danas da nastaviš niz.') : tr('Završi jednu obavezu i počni niz.')}</Text>
        <Days score={score} now={now} /></Card>
      <Revive {...niz} />
      <View style={x.facts}>{facts.map(([v, l]) => <View key={l} style={x.fact} accessible><Text style={x.factV} numberOfLines={1} adjustsFontSizeToFit>{v}</Text><Text style={s.sub}>{l}</Text></View>)}</View>
      <Card><Text style={s.title}>{tr`Sledeća prekretnica: ${daysOf(goal)}`}</Text><View style={x.track}><Fill style={x.fill} part={(n - from) / (goal - from)} /></View>
        <View style={x.goals}>{GOALS.map(g => <View key={g} style={x.goal} accessible accessibilityLabel={daysOf(g)} accessibilityState={{ checked: best >= g }}><Flame size={34} on={best >= g} /><Text style={[x.p, best >= g && { color: C.text }]}>{g}</Text></View>)}</View></Card>
      <Month score={score} now={now} />
      <Year score={score} now={now} />
      <Card><Text style={s.title}>{tr('Oživljavanje niza')}</Text><Text style={s.text}>{tr`Ostalo ovog meseca: ${left} od ${all}`}</Text><Text style={s.text}>{tr('Jedno oživljavanje pokriva jedan propušten dan. Prvog u mesecu ih opet imaš sve.')}</Text>
        {!plus && <View style={{ flexDirection: 'row', marginTop: 12 }}><Lime label={tr('Uz Pro imaš 3 mesečno')} onPress={plans} /></View>}</Card>
      <Text style={f.h}>{tr('Kako radi')}</Text>
      <Text style={f.note}>{tr('Dan se računa u niz kad završiš bar jednu obavezu. Dok današnji dan traje, niz se ne prekida.')}</Text>
      <Text style={f.note}>{tr`Obaveza donosi ${points(USUAL)}. Dodirni je u spisku i sam izaberi koliko vredi.`}</Text>
      <Text style={f.note}>{tr('Niz i zbir poena ostaju na ovom telefonu i ulaze u rezervnu kopiju.')}</Text>
    </Page>);
}
/** Preko celog ekrana, jednom dnevno: plamen iskoči, a broj poraste za jedan. */
export function Proslava({ open, close, score, now }: { open: boolean; close: () => void; score: Score; now: Date }) {
  const n = streakOf(score, now), big = isGoal(n), [v] = useState(() => new Animated.Value(moves() ? 0 : 1)), [party, setParty] = useState(0);
  useEffect(() => {
    if (!open) return; const t = big ? setTimeout(() => setParty(k => k + 1), 450) : undefined; if (!moves()) { v.setValue(1); return () => clearTimeout(t); }
    v.setValue(0); const go = Animated.spring(v, { toValue: 1, delay: 180, speed: 7, bounciness: 16, useNativeDriver: true }); go.start(); return () => { clearTimeout(t); go.stop(); };
  }, [open]);
  return (
    <Modal visible={open} animationType="fade" onRequestClose={close}><SafeAreaView style={x.stage}>
      <View style={x.center}><Animated.View style={{ transform: [{ scale: v }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [60, 0] }) }] }}><Flame size={190} on /></Animated.View>
        <Count style={x.huge} n={n} from={Math.max(0, n - 1)} /><Text style={x.cheer} accessibilityRole="header">{inRow(n).replace(/^\d+\s*/, '')}</Text>
        {big && <Text style={x.mark}>{tr('Nova prekretnica!')}</Text>}
        <View style={x.box}><Days score={score} now={now} /></View>
        <Text style={x.say}>{n > 1 ? tr('Vidimo se sutra. Jedna obaveza dnevno je dovoljna.') : tr('Prvi dan niza. Vrati se sutra da ga produžiš.')}</Text></View>
      <Lime wide label={tr('Dalje')} onPress={close} /><Party at={party} /></SafeAreaView></Modal>);
}
const x = sheet(() => ({
  line2: { flexDirection: 'row', gap: 3, marginBottom: 3 }, pixel: { flex: 1, height: 9, borderRadius: 3, backgroundColor: C.high }, mon: { flex: 1, textAlign: 'center', color: C.soft, fontFamily: F.strong, fontSize: 11 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 14 }, big: { color: C.text, fontFamily: F.head, fontSize: 72, lineHeight: 78 }, what: { color: C.text, fontFamily: F.head, fontSize: 20 },
  days: { flexDirection: 'row', gap: 4, marginTop: 16 }, day: { flex: 1, alignItems: 'center', gap: 6 }, dot: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.high, alignItems: 'center', justifyContent: 'center' }, wait: { borderWidth: 2, borderColor: FIRE }, p: { color: C.soft, fontFamily: F.strong, fontSize: 13, minHeight: 17 },
  facts: { flexDirection: 'row', gap: 10, marginTop: 12 }, fact: { flex: 1, backgroundColor: C.raised, borderRadius: 26, padding: 16 }, factV: { color: C.text, fontFamily: F.head, fontSize: 26 },
  track: { height: 14, borderRadius: 7, backgroundColor: C.high, marginTop: 12, overflow: 'hidden' }, fill: { height: 14, borderRadius: 7, backgroundColor: FIRE }, goals: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }, goal: { alignItems: 'center', gap: 4 },
  head: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 }, week: { flexDirection: 'row', gap: 5, marginTop: 5 }, name: { flex: 1, textAlign: 'center', color: C.soft, fontFamily: F.body, fontSize: 13 }, cell: { flex: 1, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' }, num: { color: C.text, fontFamily: F.strong, fontSize: 14 },
  stage: { flex: 1, backgroundColor: C.ground, paddingHorizontal: 22, paddingBottom: 24 }, center: { flex: 1, alignItems: 'center', justifyContent: 'center' }, huge: { color: C.text, fontFamily: F.head, fontSize: 104, lineHeight: 112, marginTop: 6 }, cheer: { color: C.text, fontFamily: F.head, fontSize: 28 }, mark: { color: C.accent, fontFamily: F.head, fontSize: 20, marginTop: 6 },
  box: { alignSelf: 'stretch', backgroundColor: C.raised, borderRadius: 26, paddingHorizontal: 14, paddingBottom: 12, marginTop: 28 }, say: { color: C.soft, fontFamily: F.body, fontSize: 17, lineHeight: 24, textAlign: 'center', marginTop: 20 },
}));
