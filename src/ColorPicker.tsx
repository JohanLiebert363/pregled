// Birač boje: polje za zasićenost i svetlinu, skala nijansi i upis koda. Boja se primenjuje kad se prst podigne.
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useRef, useState } from 'react';
import { type AccessibilityActionEvent, PanResponder, StyleSheet, Text, View } from 'react-native';
import { TextInput } from './TextInput';
import { type Hsv, isHex, toHex, toHsv } from './color';
import { tr } from './i18n';
import { C, F, sheet } from './theme';

const RAINBOW = ['#FF0000', '#FFFF00', '#00FF00', '#00FFFF', '#0000FF', '#FF00FF', '#FF0000'] as const, KNOB = 30;
const part = (v: number) => Math.min(1, Math.max(0, v));

export function ColorPicker({ value, pick }: { value: string; pick: (hex: string) => void }) {
  const [now, setNow] = useState<Hsv>(() => toHsv(value)), [w, setW] = useState(0), [typed, setTyped] = useState(value.toUpperCase());
  const at = useRef({ now, w, pick }), sent = useRef(value);
  at.current = { now, w, pick };
  // Nijansa se ne vidi u sivoj boji, pa se posle sopstvenog izbora ne računa ponovo iz koda.
  useEffect(() => { if (value !== sent.current) { sent.current = value; setNow(toHsv(value)); } setTyped(value.toUpperCase()); }, [value]);
  const move = (p: Partial<Hsv>) => { const next = { ...at.current.now, ...p }; at.current.now = next; setNow(next); setTyped(toHex(next)); };
  const done = () => { const c = toHex(at.current.now); if (c !== sent.current) { sent.current = c; at.current.pick(c); } };
  const pan = useMemo(() => {
    const make = (go: (x: number, y: number) => void) => {
      let x0 = 0, y0 = 0;
      return PanResponder.create({
        onStartShouldSetPanResponder: () => true, onMoveShouldSetPanResponder: () => true, onPanResponderTerminationRequest: () => false, // da lista ne preuzme prevlačenje
        onPanResponderGrant: e => { x0 = e.nativeEvent.locationX; y0 = e.nativeEvent.locationY; go(x0, y0); },
        onPanResponderMove: (_, g) => go(x0 + g.dx, y0 + g.dy), onPanResponderRelease: done, onPanResponderTerminate: done,
      });
    };
    return { field: make((x, y) => move({ s: part(x / (at.current.w || 1)), v: 1 - part(y / H) })), hue: make(x => move({ h: part(x / (at.current.w || 1)) * 359.9 })) };
  }, []);
  const steps = (f: (by: number) => Partial<Hsv>) => ({ accessibilityActions: [{ name: 'increment' }, { name: 'decrement' }], onAccessibilityAction: (e: AccessibilityActionEvent) => { move(f(e.nativeEvent.actionName === 'increment' ? 1 : -1)); done(); } });
  const color = toHex(now), pure = toHex({ h: now.h, s: 1, v: 1 });
  return (
    <View style={x.box}>
      <View onLayout={e => setW(e.nativeEvent.layout.width)}>
        <View {...pan.field.panHandlers} style={[x.field, { backgroundColor: pure }]} accessible accessibilityRole="adjustable" accessibilityLabel={tr('Jačina boje')} accessibilityValue={{ text: color }} {...steps(by => ({ v: part(now.v + by * 0.1) }))}>
          <LinearGradient pointerEvents="none" colors={['#FFFFFF', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[StyleSheet.absoluteFill, { borderRadius: 22 }]} />
          <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0)', '#000000']} style={[StyleSheet.absoluteFill, { borderRadius: 22 }]} />
          <View pointerEvents="none" style={[x.knob, { left: now.s * w - KNOB / 2, top: (1 - now.v) * H - KNOB / 2, backgroundColor: color }]} /></View>
        <View {...pan.hue.panHandlers} style={x.hue} accessible accessibilityRole="adjustable" accessibilityLabel={tr('Nijansa')} accessibilityValue={{ min: 0, max: 360, now: Math.round(now.h) }} {...steps(by => ({ h: (now.h + by * 15 + 360) % 360 }))}>
          <LinearGradient pointerEvents="none" colors={RAINBOW} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={x.rainbow} />
          <View pointerEvents="none" style={[x.knob, { left: (now.h / 360) * w - KNOB / 2, top: 9, backgroundColor: pure }]} /></View></View>
      <View style={x.row}><View style={[x.sample, { backgroundColor: color }]} />
        <TextInput style={x.input} value={typed} maxLength={7} autoCapitalize="characters" autoCorrect={false} accessibilityLabel={tr('Kod boje')}
          onChangeText={t => { const c = `#${t.replace(/[^0-9a-f]/gi, '').slice(0, 6)}`.toUpperCase(); setTyped(c); if (isHex(c)) { const next = toHsv(c); at.current.now = next; setNow(next); done(); } }} />
        <Text style={x.note}>{tr('Prevuci prstom ili upiši kod.')}</Text></View>
    </View>);
}
const H = 170;
const x = sheet(() => ({
  box: { marginTop: 14 }, field: { height: H, borderRadius: 22, overflow: 'visible' }, hue: { height: 48, justifyContent: 'center', marginTop: 10 }, rainbow: { height: 22, borderRadius: 11 },
  knob: { position: 'absolute', width: KNOB, height: KNOB, borderRadius: KNOB / 2, borderWidth: 3, borderColor: '#FFFFFF', boxShadow: '0px 1px 4px rgba(0,0,0,0.45)' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 }, sample: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: C.line },
  input: { width: 112, height: 44, borderRadius: 22, paddingHorizontal: 16, backgroundColor: C.raised, color: C.text, fontFamily: F.strong, fontSize: 16 }, note: { flex: 1, color: C.soft, fontFamily: F.body, fontSize: 14 },
}));
