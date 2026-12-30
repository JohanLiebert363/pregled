// Pokreti za celu aplikaciju: sadržaj izroni jedan za drugim, redovi se otvaraju i skupljaju, trake i brojevi rastu.
// Sve stoji kad je u telefonu isključeno pomeranje, ili kad je isključeno u podešavanjima. Tada se sadržaj odmah vidi.
import { Children, createContext, isValidElement, type ReactElement, type ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, type StyleProp, StyleSheet, Text, type TextProps, useWindowDimensions, View, type ViewProps, type ViewStyle } from 'react-native';
import { merge, type Red } from './redovi';
import { C, F } from './theme';

let calm = false, wanted = true;
AccessibilityInfo.isReduceMotionEnabled().then(v => { calm = v; }).catch(() => {});
AccessibilityInfo.addEventListener('reduceMotionChanged', v => { calm = v; });
/** Prekidač iz podešavanja. */
export const allowMotion = (on: boolean) => { wanted = on; };
export const moves = () => wanted && !calm;

// Ono što se nacrta u istom trenutku kreće jedno za drugim. Dalji delovi su ispod ekrana, pa se ne pomeraju.
const wave = { at: 0, n: 0 }, STEP = 38, MOST = 14;
const turnOf = () => { const now = Date.now(); if (now - wave.at > 90) wave.n = 0; wave.at = now; return wave.n++; };
const Inside = createContext(false);

/** Izroni odozdo i pojavi se. Ono što je već u takvom delu ne kreće se još jednom. Kad se `again` promeni, pokret se ponovi. */
export function Rise({ children, style, x = 0, y = 26, again, off, ...rest }: ViewProps & { x?: number; y?: number; again?: unknown; /** Van ekrana, pa stoji. */ off?: boolean }) {
  const inside = useContext(Inside) || !!off, [v] = useState(() => new Animated.Value(inside || !moves() ? 1 : 0));
  useEffect(() => {
    if (inside || !moves()) return v.setValue(1);
    const n = turnOf(); if (n >= MOST) return v.setValue(1);
    v.setValue(0); const go = Animated.timing(v, { toValue: 1, duration: 380, delay: n * STEP, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    go.start(); return () => go.stop();
  }, [again]);
  const to = (a: number) => v.interpolate({ inputRange: [0, 1], outputRange: [a, 0] });
  return <Animated.View {...rest} style={[style, !inside && { opacity: v, transform: [{ translateX: to(x) }, { translateY: to(y) }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) }] }]}><Inside.Provider value={true}>{children}</Inside.Provider></Animated.View>;
}

/** Deca sa `key`: novi red se otvori, a obrisan skupi, umesto da spisak skoči. */
export function Rows({ children }: { children: ReactNode }) {
  const kept = useRef<Red<ReactElement>[] | null>(null), [, redraw] = useState(0);
  const now = Children.toArray(children).filter(isValidElement).map(el => ({ key: String(el.key), el: el as ReactElement }));
  kept.current = moves() ? merge(kept.current, now) : merge(null, now);
  const end = (key: string) => { kept.current = kept.current?.filter(r => r.key !== key || !r.gone) ?? null; redraw(n => n + 1); };
  return <>{kept.current.map(r => <Line key={r.key} gone={r.gone} fresh={r.fresh} end={() => end(r.key)}>{r.el}</Line>)}</>;
}
function Line({ gone, fresh, end, children }: { gone: boolean; fresh: boolean; end: () => void; children: ReactNode }) {
  // Visina se pamti bez novog crtanja, jer se meri svaki red, a pokrene se retko koji.
  const [v] = useState(() => new Animated.Value(fresh ? 0 : 1)), h = useRef(0), [size, setSize] = useState(0), [seen, setSeen] = useState(false), [busy, setBusy] = useState(fresh), at = useRef<0 | 1>(fresh ? 0 : 1), done = useRef(end); done.current = end;
  useEffect(() => {
    const to = gone ? 0 : 1; if (at.current === to || (to && !h.current)) return; // novi red prvo čeka da mu se izmeri visina
    at.current = to; setSize(h.current); setBusy(true); const go = Animated.timing(v, { toValue: to, duration: to ? 260 : 200, easing: Easing.out(Easing.cubic), useNativeDriver: false });
    go.start(({ finished }) => { if (!finished) return; if (to) setBusy(false); else done.current(); }); return () => go.stop();
  }, [gone, seen]); // `size` ne sme ovde, jer bi promena visine prekinula pokret
  return (
    <Animated.View style={busy && { overflow: 'hidden', opacity: v, height: v.interpolate({ inputRange: [0, 1], outputRange: [0, size] }) }} pointerEvents={gone ? 'none' : 'auto'} accessibilityElementsHidden={gone} importantForAccessibility={gone ? 'no-hide-descendants' : 'auto'}>
      <View onLayout={e => { h.current = e.nativeEvent.layout.height; if (busy && !gone && Math.abs(h.current - size) > 0.5) { setSize(h.current); setSeen(true); } }}>{children}</View></Animated.View>);
}

/** Traka ili stubić koji naraste. `part` je od 0 do 1. */
export function Fill({ part, style, tall }: { part: number; style: StyleProp<ViewStyle>; /** Raste uvis, do ove visine. */ tall?: number }) {
  const [v] = useState(() => new Animated.Value(moves() ? 0 : part)), was = useRef(false);
  useEffect(() => {
    if (!moves()) return v.setValue(part);
    const go = Animated.timing(v, { toValue: part, duration: 700, delay: was.current ? 0 : 220, easing: Easing.out(Easing.cubic), useNativeDriver: false }); was.current = true;
    go.start(); return () => go.stop();
  }, [part]);
  return <Animated.View style={[style, tall ? { height: v.interpolate({ inputRange: [0, 1], outputRange: [0, tall] }) } : { width: v.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />;
}

/** Broj koji se odbroji do nove vrednosti. Čitač ekrana odmah dobija pravu. */
export function Count({ n, from = 0, say = String, ...rest }: TextProps & { n: number; from?: number; say?: (n: number) => string }) {
  const [at, setAt] = useState(moves() ? from : n), now = useRef(at);
  useEffect(() => {
    const a = now.current, t0 = Date.now(), put = (k: number) => { now.current = k; setAt(k); }; let id = 0;
    if (!moves() || a === n) return put(n);
    const step = () => { const p = Math.min(1, (Date.now() - t0) / 650); put(p < 1 ? Math.round(a + (n - a) * (1 - (1 - p) ** 3)) : n); if (p < 1) id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
  }, [n]);
  return <Text {...rest} accessibilityLabel={say(n)}>{say(at)}</Text>;
}

/** Zaklon u boji pozadine koji se skloni udesno, pa crta ispod njega izgleda kao da se upravo povlači. */
export function Reveal({ children, w, again }: { children: ReactNode; w: number; again?: unknown }) {
  const [v] = useState(() => new Animated.Value(moves() ? 0 : 1));
  useEffect(() => { if (!moves()) return v.setValue(1); v.setValue(0); const go = Animated.timing(v, { toValue: 1, duration: 1500, delay: 250, easing: Easing.inOut(Easing.quad), useNativeDriver: true }); go.start(); return () => go.stop(); }, [again]);
  return <View style={{ overflow: 'hidden' }}>{children}<Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: C.ground, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, w] }) }] }]} /></View>;
}

/** Mesto za sadržaj koji se učitava. */
export function Waiting({ rows, style }: { rows: number; style: StyleProp<ViewStyle> }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => { if (!moves()) return; const go = Animated.loop(Animated.sequence([1, 0].map(toValue => Animated.timing(v, { toValue, duration: 750, easing: Easing.inOut(Easing.quad), useNativeDriver: true })))); go.start(); return () => go.stop(); }, []);
  return <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{Array.from({ length: rows }, (_, i) => <Animated.View key={i} style={[style, { opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.9 - i * 0.18, 0.45 - i * 0.09] }) }]} />)}</View>;
}

const RAYS = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
/** Prsten i tačkice oko kvačice, samo kad se upravo štiklira. */
export function Burst({ on }: { on: boolean }) {
  const [v] = useState(() => new Animated.Value(1)), was = useRef(on), [seen, setSeen] = useState(false);
  useEffect(() => { const now = on && !was.current; was.current = on; if (!now || !moves()) return setSeen(false); v.setValue(0); setSeen(true); const go = Animated.timing(v, { toValue: 1, duration: 520, easing: Easing.out(Easing.quad), useNativeDriver: true }); go.start(({ finished }) => { if (finished) setSeen(false); }); return () => go.stop(); }, [on]);
  if (!seen) return null;
  const to = (a: number, b: number) => v.interpolate({ inputRange: [0, 1], outputRange: [a, b] }), fade = v.interpolate({ inputRange: [0, 0.4, 1], outputRange: [1, 0.9, 0] }), dot: ViewStyle = { position: 'absolute', width: 5, height: 5, borderRadius: 3, backgroundColor: C.accent };
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
    <Animated.View style={{ position: 'absolute', width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: C.accent, opacity: to(0.8, 0), transform: [{ scale: to(0.8, 1.9) }] }} />
    {RAYS.map(a => <Animated.View key={a} style={[dot, { opacity: fade, transform: [{ translateX: to(Math.cos(a) * 8, Math.cos(a) * 25) }, { translateY: to(Math.sin(a) * 8, Math.sin(a) * 25) }, { scale: to(1.2, 0.4) }] }]} />)}</View>;
}

let counted = true;
/** Isključeno zajedno sa karticom „Niz i poeni”. */
export const allowPoints = (on: boolean) => { counted = on; };
/** „+10” koje odleti uvis kad se obaveza upravo štiklira. */
export function Gain({ on, n }: { on: boolean; n: number }) {
  const [v] = useState(() => new Animated.Value(1)), was = useRef(on), [seen, setSeen] = useState(false);
  useEffect(() => { const now = on && !was.current; was.current = on; if (!now || !counted || !moves()) return setSeen(false); v.setValue(0); setSeen(true); const go = Animated.timing(v, { toValue: 1, duration: 950, easing: Easing.out(Easing.quad), useNativeDriver: true }); go.start(({ finished }) => { if (finished) setSeen(false); }); return () => go.stop(); }, [on]);
  if (!seen) return null;
  return <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', right: 40, top: 10, borderRadius: 14, paddingHorizontal: 10, height: 28, justifyContent: 'center', backgroundColor: C.lime, opacity: v.interpolate({ inputRange: [0, 0.12, 0.7, 1], outputRange: [0, 1, 1, 0] }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [8, -14] }) }] }}><Text style={{ color: C.ink, fontFamily: F.head, fontSize: 15 }}>+{n}</Text></Animated.View>;
}

const BITS = Array.from({ length: 34 }, (_, i) => ({ x: (i * 0.618) % 1, late: ((i * 7) % 10) / 28, turn: 240 + ((i * 53) % 480), sway: ((i % 5) - 2) * 22, w: 7 + (i % 3) * 3 }));
/** Papirići preko ekrana kad je sve za danas završeno. Broj `at` se poveća svaki put. */
export function Party({ at }: { at: number }) {
  const { width, height } = useWindowDimensions(), [v] = useState(() => new Animated.Value(0)), [on, setOn] = useState(false);
  useEffect(() => { if (!at || !moves()) return; v.setValue(0); setOn(true); const go = Animated.timing(v, { toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: true }); go.start(({ finished }) => { if (finished) setOn(false); }); return () => go.stop(); }, [at]);
  if (!on) return null;
  const tones = [C.lime, C.accent, '#7AA8FF', '#FF8FB8', '#FFC857'];
  return <View pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{BITS.map((b, i) => {
    const to = (outputRange: number[] | string[]) => v.interpolate({ inputRange: [b.late, 1], outputRange: outputRange as number[], extrapolate: 'clamp' });
    return <Animated.View key={i} style={{ position: 'absolute', top: 0, left: b.x * width, width: b.w, height: b.w * 1.5, borderRadius: 2, backgroundColor: tones[i % tones.length], opacity: v.interpolate({ inputRange: [0, 0.8, 1], outputRange: [1, 1, 0] }), transform: [{ translateY: to([-30, height * 0.95]) }, { translateX: to([0, b.sway]) }, { rotate: to(['0deg', `${b.turn}deg`]) }] }} />; })}</View>;
}
