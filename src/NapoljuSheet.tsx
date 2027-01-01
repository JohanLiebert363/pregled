// „Kad napolje”: izabereš šta radiš, a prognoza kaže kad.
import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { type CalEvent, dayKey, dayName, hhmm, type Task, type Weather } from './brief';
import { daysTo } from './dates';
import { low, tr } from './i18n';
import { type Act, ACTS, grade, ORDER, type Spot, spots } from './napolju';
import { Btn, f, Page } from './Page';
import { C, F, sheet } from './theme';
import { Card, Chip, s } from './ui';

export function NapoljuSheet({ open, close, now, weather, place, events, tasks, write }: { open: boolean; close: () => void; now: Date; weather: Weather | null; place: string; events: CalEvent[]; tasks: Task[]; write: (t: Omit<Task, 'id'>) => void }) {
  const [act, setAct] = useState<Act>('setnja'), list = useMemo(() => (weather && open ? spots(weather, act, events, tasks, now) : []), [weather, act, events, tasks, open, Math.floor(now.getTime() / 6e5)]), best = list.reduce<Spot | null>((a, b) => (!a || b.score > a.score ? b : a), null);
  const when = (q: Spot) => { const k = dayKey(new Date(q.from)), n = daysTo(k, now); return n === 0 ? tr('Danas') : n === 1 ? tr('Sutra') : dayName(k); }, name = tr(ACTS[act].name);
  const sky = (q: Spot) => [`${q.temp}°`, tr`kiša ${q.rain}%`, q.wind !== undefined && tr`vetar ${q.wind} km/h`].filter(Boolean).join(', ');
  const save = (q: Spot) => write({ title: name, date: dayKey(new Date(q.from)), time: hhmm(q.from), len: Math.round((q.to - q.from) / 6e4), done: false });
  return (
    <Page open={open} close={close} title={tr('Kad napolje')}>
      <View key="sta" style={x.wrap} accessibilityRole="tablist">{ORDER.map(a => <Chip key={a} label={tr(ACTS[a].name)} on={act === a} onPress={() => setAct(a)} />)}</View>
      {best && <Card key="najbolje"><Text style={s.sub}>{tr('Najbolje vreme')}</Text><Text style={x.big}>{`${when(best)}, ${hhmm(best.from)}–${hhmm(best.to)}`}</Text><Text style={s.text}>{sky(best)}</Text><View style={f.row}><Btn inset label={tr('Upiši u obaveze')} onPress={() => save(best)} /></View></Card>}
      {list.length > 1 && <Card key="ostala">{list.filter(q => q !== best).map(q => <View key={q.from} style={x.line}><View style={{ flex: 1 }}><Text style={s.itemText}>{`${when(q)}, ${hhmm(q.from)}–${hhmm(q.to)}`}</Text><Text style={s.sub}>{`${grade(q.score)}, ${low(sky(q))}`}</Text></View><Btn inset label={tr('Upiši')} tip={tr`Upiši ${name}, ${when(q)} ${hhmm(q.from)}`} onPress={() => save(q)} /></View>)}</Card>}
      {!list.length && <Card key="nema"><Text style={s.text}>{weather ? tr('U naredna četiri dana nema dobrog vremena za ovo, ili je baš tada sve zauzeto.') : tr('Prognoza još nije stigla. Otvori Vreme, pa probaj ponovo.')}</Text></Card>}
      <Text key="nota" style={f.note}>{act === 'auto' ? tr`Mesto: ${place}. Posle pranja mora da ostane suvo ceo dan.` : act === 'ves' ? tr`Mesto: ${place}. Gleda se i vlažnost, a veš se suši i dok radiš nešto drugo.` : tr`Mesto: ${place}. Preskače se ono što ti je već zakazano.`}</Text>
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 }, big: { color: C.text, fontFamily: F.head, fontSize: 24, lineHeight: 30, marginVertical: 4 }, line: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64 } }));
