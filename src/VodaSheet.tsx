// Voda: čaše za danas, cilj i poslednjih sedam dana.
import { Text, View } from 'react-native';
import { shortDay } from './brief';
import { Icon } from './icons';
import { Fill } from './motion';
import { f, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { Card, Chip, Heading, s } from './ui';
import { plural, tr } from './i18n';
import { drink, glasses, GOALS, lastWeek, type Water } from './voda';

type SetWater = (f: (w: Water) => Water) => void;
const cups = (n: number) => plural(n, 'čaša', 'čaše', 'čaša');
const line = (n: number, goal: number) => (n >= goal ? tr`${cups(n)}, cilj je ispunjen` : tr`Čaše: ${n} od ${goal}`);
const Drops = ({ n, goal }: { n: number; goal: number }) => <View style={x.drops} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{Array.from({ length: goal }, (_, i) => <View key={i} style={{ opacity: i < n ? 1 : 0.22 }}><Icon name="kap" size={20} color={i < n ? C.accent : C.soft} /></View>)}</View>;
const Plus = ({ set, by, off }: { set: SetWater; by: 1 | -1; off?: boolean }) => <Pressable disabled={off} onPress={() => set(w => drink(w, new Date(), by))} style={[x.btn, by > 0 ? { backgroundColor: C.lime } : { backgroundColor: C.high }, off && { opacity: 0.35 }]} accessibilityRole="button" accessibilityLabel={by > 0 ? tr('Dodaj čašu') : tr('Skini čašu')}><Icon name={by > 0 ? 'plus' : 'minus'} color={by > 0 ? C.ink : C.text} /></Pressable>;

export function VodaSheet({ open, close, water, set, now }: { open: boolean; close: () => void; water: Water; set: SetWater; now: Date }) {
  const n = glasses(water, now), week = lastWeek(water, now), top = Math.max(water.goal, ...week.map(d => d.n));
  return (
    <Page open={open} close={close} title={tr('Voda')}>
      <Card><View style={x.top}><Plus set={set} by={-1} off={!n} /><View style={x.mid} accessible accessibilityLabel={line(n, water.goal)}><Text style={x.big}>{n}</Text><Text style={s.sub}>{line(n, water.goal)}</Text></View><Plus set={set} by={1} /></View><Drops n={n} goal={water.goal} /></Card>
      <Text style={f.label}>{tr('Čaša dnevno')}</Text>
      <View style={x.wrap} accessibilityRole="tablist">{GOALS.map(g => <Chip key={g} label={`${g}`} on={water.goal === g} onPress={() => set(w => ({ ...w, goal: g }))} />)}</View>
      <Text style={f.h}>{tr('Poslednjih 7 dana')}</Text>
      <Card><View style={x.chart} accessible accessibilityLabel={week.map(d => `${shortDay(d.key)}: ${d.n}`).join(', ')}>{week.map(d => <View key={d.key} style={x.col}><Text style={x.n}>{d.n || ''}</Text><Fill tall={90} part={Math.max(0.03, d.n / top)} style={[x.bar, { backgroundColor: !d.n ? C.line : C.accent, opacity: d.n && d.n < water.goal ? 0.55 : 1 }]} /><Text style={s.sub}>{shortDay(d.key)}</Text></View>)}</View></Card>
      <Text style={f.note}>{tr('Cilj biraš sam, a potrebe se razlikuju od osobe do osobe. Brojanje ostaje na telefonu i AI ga ne vidi.')}</Text>
    </Page>);
}
/** Na pregledu, onome ko je u poslednjih sedam dana upisao bar jednu čašu. */
export const VodaCard = ({ water, set, now, open }: { water: Water; set: SetWater; now: Date; open: () => void }) => {
  const n = glasses(water, now);
  return <View><Heading title={tr('Voda')} link={tr('Otvori')} onLink={open} /><Card><View style={x.line}><View style={{ flex: 1 }}><Text style={s.title}>{line(n, water.goal)}</Text><Drops n={n} goal={water.goal} /></View><Plus set={set} by={1} /></View></Card></View>;
};
const x = sheet(() => ({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 }, mid: { flex: 1, alignItems: 'center' }, big: { color: C.text, fontFamily: F.head, fontSize: 64, lineHeight: 72 },
  btn: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' }, drops: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 10 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, line: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 142 }, col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' }, bar: { width: 18, borderTopLeftRadius: 4, borderTopRightRadius: 4 }, n: { color: C.text, fontFamily: F.strong, fontSize: 13, marginBottom: 4 },
}));
