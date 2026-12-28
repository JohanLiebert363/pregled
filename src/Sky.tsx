import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { Day, kind } from './brief';
import { C, F, SKY, Slot } from './theme';

const H = 176, TOP = 78, BASE = 146;

/** Brdo je kriva temperature za ceo dan, a sunce stoji iznad sadašnjeg sata. */
export function Terrain({ day, slot, now }: { day?: Day; slot: Slot; now: number | null }) {
  const [w, setW] = useState(0);
  const n = day ? day.hours.length : 0;
  const lo = day ? Math.min(...day.hours.map(h => h.temp)) : 0, hi = day ? Math.max(...day.hours.map(h => h.temp)) : 1;
  const x = (i: number) => (i / Math.max(1, n - 1)) * w;
  const y = (t: number) => BASE - ((t - lo) / Math.max(3, hi - lo)) * (BASE - TOP);
  const pts = day ? day.hours.map((h, i) => [x(i), y(h.temp)] as const) : [[0, BASE] as const, [w, BASE] as const];
  let d = `M0 ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [p, q] = pts[i], m = (a + p) / 2; d += ` C${m} ${b} ${m} ${q} ${p} ${q}`; }
  const iMax = day ? day.hours.findIndex(h => h.temp === hi) : 0, iMin = day ? day.hours.findIndex(h => h.temp === lo) : 0;

  let mark = null;
  if (day && now !== null) {
    const f = Math.min(n - 1, Math.max(0, (now - day.hours[0].t) / 3600e3)), i = Math.floor(f), r = f - i;
    const yy = y(day.hours[i].temp * (1 - r) + (day.hours[Math.min(n - 1, i + 1)].temp) * r);
    const sun = now > day.sunrise && now < day.sunset;
    const lift = sun ? 26 + 22 * Math.sin(((now - day.sunrise) / (day.sunset - day.sunrise)) * Math.PI) : 0;
    mark = { x: x(f), y: yy, sun, lift };
  }
  const label = (i: number, t: number, up: number) => (
    <Text key={up} style={[s.temp, { left: Math.min(w - 46, Math.max(4, x(i) - 21)), top: y(t) + up }]}>{Math.round(t)}°</Text>);

  return (
    <View style={{ height: H }} onLayout={e => setW(e.nativeEvent.layout.width)}
      accessible accessibilityLabel={day ? `Temperatura od ${Math.round(lo)} do ${Math.round(hi)} stepeni` : 'Prognoza nije učitana'}>
      {w > 0 && <Svg width={w} height={H} style={StyleSheet.absoluteFill}>
        {slot === 'vece' && [[0.12, 14], [0.3, 44], [0.52, 10], [0.68, 36], [0.93, 58]].map(([a, b], i) => <Circle key={i} cx={a * w} cy={b} r={i % 2 ? 1 : 1.6} fill={C.text} opacity={0.7} />)}
        {mark?.sun && <Circle cx={mark.x} cy={mark.y - mark.lift} r={17} fill="#FFF0CF" />}
        {day?.hours.map((h, i) => {
          const k = kind(h.code); if (h.rain < 50 || !['kiša', 'sneg', 'grmljavina'].includes(k)) return null;
          const yy = y(h.temp);
          return k === 'sneg'
            ? [12, 26, 40].map((o, j) => <Circle key={`${i}${j}`} cx={x(i) + (j % 2 ? 4 : -2)} cy={yy - o} r={2} fill={C.text} />)
            : [0, 16].map((o, j) => <Line key={`${i}${j}`} x1={x(i) + 3 - j * 5} y1={yy - 20 - o} x2={x(i) - j * 5} y2={yy - 9 - o} stroke={C.text} strokeWidth={2} strokeLinecap="round" />);
        })}
        <Path d={`${d} L${w} ${H} L0 ${H} Z`} fill={C.ground} />
        {mark && <Circle cx={mark.x} cy={mark.y} r={5} fill={C.ember} stroke={C.ground} strokeWidth={2} />}
      </Svg>}
      {w > 0 && day && <>{label(iMax, hi, 7)}{Math.abs(x(iMax) - x(iMin)) > 50 && label(iMin, lo, 7)}
        {[6, 12, 18].map(h => <Text key={h} style={[s.hour, { left: x(h) - 20 }]}>{h}h</Text>)}</>}
    </View>);
}

export function SkyBackground({ slot }: { slot: Slot }) {
  return <LinearGradient colors={SKY[slot]} locations={[0, 0.6, 1]} style={StyleSheet.absoluteFill} />;
}

const s = StyleSheet.create({
  temp: { position: 'absolute', width: 42, textAlign: 'center', color: C.text, fontFamily: F.head, fontSize: 21 },
  hour: { position: 'absolute', bottom: 0, width: 40, textAlign: 'center', color: C.soft, fontFamily: F.body, fontSize: 12 },
});
