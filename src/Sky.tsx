// Živa pozadina za vreme: fotografija koja se polako pomera, a preko nje kiša, sneg, oblaci, magla, zvezde, sunce ili munje.
import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, type ImageSourcePropType, StyleSheet, View } from 'react-native';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import type { IconKey } from './brief';
import { Photo } from './ui';

const native = { useNativeDriver: true };
/** Vrednost koja se ponavlja od 0 do 1. Sa `back` se vraća istim putem. */
function useLoop(ms: number, back = false, delay = 0) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const to = (toValue: number) => Animated.timing(v, { toValue, duration: ms, easing: back ? Easing.inOut(Easing.sin) : Easing.linear, ...native });
    v.setValue(0);
    const a = Animated.loop(back ? Animated.sequence([to(1), to(0)]) : to(1)), t = setTimeout(() => a.start(), delay);
    return () => { clearTimeout(t); a.stop(); };
  }, [ms, back, delay]);
  return v;
}
const random = (seed: number) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

/** Jedan sloj kapi ili pahulja. Isti raspored stoji dva puta jedan iznad drugog, pa se petlja ne primeti. */
function Fall({ snow, h, n, ms, seed, size }: { snow: boolean; h: number; n: number; ms: number; seed: number; size: number }) {
  const fall = useLoop(ms), sway = useLoop(4200 + seed * 300, true);
  const drops = useMemo(() => { const r = random(seed * 7919); return Array.from({ length: n }, () => ({ x: r() * 104 - 2, y: r() * h, o: (snow ? 0.6 : 0.4) + r() * 0.4, k: 0.7 + r() * 0.6 })); }, [n, h, seed, snow]);
  return (
    <Animated.View style={[x.layer, { height: h * 2, top: -h, transform: [{ translateY: fall.interpolate({ inputRange: [0, 1], outputRange: [0, h] }) }, { translateX: snow ? sway.interpolate({ inputRange: [0, 1], outputRange: [-9, 9] }) : 0 }] }]}>
      {[0, h].flatMap(top => drops.map((d, i) => <View key={`${top}-${i}`} style={[{ position: 'absolute', left: `${d.x}%`, top: top + d.y, opacity: d.o, backgroundColor: '#FFFFFF' },
        snow ? { width: size * d.k, height: size * d.k, borderRadius: size } : { width: size, height: 22 * d.k * size, borderRadius: size, transform: [{ rotate: '8deg' }] }]} />))}
    </Animated.View>);
}
/** Meka bela mrlja: oblak ili pramen magle koji klizi levo-desno. */
function Puff({ id, top, left, w, h, o, ms, by }: { id: string; top: number; left: number; w: number; h: number; o: number; ms: number; by: number }) {
  const v = useLoop(ms, true);
  return (
    <Animated.View style={{ position: 'absolute', top, left, opacity: o, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-by, by] }) }] }}>
      <Svg width={w} height={h}><Defs><RadialGradient id={id} cx="50%" cy="50%" rx="50%" ry="50%"><Stop offset="0" stopColor="#fff" stopOpacity={0.9} /><Stop offset="0.55" stopColor="#fff" stopOpacity={0.32} /><Stop offset="1" stopColor="#fff" stopOpacity={0} /></RadialGradient></Defs>
        <Ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} fill={`url(#${id})`} /></Svg></Animated.View>);
}
function Stars({ h, n, ms, seed }: { h: number; n: number; ms: number; seed: number }) {
  const v = useLoop(ms, true, seed * 500), dots = useMemo(() => { const r = random(seed * 104729); return Array.from({ length: n }, () => ({ x: r() * 100, y: r() * h * 0.6, s: 1.4 + r() * 1.8 })); }, [n, h, seed]);
  return <Animated.View style={[StyleSheet.absoluteFill, { opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1] }) }]}>{dots.map((d, i) => <View key={i} style={{ position: 'absolute', left: `${d.x}%`, top: d.y, width: d.s, height: d.s, borderRadius: 2, backgroundColor: '#fff' }} />)}</Animated.View>;
}
function Glow() {
  const v = useLoop(5200, true);
  return (
    <Animated.View style={{ position: 'absolute', top: -130, right: -110, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0.9] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.12] }) }] }}>
      <Svg width={380} height={380}><Defs><RadialGradient id="sunce" cx="50%" cy="50%" rx="50%" ry="50%"><Stop offset="0" stopColor="#FFF6D0" stopOpacity={0.95} /><Stop offset="0.3" stopColor="#FFE28A" stopOpacity={0.45} /><Stop offset="1" stopColor="#FFD35C" stopOpacity={0} /></RadialGradient></Defs>
        <Ellipse cx={190} cy={190} rx={190} ry={190} fill="url(#sunce)" /></Svg></Animated.View>);
}
/** Jedan blag bljesak na svakih osam sekundi, bez brzog treperenja. */
function Flash() {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.sequence([Animated.delay(7000), Animated.timing(v, { toValue: 0.42, duration: 110, ...native }), Animated.timing(v, { toValue: 0, duration: 890, ...native })]));
    a.start(); return () => a.stop();
  }, []);
  return <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#DCE6FF', opacity: v }]} />;
}

export function Sky({ photo, kind, h, motion }: { photo: ImageSourcePropType; kind: IconKey; h: number; motion: boolean }) {
  const [calm, setCalm] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setCalm).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setCalm);
    return () => sub.remove();
  }, []);
  return motion && !calm ? <Moving key={kind} photo={photo} kind={kind} h={h} /> : <Photo source={photo} />;
}
function Moving({ photo, kind, h }: { photo: ImageSourcePropType; kind: IconKey; h: number }) {
  const pan = useLoop(16000, true), wet = kind === 'kisa' || kind === 'grom';
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scale: pan.interpolate({ inputRange: [0, 1], outputRange: [1.02, 1.12] }) }, { translateX: pan.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) }] }]}><Photo source={photo} /></Animated.View>
      {kind === 'sunce' && <Glow />}
      {kind === 'mesec' && <><Stars h={h} n={16} ms={2600} seed={1} /><Stars h={h} n={14} ms={3700} seed={2} /></>}
      {(kind === 'oblak' || wet) && <><Puff id="o1" top={-20} left={-60} w={320} h={130} o={wet ? 0.26 : 0.6} ms={19000} by={70} /><Puff id="o2" top={h * 0.2} left={130} w={300} h={110} o={wet ? 0.2 : 0.5} ms={26000} by={-80} /></>}
      {kind === 'magla' && <><Puff id="m1" top={h * 0.1} left={-120} w={560} h={150} o={0.5} ms={17000} by={60} /><Puff id="m2" top={h * 0.36} left={-60} w={560} h={150} o={0.45} ms={23000} by={-70} /></>}
      {wet && <><Fall snow={false} h={h} n={16} ms={900} seed={1} size={1.6} /><Fall snow={false} h={h} n={22} ms={1300} seed={2} size={1} /></>}
      {kind === 'sneg' && <><Fall snow h={h} n={15} ms={8000} seed={3} size={7} /><Fall snow h={h} n={24} ms={13000} seed={4} size={4} /></>}
      {kind === 'grom' && <Flash />}
    </View>);
}
const x = StyleSheet.create({ layer: { position: 'absolute', left: 0, right: 0 } });
