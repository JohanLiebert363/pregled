// Klizač: prevlači se prstom, a čitač ekrana ga menja korak po korak.
import { useMemo, useRef, useState } from 'react';
import { PanResponder, View } from 'react-native';
import { C, sheet } from './theme';

const KNOB = 30;
/** `done` stiže kad se prst podigne, a `set` dok se vuče. */
export function Klizac({ value, from = 0, to, step = 1, set, done, label, text, tall, color }: { value: number; from?: number; to: number; step?: number; set: (n: number) => void; done?: (n: number) => void; label: string; text: string; /** Visoka traka, kao baterija. */ tall?: boolean; color?: string }) {
  const [w, setW] = useState(0), part = Math.min(1, Math.max(0, (value - from) / (to - from))), at = useRef({ w, set, done, last: value }); Object.assign(at.current, { w, set, done });
  const round = (n: number) => Math.min(to, Math.max(from, Math.round(n / step) * step));
  const pan = useMemo(() => {
    let x0 = 0; const go = (x: number) => { const n = round(from + Math.min(1, Math.max(0, x / (at.current.w || 1))) * (to - from)); if (n !== at.current.last) { at.current.last = n; at.current.set(n); } }, end = () => at.current.done?.(at.current.last);
    return PanResponder.create({ onStartShouldSetPanResponder: () => true, onMoveShouldSetPanResponder: () => true, onPanResponderTerminationRequest: () => false, onPanResponderGrant: e => { at.current.last = NaN; x0 = e.nativeEvent.locationX; go(x0); }, onPanResponderMove: (_, g) => go(x0 + g.dx), onPanResponderRelease: end, onPanResponderTerminate: end });
  }, [from, to, step]);
  const nudge = (by: number) => { const n = round(value + by * Math.max(step, (to - from) / 20)); set(n); done?.(n); };
  return (
    <View {...pan.panHandlers} onLayout={e => setW(e.nativeEvent.layout.width)} style={[x.hit, tall && { height: 64 }]} accessible accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{ text }} accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={e => nudge(e.nativeEvent.actionName === 'increment' ? 1 : -1)}>
      <View pointerEvents="none" style={[x.track, tall && x.tall]}><View style={[{ height: '100%', borderRadius: tall ? 18 : 7, backgroundColor: color ?? C.lime, width: `${Math.max(tall ? 4 : 0, part * 100)}%` }]} /></View>
      {!tall && <View pointerEvents="none" style={[x.knob, { left: part * Math.max(0, w - KNOB) }]} />}</View>);
}
const x = sheet(() => ({
  hit: { height: 48, justifyContent: 'center' }, track: { height: 14, borderRadius: 7, backgroundColor: C.high, overflow: 'hidden' }, tall: { height: 64, borderRadius: 22, padding: 4 },
  knob: { position: 'absolute', width: KNOB, height: KNOB, borderRadius: KNOB / 2, backgroundColor: C.text, borderWidth: 3, borderColor: C.raised },
}));
