// Sjaj koji se talasa pri dnu, kao kod Gemini-ja. Miran je dok čekaš, diže se sa glasom, a prelazi s kraja na kraj dok AI razmišlja.
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, type StyleProp, View, type ViewStyle } from 'react-native';
import { glowColors } from './color';
import { C } from './theme';

export type Mood = 'mir' | 'slusa' | 'misli' | 'pise';
const DROP = require('../assets/sjaj.png');
const HIGH: Record<Mood, number> = { mir: 0.15, pise: 0.4, misli: 0.55, slusa: 0.5 };
/** Mrlje: položaj i širina prema širini ekrana, koliko lutaju i koliko traje jedan prelaz. */
const DROPS = [{ at: 0.08, w: 0.85, by: 0.16, ms: 5200 }, { at: 0.42, w: 0.75, by: -0.2, ms: 6700 }, { at: 0.7, w: 0.7, by: 0.17, ms: 4600 }, { at: 0.98, w: 0.8, by: -0.13, ms: 7900 }];
const drive = { useNativeDriver: true };

/** Sat koji pokreće sjaj. Isti ide u karticu i u odsjaj iza nje, pa se kreću zajedno. */
export function useGlow(mood: Mood, motion: boolean, level: Animated.Value) {
  const v = useRef({ drift: DROPS.map(() => new Animated.Value(0)), high: new Animated.Value(0), sweep: new Animated.Value(0), think: new Animated.Value(0) }).current;
  const [still, setStill] = useState(true);
  useEffect(() => {
    let on = true;
    const set = (r: boolean) => { if (on) setStill(r || !motion); }, sub = AccessibilityInfo.addEventListener('reduceMotionChanged', set);
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then(set);
    return () => { on = false; sub.remove(); };
  }, [motion]);
  useEffect(() => {
    if (still) return;
    const ease = Easing.inOut(Easing.sin), all = DROPS.map((d, i) => Animated.loop(Animated.sequence([1, -1, 0].map((to, k) => Animated.timing(v.drift[i], { toValue: to, duration: k === 1 ? d.ms : d.ms / 2, easing: ease, ...drive })))));
    all.forEach(a => a.start());
    return () => all.forEach(a => a.stop());
  }, [still, v]);
  useEffect(() => {
    Animated.spring(v.high, { toValue: HIGH[mood], speed: 5, bounciness: 4, ...drive }).start();
    Animated.timing(v.think, { toValue: mood === 'misli' && !still ? 1 : 0, duration: 300, ...drive }).start();
    if (mood !== 'misli' || still) return;
    const go = Animated.loop(Animated.sequence([1, 0].map(toValue => Animated.timing(v.sweep, { toValue, duration: 900, easing: Easing.inOut(Easing.quad), ...drive }))));
    go.start();
    return () => go.stop();
  }, [mood, still, v]);
  const high = useRef(Animated.add(v.high, Animated.multiply(level, 0.6))).current;
  return { ...v, high };
}

export function Glow({ g, h, accent, strong = 1, style }: { g: ReturnType<typeof useGlow>; /** Visina sjaja dok miruje. */ h: number; accent: string | null; strong?: number; style?: StyleProp<ViewStyle> }) {
  const [w, setW] = useState(0), colors = glowColors(accent), full = (C.dark ? 0.95 : 0.7) * strong;
  const drop = (key: number, width: number, left: number, color: string, opacity: Animated.AnimatedNode | number, x: Animated.AnimatedNode) => (
    <Animated.View key={key} style={{ position: 'absolute', width, height: h * 2, left: left - width / 2, bottom: -h, opacity: opacity as number,
      transform: [{ translateX: x as unknown as number }, { scaleY: g.high.interpolate({ inputRange: [0, 1.2], outputRange: [0.75, 2] }) }] }}>
      <Image source={DROP} resizeMode="stretch" style={{ width, height: h * 2, tintColor: color }} /></Animated.View>);
  return (
    <View pointerEvents="none" accessible={false} onLayout={e => setW(e.nativeEvent.layout.width)} style={[{ position: 'absolute', left: 0, right: 0, bottom: 0, height: h * 2.4, overflow: 'hidden' }, style]}>
      {w > 0 && DROPS.map((d, i) => drop(i, d.w * w, d.at * w, colors[i], g.high.interpolate({ inputRange: [0, 1], outputRange: [full * 0.7, full], extrapolate: 'clamp' }), g.drift[i].interpolate({ inputRange: [-1, 1], outputRange: [-d.by * w, d.by * w] })))}
      {w > 0 && drop(9, w * 0.5, 0, C.dark ? '#DCE9FF' : colors[1], g.think.interpolate({ inputRange: [0, 1], outputRange: [0, full * 0.7] }), g.sweep.interpolate({ inputRange: [0, 1], outputRange: [0, w] }))}
    </View>);
}

/** Isti sjaj iza donje trake na ostalim karticama. Dok se podaci osvežavaju, svetlo prelazi s kraja na kraj. */
export function TabGlow({ h, accent, motion, busy }: { h: number; accent: string | null; motion: boolean; busy: boolean }) {
  const level = useRef(new Animated.Value(0)).current;
  return <Glow g={useGlow(busy ? 'misli' : 'mir', motion, level)} h={h} accent={accent} strong={0.82} />;
}
