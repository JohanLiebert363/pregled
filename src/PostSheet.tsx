// Post: sat koji broji sate bez jela i javi kad je cilj ispunjen.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { hhmm, shortDay } from './brief';
import { tr } from './i18n';
import { Fill } from './motion';
import { askNotify, fastEnd } from './notify';
import { Btn, f, Page } from './Page';
import { beginFast, clockOf, endFast, type Fasts, GOALS, H, moveStart, weekFasts } from './post';
import { C, F, sheet } from './theme';
import { Card, Chip, Heading, Lime, s } from './ui';

const SIZE = 240, R = 104, LEN = 2 * Math.PI * R;
export function PostSheet({ open, close, now, value, set }: { open: boolean; close: () => void; now: Date; value: Fasts; set: (f: (v: Fasts) => Fasts) => void }) {
  const [tick, setTick] = useState(Date.now()), r = value.now, week = weekFasts(value, now), top = Math.max(value.goal, ...week.map(d => d.h));
  useEffect(() => { if (!open) return; setTick(Date.now()); const t = setInterval(() => setTick(Date.now()), 15e3); return () => clearInterval(t); }, [open, r]);
  const gone = r ? Math.max(0, tick - r.from) : 0, goal = (r?.goal ?? value.goal) * H, met = gone >= goal;
  const ring = async (n: Fasts['now']) => { if (!n) return fastEnd(null); const at = n.from + n.goal * H; if (at > Date.now() && await askNotify().catch(() => false)) await fastEnd({ at, title: tr('Post je gotov'), body: tr`Prošlo je ${n.goal} sati.` }); else await fastEnd(null); };
  const change = (next: Fasts) => { set(() => next); setTick(Date.now()); void ring(next.now); };
  return (
    <Page open={open} close={close} title={tr('Post')}>
      <Card key="krug"><View style={{ alignItems: 'center' }}><View style={{ width: SIZE, height: SIZE }} accessible accessibilityLabel={r ? tr`Bez jela: ${clockOf(gone)}` : tr`Cilj: ${value.goal} h`}><Svg width={SIZE} height={SIZE}><Circle cx={SIZE / 2} cy={SIZE / 2} r={R} stroke={C.high} strokeWidth={16} fill="none" />{r && <Circle cx={SIZE / 2} cy={SIZE / 2} r={R} stroke={met ? '#5FCFA2' : C.accent} strokeWidth={16} strokeLinecap="round" fill="none" strokeDasharray={`${LEN * Math.min(1, Math.max(0.004, gone / goal))} ${LEN}`} transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`} />}</Svg>
          <View style={x.mid} pointerEvents="none"><Text style={x.time}>{r ? clockOf(gone) : `${value.goal} h`}</Text><Text style={s.sub}>{r ? tr`od ${r.goal} h` : tr('cilj')}</Text></View></View>
          <Text style={[s.text, { textAlign: 'center', marginTop: 8 }]}>{!r ? tr('Kreni posle poslednjeg obroka.') : met ? tr('Cilj je ispunjen. Jedi kad hoćeš.') : tr`Od ${hhmm(r.from)}, do ${hhmm(r.from + goal)}`}</Text></View>
        <View style={{ marginTop: 16 }}><Lime wide label={r ? tr('Završi post') : tr('Kreni')} onPress={() => change(r ? endFast(value, Date.now()) : beginFast(value, Date.now()))} /></View>
        {r && <View style={x.wrap}><Btn inset label={tr('Počelo je sat ranije')} onPress={() => change(moveStart(value, -H, Date.now()))} /><Btn inset label={tr('Pola sata kasnije')} onPress={() => change(moveStart(value, H / 2, Date.now()))} /></View>}</Card>
      {!r && <View key="cilj"><Heading title={tr('Koliko sati')} /><View style={x.wrap}>{GOALS.map(n => <Chip key={n} label={`${n} h`} on={n === value.goal} onPress={() => set(v => ({ ...v, goal: n }))} />)}</View></View>}
      <View key="nedelja"><Heading title={tr('Poslednjih 7 dana')} /><Card><View style={x.chart}>{week.map(d => <View key={d.k} style={x.col} accessible accessibilityLabel={`${shortDay(d.k)}: ${Math.round(d.h)} h`}><Fill tall={100} part={d.h ? Math.max(0.04, d.h / top) : 0.02} style={[x.bar, { backgroundColor: d.met ? '#5FCFA2' : d.h ? C.accent : C.line }]} /><Text style={s.sub}>{shortDay(d.k)}</Text></View>)}</View></Card></View>
      <Text key="nota" style={f.note}>{tr('Ovo samo broji vreme i nije medicinski savet. Nije za trudnice, dojilje, mlađe od 18, osobe sa dijabetesom ni one koji imaju ili su imali poremećaj ishrane. Voda je uvek u redu. Ako ti je loše, jedi i javi se lekaru.')}</Text>
    </Page>);
}
const x = sheet(() => ({ mid: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }, time: { color: C.text, fontFamily: F.head, fontSize: 54, lineHeight: 62 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }, chart: { flexDirection: 'row', alignItems: 'flex-end', height: 126 }, col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 }, bar: { width: 20, borderTopLeftRadius: 5, borderTopRightRadius: 5 } }));
