import { Pressable, StyleSheet, Text, View } from 'react-native';
import { addDays, agenda, type CalEvent, dayKey, dayName, type Task } from '../brief';
import { C, F } from '../theme';
import { AddBar, Card, Heading, Item, s, TaskActions } from '../ui';

export function Agenda({ now, events, tasks, add, connect, toggle, remove, edit }: TaskActions & { now: Date; events: CalEvent[]; tasks: Task[]; add: (t: string) => boolean; connect?: () => void }) {
  const today = dayKey(now), t = now.getTime();
  const days = Array.from({ length: 8 }, (_, i) => dayKey(addDays(now, i))).map((k, i) => ({ k, name: i === 0 ? 'Danas' : i === 1 ? 'Sutra' : dayName(k), rows: agenda(events, tasks, k, k === today) }));
  return (
    <View style={{ paddingHorizontal: 18 }}>
      <Text style={x.big} accessibilityRole="header">Obaveze</Text>
      <AddBar onAdd={add} />
      {connect && <Pressable onPress={connect} accessibilityRole="button"><Text style={s.warn}>Poveži kalendar telefona</Text></Pressable>}
      {days.filter((d, i) => i < 2 || d.rows.length).map(d => (
        <View key={d.k}><Heading title={d.name} />
          <Card>{d.rows.map(r => <Item key={r.id} r={r} past={d.k === today && !!r.time && r.at < t} toggle={toggle} remove={remove} edit={edit} />)}
            {!d.rows.length && <Text style={s.note}>Slobodan dan.</Text>}</Card></View>))}
    </View>);
}
const x = StyleSheet.create({ big: { color: C.text, fontFamily: F.head, fontSize: 32, marginBottom: 14 } });
