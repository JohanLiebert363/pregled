// Živa pozadina za vreme: fotografija koja se polako pomera, a preko nje kiša, sneg, oblaci, magla, zvezde, sunce ili munje.
import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, type ImageSourcePropType, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import type { IconKey } from './brief';
import { C } from './theme';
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

const SLANT = 0.14; // koliko vetar nosi kišu u stranu
/** Sloj kiše: kapi sa svetlim vrhom i prozirnim repom. Isti raspored stoji dva puta, pomeren niz vetar, pa se petlja ne primeti. */
function Rain({ h, n, ms, seed, size, long, o }: { h: number; n: number; ms: number; seed: number; size: number; long: number; o: number }) {
  const { width } = useWindowDimensions(), fall = useLoop(ms), by = h * SLANT, id = `kap${seed}`;
  const drops = useMemo(() => { const r = random(seed * 7919); return Array.from({ length: n }, () => ({ x: r() * (width + by), y: r() * h, l: long * (0.6 + r() * 0.7), o: 0.45 + r() * 0.55 })); }, [n, h, seed, width, long, by]);
  return (
    <Animated.View style={{ position: 'absolute', top: -h, left: 0, opacity: o, transform: [{ translateY: fall.interpolate({ inputRange: [0, 1], outputRange: [0, h] }) }, { translateX: fall.interpolate({ inputRange: [0, 1], outputRange: [0, -by] }) }] }}>
      <Svg width={width + by * 2} height={h * 2}><Defs><LinearGradient id={id} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#fff" stopOpacity={0} /><Stop offset="1" stopColor="#fff" stopOpacity={0.95} /></LinearGradient></Defs>
        {[0, 1].flatMap(k => drops.map((d, i) => { const X = d.x + (k ? 0 : by), y = d.y + k * h, e = d.l * SLANT; return <Path key={`${k}-${i}`} d={`M${X + e} ${y - d.l}L${X - size / 2} ${y}a${size / 2} ${size / 2} 0 0 0 ${size} 0Z`} fill={`url(#${id})`} opacity={d.o} />; }))}</Svg></Animated.View>);
}
/** Krug koji kap ostavi kad padne. */
function Ripple({ left, top, w, ms, delay }: { left: string; top: number; w: number; ms: number; delay: number }) {
  const v = useLoop(ms, false, delay);
  return <Animated.View style={{ position: 'absolute', left: left as `${number}%`, top, width: w, height: w * 0.32, borderRadius: w, borderWidth: 1.2, borderColor: '#fff', opacity: v.interpolate({ inputRange: [0, 0.08, 0.6, 1], outputRange: [0, 0.7, 0, 0] }), transform: [{ scale: v.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0.15, 1, 1] }) }] }} />;
}
/** Sloj pahulja koje padaju i njišu se. */
function Snow({ h, n, ms, seed, size }: { h: number; n: number; ms: number; seed: number; size: number }) {
  const fall = useLoop(ms), sway = useLoop(4200 + seed * 300, true);
  const flakes = useMemo(() => { const r = random(seed * 7919); return Array.from({ length: n }, () => ({ x: r() * 104 - 2, y: r() * h, o: 0.6 + r() * 0.4, k: 0.7 + r() * 0.6 })); }, [n, h, seed]);
  return (
    <Animated.View style={[x.layer, { height: h * 2, top: -h, transform: [{ translateY: fall.interpolate({ inputRange: [0, 1], outputRange: [0, h] }) }, { translateX: sway.interpolate({ inputRange: [0, 1], outputRange: [-9, 9] }) }] }]}>
      {[0, h].flatMap(top => flakes.map((d, i) => <View key={`${top}-${i}`} style={{ position: 'absolute', left: `${d.x}%`, top: top + d.y, opacity: d.o, backgroundColor: '#FFFFFF', width: size * d.k, height: size * d.k, borderRadius: size }} />))}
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
const R = 420; // dužina zraka
/** Zraci koji se polako okreću oko sunca. Posle jednog razmaka slika je ista, pa petlja nema skok. */
function Rays({ n, wide, ms, turn, o, id }: { n: number; wide: number; ms: number; turn: 1 | -1; o: number; id: string }) {
  const v = useLoop(ms), step = 360 / n;
  const d = useMemo(() => Array.from({ length: n }, (_, i) => { const a = (i * 2 * Math.PI) / n, p = (q: number) => `${R + R * Math.cos(q)} ${R + R * Math.sin(q)}`; return `M${R} ${R}L${p(a - wide)}L${p(a + wide)}Z`; }).join(''), [n, wide]);
  return (
    <Animated.View style={{ position: 'absolute', top: 60 - R, right: 80 - R, opacity: o, transform: [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${step * turn}deg`] }) }] }}>
      <Svg width={R * 2} height={R * 2}><Defs><RadialGradient id={id} gradientUnits="userSpaceOnUse" cx={R} cy={R} rx={R} ry={R}><Stop offset="0" stopColor="#FFF3C4" stopOpacity={0.75} /><Stop offset="0.45" stopColor="#FFE59A" stopOpacity={0.26} /><Stop offset="1" stopColor="#FFDC7A" stopOpacity={0} /></RadialGradient></Defs>
        <Path d={d} fill={`url(#${id})`} /></Svg></Animated.View>);
}
function Glow() {
  const v = useLoop(4600, true);
  return (
    <Animated.View style={{ position: 'absolute', top: -130, right: -110, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.65, 1] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.12] }) }] }}>
      <Svg width={380} height={380}><Defs><RadialGradient id="sunce" cx="50%" cy="50%" rx="50%" ry="50%"><Stop offset="0" stopColor="#FFFBEA" stopOpacity={1} /><Stop offset="0.16" stopColor="#FFF0B8" stopOpacity={0.85} /><Stop offset="0.4" stopColor="#FFE28A" stopOpacity={0.36} /><Stop offset="1" stopColor="#FFD35C" stopOpacity={0} /></RadialGradient></Defs>
        <Ellipse cx={190} cy={190} rx={190} ry={190} fill="url(#sunce)" /></Svg></Animated.View>);
}
/** Čestice u sunčevom svetlu koje lebde naviše. */
function Motes({ h }: { h: number }) {
  const v = useLoop(9000, true), dots = useMemo(() => { const r = random(31337); return Array.from({ length: 14 }, () => ({ x: r() * 100, y: h * (0.15 + r() * 0.6), s: 2 + r() * 3, o: 0.25 + r() * 0.4 })); }, [h]);
  return <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [16, -26] }) }, { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-8, 12] }) }] }]}>{dots.map((d, i) => <View key={i} style={{ position: 'absolute', left: `${d.x}%`, top: d.y, width: d.s, height: d.s, borderRadius: d.s, opacity: d.o, backgroundColor: '#FFF1BF' }} />)}</Animated.View>;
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
  // Tamna tema ima noćnu fotografiju i danju, pa na njoj sijaju zvezde umesto sunca, i obrnuto.
  const seen = kind === 'sunce' || kind === 'mesec' ? (C.dark ? 'mesec' : 'sunce') : kind;
  return motion && !calm ? <Moving key={seen} photo={photo} kind={seen} h={h} /> : <Photo source={photo} />;
}
const RIPPLES: [string, number, number, number, number][] = [['6%', 26, 34, 1500, 0], ['23%', 44, 24, 1900, 500], ['41%', 20, 38, 1700, 900], ['58%', 50, 22, 2100, 300], ['72%', 28, 32, 1600, 1200], ['88%', 42, 26, 1850, 700]];
function Moving({ photo, kind, h }: { photo: ImageSourcePropType; kind: IconKey; h: number }) {
  const pan = useLoop(16000, true), wet = kind === 'kisa' || kind === 'grom';
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scale: pan.interpolate({ inputRange: [0, 1], outputRange: [1.02, 1.12] }) }, { translateX: pan.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) }] }]}><Photo source={photo} /></Animated.View>
      {kind === 'sunce' && <><Rays id="z1" n={12} wide={0.07} ms={15000} turn={1} o={0.75} /><Rays id="z2" n={9} wide={0.12} ms={26000} turn={-1} o={0.4} /><Glow /><Motes h={h} /></>}
      {kind === 'mesec' && <><Stars h={h} n={16} ms={2600} seed={1} /><Stars h={h} n={14} ms={3700} seed={2} /></>}
      {(kind === 'oblak' || wet) && <><Puff id="o1" top={-20} left={-60} w={320} h={130} o={wet ? 0.26 : 0.6} ms={19000} by={70} /><Puff id="o2" top={h * 0.2} left={130} w={300} h={110} o={wet ? 0.2 : 0.5} ms={26000} by={-80} /></>}
      {kind === 'magla' && <><Puff id="m1" top={h * 0.1} left={-120} w={560} h={150} o={0.5} ms={17000} by={60} /><Puff id="m2" top={h * 0.36} left={-60} w={560} h={150} o={0.45} ms={23000} by={-70} /></>}
      {wet && <><Rain h={h} n={52} ms={1500} seed={2} size={1.3} long={22} o={0.6} /><Rain h={h} n={38} ms={980} seed={1} size={2} long={40} o={0.8} /><Rain h={h} n={12} ms={640} seed={5} size={3} long={70} o={0.8} />
        {RIPPLES.map(([left, up, w, ms, delay]) => <Ripple key={left} left={left} top={h - up} w={w} ms={ms} delay={delay} />)}</>}
      {kind === 'sneg' && <><Snow h={h} n={15} ms={8000} seed={3} size={7} /><Snow h={h} n={24} ms={13000} seed={4} size={4} /></>}
      {kind === 'grom' && <Flash />}
    </View>);
}
const x = StyleSheet.create({ layer: { position: 'absolute', left: 0, right: 0 } });
