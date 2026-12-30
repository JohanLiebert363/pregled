// Nedeljni izveštaj: šta je završeno, navike i savet. Računa se u telefonu, a AI dobija samo zbir.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { AiTip } from './ai';
import { dayName, shortDay } from './brief';
import { dayMonth } from './dates';
import { type History, type Week, weekOf } from './istorija';
import { type Focus, hours, weekFocus } from './fokus';
import type { Habit } from './navike';
import { Count, Fill } from './motion';
import { f, Page } from './Page';
import { C, F, sheet, type Slot } from './theme';
import { Card, Chip, Lime, s } from './ui';
import { low, plural, tr } from './i18n';

const PART: Record<Slot, string> = { jutro: 'Najviše završavaš ujutru', dan: 'Najviše završavaš preko dana', vece: 'Najviše završavaš uveče' };
/** Poređenje sa prošlom nedeljom, bez kritike kad je lošije. */
export const versus = (w: Week): string => { const d = w.done - w.before; return !w.before ? '' : d > 0 ? tr`${d} više nego prethodne nedelje` : d < 0 ? tr`${-d} manje nego prethodne nedelje` : tr('Isto kao prethodne nedelje'); };

function Bars({ w }: { w: Week }) {
  const top = Math.max(1, ...w.days.map(d => d.n));
  return <View style={x.chart} accessible accessibilityLabel={w.days.map(d => `${dayName(d.key)}: ${d.n}`).join(', ')}>{w.days.map(d => (
    <View key={d.key} style={x.col}><Text style={x.n}>{d.n || ''}</Text><Fill tall={96} part={Math.max(0.03, d.n / top)} style={[x.bar, !d.n && { backgroundColor: C.line }]} /><Text style={x.day}>{shortDay(d.key)}</Text></View>))}</View>;
}
export function IzvestajSheet({ open, first, close, history, habits, now, plus, plans, aiAuto, focus }: { open: boolean; /** Koja se nedelja prvo vidi: 0 ova, 1 prošla. */ first: 0 | 1; close: () => void; history: History; habits: Habit[]; now: Date; plus: boolean; plans: () => void; aiAuto: boolean; focus: Focus }) {
  const [ago, setAgo] = useState<number>(first);
  useEffect(() => { if (open) setAgo(first); }, [open, first]);
  const w = weekOf(history, habits, now, ago), facts = [
    w.rate !== null && [`${w.rate}%`, tr('od svega sa spiska')], w.best && [dayName(w.best), tr('najbolji dan')], weekFocus(focus, now, ago).sum > 0 && [hours(weekFocus(focus, now, ago).sum), tr('u fokusu')]].filter(v => !!v) as [string, string][];
  const ask = `Nedelja od ${w.from} do ${w.to}${w.open ? ', još traje' : ''}. Završeno obaveza: ${w.done}, prethodne nedelje u isto vreme: ${w.before}.${w.rate !== null ? ` To je ${w.rate}% od svega na spisku.` : ''} Po danima: ${w.days.map(d => `${shortDay(d.key)} ${d.n}`).join(', ')}.${w.habits.length ? ` Navike: ${w.habits.slice(0, 8).map(h => `${h.title} ${h.n} od ${h.goal}`).join(', ')}.` : ''} Reci mi jednu stvar koja je išla dobro i jednu malu promenu za narednu nedelju.`;
  return (
    <Page open={open} close={close} title={tr('Tvoja nedelja')}>
      <View style={[f.row, { marginTop: 4 }]} accessibilityRole="tablist"><Chip label={tr('Ova nedelja')} on={ago === 0} onPress={() => setAgo(0)} /><Chip label={tr('Prošla nedelja')} on={ago === 1} onPress={() => (plus ? setAgo(1) : plans())} />{plus && <Chip label={tr('Pre dve nedelje')} on={ago === 2} onPress={() => setAgo(2)} />}</View>
      <Card><Count style={x.big} n={w.done} /><Text style={x.what}>{tr('završenih obaveza')}</Text><Text style={s.sub}>{[`${dayMonth(w.from)} – ${dayMonth(w.to)}`, plus && versus(w)].filter(Boolean).join(', ')}</Text>
        <Bars w={w} />{!w.done && <Text style={s.note}>{tr('Kad štikliraš obavezu, ovde se broji.')}</Text>}</Card>
      {plus ? <>
        {facts.length > 0 && <View style={x.facts}>{facts.map(([v, l]) => <View key={l} style={x.fact}><Text style={x.factV} numberOfLines={1} adjustsFontSizeToFit>{v}</Text><Text style={s.sub}>{l}</Text></View>)}</View>}
        {w.slot && <Card><Text style={s.title}>{tr(PART[w.slot])}</Text><Text style={s.text}>{tr('Tada stavi ono što je najteže.')}</Text></Card>}
        {w.habits.length > 0 && <><Text style={f.h}>{tr('Navike')}</Text><Card>{w.habits.map((h, i) => <View key={i} style={x.habit}><View style={{ flex: 1 }}><Text style={s.itemText}>{h.title}</Text>
          <View style={x.track}><Fill style={x.fill} part={Math.min(1, h.n / h.goal)} /></View></View><Text style={x.of}>{tr`${h.n} od ${h.goal}`}</Text></View>)}</Card></>}
        {w.done > 0 && <AiTip name={`izvestaj${ago}`} id={`${w.from} ${w.open ? w.done : 'kraj'}`} title={tr('Savet za narednu nedelju')} auto={aiAuto && !w.open} ask={ask} />}
      </> : <Card><Text style={s.title}>{tr('Ceo izveštaj je uz Pro')}</Text><Text style={s.text}>{tr('Poređenje sa prošlom nedeljom, tvoj najbolji dan i deo dana, navike i savet AI-ja za narednu nedelju.')}</Text><View style={{ flexDirection: 'row', marginTop: 14 }}><Lime label={tr('Pogledaj planove')} onPress={plans} /></View></Card>}
      <Text style={f.note}>{tr('Izveštaj se pravi na telefonu. Za savet AI dobija brojeve i nazive navika, uz ono što inače zna o tebi.')}</Text>
    </Page>);
}
export const reportLine = (w: Week): string => [plural(w.done, 'obaveza završena', 'obaveze završene', 'obaveza završeno'), w.best && tr`najbolji dan: ${low(dayName(w.best))}`].filter(Boolean).join(', ');
const x = sheet(() => ({
  big: { color: C.text, fontFamily: F.head, fontSize: 64, lineHeight: 70 }, what: { color: C.text, fontFamily: F.head, fontSize: 20 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 150, marginTop: 18, marginBottom: 4 }, col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' }, bar: { width: 18, borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: C.accent }, n: { color: C.text, fontFamily: F.strong, fontSize: 14, marginBottom: 4 }, day: { color: C.soft, fontFamily: F.body, fontSize: 13, marginTop: 6 },
  facts: { flexDirection: 'row', gap: 12, marginTop: 12 }, fact: { flex: 1, backgroundColor: C.raised, borderRadius: 26, padding: 18 }, factV: { color: C.text, fontFamily: F.head, fontSize: 24 },
  habit: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 60 }, track: { height: 8, borderRadius: 4, backgroundColor: C.line, marginTop: 6, overflow: 'hidden' }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent }, of: { color: C.text, fontFamily: F.strong, fontSize: 15 },
}));
