import { Text, View } from 'react-native';
import { Pressable } from '../press';
import { AiTip } from '../ai';
import { addDays, agenda, slotFor, type CalEvent, dayKey, dayName, type Task } from '../brief';
import { dayMonth, type Special } from '../dates';
import type { Buy } from '../shop';
import { C, F, sheet } from '../theme';
import { Dates, Shop } from './Lists';
import { AddBar, Card, Chip, Heading, Item, s, TaskActions } from '../ui';
import { tr } from '../i18n';

const VIEWS = [['obaveze', 'Obaveze'], ['kupovina', 'Kupovina'], ['datumi', 'Datumi']] as const;
export type ListView = (typeof VIEWS)[number][0];

export function Agenda({ now, events, tasks, add, connect, toggle, remove, edit, shop, setShop, dates, addDate, editDate, view, setView, act, aiAuto }: TaskActions & { act: (command: string) => Promise<string>; aiAuto: boolean; now: Date; events: CalEvent[]; tasks: Task[]; add: (t: string) => boolean; connect?: () => void;
  shop: Buy[]; setShop: (f: (l: Buy[]) => Buy[]) => void; dates: Special[]; addDate: (d: Omit<Special, 'id'>) => void; editDate: (d: Special) => void; view: ListView; setView: (v: ListView) => void }) {
  const today = dayKey(now), t = now.getTime();
  const days = Array.from({ length: 8 }, (_, i) => dayKey(addDays(now, i))).map((k, i) => ({ k, name: i === 0 ? tr('Danas') : i === 1 ? tr('Sutra') : dayName(k), rows: agenda(events, tasks, k, k === today) }));
  const later = tasks.filter(q => q.date > days[7].k && !q.every?.length).sort((a, b) => a.date.localeCompare(b.date));
  return (
    <View style={{ paddingHorizontal: 18 }}>
      <Text style={x.big} accessibilityRole="header">{tr(VIEWS.find(([k]) => k === view)![1])}</Text>
      <View style={x.chips} accessibilityRole="tablist">{VIEWS.map(([k, l]) => <Chip key={k} label={tr(l)} on={view === k} onPress={() => setView(k)} />)}</View>
      {view === 'kupovina' && <Shop list={shop} set={setShop} />}
      {view === 'datumi' && <Dates list={dates} now={now} add={addDate} edit={editDate} />}
      {view === 'obaveze' && <><AddBar onAdd={add} />
      {connect && <Pressable onPress={connect} accessibilityRole="button"><Text style={s.warn}>{tr('Poveži kalendar telefona')}</Text></Pressable>}
      <AiTip name="plan" id={`${today} ${slotFor(now)}`} title={tr('Predlog plana')} auto={aiAuto} act={act} ask="Kako da rasporedim ostatak dana i sutra prema obavezama, vremenu i onome što znaš o meni?" />
      {days.filter((d, i) => i < 2 || d.rows.length).map(d => (
        <View key={d.k}><Heading title={d.name} />
          <Card>{d.rows.map(r => <Item key={r.id} r={r} past={d.k === today && !!r.time && r.at < t} toggle={toggle} remove={remove} edit={edit} />)}
            {!d.rows.length && <Text style={s.note}>{tr('Slobodan dan.')}</Text>}</Card></View>))}
      {later.length > 0 && <View><Heading title={tr('Kasnije')} /><Card>{later.map(q => <Item key={q.id} r={{ id: `t${q.id}`, title: q.title, at: 0, task: q, time: q.time, sub: dayMonth(q.date) }} toggle={toggle} remove={remove} edit={edit} />)}</Card></View>}</>}
    </View>);
}
const x = sheet(() => ({ big: { color: C.text, fontFamily: F.head, fontSize: 32, marginBottom: 14 }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 } }));
