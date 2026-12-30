// Niz i poeni: koliko dana zaredom je završena bar jedna obaveza i koliko je to donelo.
import { Text, View } from 'react-native';
import { dayKey, dayName, shortDay } from './brief';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Count } from './motion';
import { f, Page } from './Page';
import { allPoints, bestStreak, lastDays, pointsOn, type Score, streakOf, USUAL, weekPoints } from './poeni';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { Card, s } from './ui';

const points = (n: number) => plural(n, 'poen', 'poena', 'poena');
const inRow = (n: number) => (n ? plural(n, 'dan zaredom', 'dana zaredom', 'dana zaredom') : tr('Počni danas'));
/** Poslednjih sedam dana, plamen za svaki koji je u nizu. */
function Days({ score, now }: { score: Score; now: Date }) {
  const today = dayKey(now);
  return <View style={x.days} accessible accessibilityLabel={lastDays(score, now).map(d => `${dayName(d.key)}: ${points(d.p)}`).join(', ')}>{lastDays(score, now).map(d => (
    <View key={d.key} style={x.day}><View style={[x.dot, d.on && { backgroundColor: C.lime }, d.key === today && !d.on && x.wait]}>{d.on && <Icon name="vatra" size={20} color={C.ink} />}</View><Text style={[s.sub, d.key === today && { color: C.text, fontFamily: F.strong }]}>{shortDay(d.key)}</Text><Text style={x.p}>{d.p || ''}</Text></View>))}</View>;
}
/** Na pregledu, dok niz traje. */
export function NizCard({ score, now, open }: { score: Score; now: Date; open: () => void }) {
  const n = streakOf(score, now), p = pointsOn(score, dayKey(now));
  return <Card><Pressable onPress={open} style={x.line} accessibilityRole="button"><View style={x.icon}><Icon name="vatra" size={24} color={C.ink} /></View><View style={{ flex: 1 }}><Text style={s.title}>{inRow(n)}</Text><Text style={s.text}>{p ? tr`Danas: ${points(p)}` : tr('Završi jednu obavezu danas da nastaviš niz.')}</Text></View><Icon name="strelica" size={18} /></Pressable></Card>;
}
export function NizSheet({ open, close, score, now }: { open: boolean; close: () => void; score: Score; now: Date }) {
  const n = streakOf(score, now), today = pointsOn(score, dayKey(now)), facts: [string, string][] = [[`${weekPoints(score, now)}`, tr('ove nedelje')], [`${allPoints(score)}`, tr('ukupno')], [`${bestStreak(score)}`, tr('najduži niz')]];
  return (
    <Page open={open} close={close} title={tr('Niz i poeni')}>
      <Card><View style={x.line}><View style={[x.icon, x.large]}><Icon name="vatra" size={44} color={C.ink} /></View><View style={{ flex: 1 }}><Count style={x.big} n={n} say={k => `${k}`} /><Text style={x.what}>{inRow(n).replace(/^\d+\s*/, '')}</Text></View></View>
        <Text style={[s.text, { marginTop: 12 }]}>{today ? `${tr('Današnji dan je u nizu.')} ${tr`Danas: ${points(today)}`}.` : n ? tr('Završi jednu obavezu danas da nastaviš niz.') : tr('Završi jednu obavezu i počni niz.')}</Text>
        <Days score={score} now={now} /></Card>
      <View style={x.facts}>{facts.map(([v, l]) => <View key={l} style={x.fact} accessible><Text style={x.factV} numberOfLines={1} adjustsFontSizeToFit>{v}</Text><Text style={s.sub}>{l}</Text></View>)}</View>
      <Text style={f.h}>{tr('Kako radi')}</Text>
      <Text style={f.note}>{tr('Dan se računa u niz kad završiš bar jednu obavezu. Dok današnji dan traje, niz se ne prekida.')}</Text>
      <Text style={f.note}>{tr`Obaveza donosi ${points(USUAL)}. Dodirni je u spisku i sam izaberi koliko vredi.`}</Text>
      <Text style={f.note}>{tr('Niz i zbir poena ostaju na ovom telefonu i ulaze u rezervnu kopiju.')}</Text>
    </Page>);
}
const x = sheet(() => ({
  line: { flexDirection: 'row', alignItems: 'center', gap: 14 }, icon: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center' }, large: { width: 84, height: 84, borderRadius: 42 },
  big: { color: C.text, fontFamily: F.head, fontSize: 64, lineHeight: 70 }, what: { color: C.text, fontFamily: F.head, fontSize: 20 },
  days: { flexDirection: 'row', gap: 4, marginTop: 18 }, day: { flex: 1, alignItems: 'center', gap: 4 }, dot: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.high, alignItems: 'center', justifyContent: 'center' }, wait: { borderWidth: 2, borderColor: C.accent }, p: { color: C.soft, fontFamily: F.strong, fontSize: 13, minHeight: 17 },
  facts: { flexDirection: 'row', gap: 10, marginTop: 12 }, fact: { flex: 1, backgroundColor: C.raised, borderRadius: 26, padding: 16 }, factV: { color: C.text, fontFamily: F.head, fontSize: 26 },
}));
