// Donja traka. Istaknuto polje klizi do izabrane kartice, a može i da se prevuče prstom preko trake. Dodire prima mirni sloj ispod slike, pa rade i usred pokreta.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { tick } from './etcode/components/haptics';
import type { UI } from './glyphs';
import { Icon } from './icons';
import { labelWidth, landAt, NAV, navSizes, pillAt } from './nav';
import { C, F, sheet } from './theme';

type Tab<K> = { id: K; label: string; icon: keyof typeof UI };
export function NavBar<K extends string>({ tabs, at, go, width, bottom }: { tabs: Tab<K>[]; at: K; go: (k: K) => void; width: number; bottom: number }) {
  const size = navSizes(width, tabs.length), { cell, pad, label } = size, on = label ? Math.min(size.on, Math.ceil(Math.max(...tabs.map(t => labelWidth(t.label)))) + 29 + 2 * pad) : cell;
  const i = Math.max(0, tabs.findIndex(t => t.id === at)), step = cell + NAV.gap, more = on - cell, p = useRef(new Animated.Value(i)).current, [down, setDown] = useState(-1);
  useEffect(() => { Animated.spring(p, { toValue: i, speed: 16, bounciness: 5, useNativeDriver: true }).start(); }, [i, p]);
  const lift = useRef(new Animated.Value(0)).current, live = useRef({ tabs, i, go, width, cell, on }); live.current = { tabs, i, go, width, cell, on };
  const pan = useMemo(() => {
    let at = 0, off = 0, over = 0, from = 0;
    const raise = (toValue: number) => Animated.spring(lift, { toValue, speed: 24, bounciness: 8, useNativeDriver: true }).start();
    const spot = (px: number) => { const l = live.current; return pillAt(px, l.width, l.tabs.length, l.cell, l.on, from); };
    const land = (j: number) => { Animated.spring(p, { toValue: j, speed: 18, bounciness: 6, useNativeDriver: true }).start(); raise(0); };
    const drag = (px: number) => { const s = spot(px); at = Math.min(live.current.tabs.length - 1, Math.max(0, s + off * Math.max(0, 1 - Math.abs(s - from)))); };
    return PanResponder.create({
      // Dodir ostaje dugmetu dok prst ne krene u stranu.
      onMoveShouldSetPanResponderCapture: (_, g) => g.numberActiveTouches === 1 && Math.abs(g.dx) > 5 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderGrant: (_, g) => {
        const l = live.current; over = from = l.i; const s = spot(g.x0); p.stopAnimation(); raise(1); tick();
        off = Math.abs(s - l.i) < 0.9 ? l.i - s : 0; at = s + off; // uhvaćeno polje ne skače pod prst, a razlika nestane do prve sledeće kartice
      },
      onPanResponderMove: (_, g) => {
        drag(g.moveX); p.setValue(at);
        const j = Math.round(at); if (j !== over) { over = j; tick(); }
      },
      onPanResponderTerminationRequest: () => false,
      onPanResponderRelease: (e, g) => { // na sporom telefonu poslednji pomeraj kasni za prstom, pa se gleda gde je prst stvarno pušten
        const x = e.nativeEvent.pageX; if (Number.isFinite(x) && x > 0) drag(x);
        const l = live.current, j = landAt(at, g.vx, l.tabs.length); land(j); if (j !== l.i) l.go(l.tabs[j].id); },
      onPanResponderTerminate: () => land(live.current.i),
    });
  }, [p, lift]);
  const to = (inputRange: number[], outputRange: number[]) => p.interpolate({ inputRange, outputRange, extrapolate: 'clamp' });
  return (
    <View style={[x.nav, { bottom }]} accessibilityRole="tablist" {...pan.panHandlers}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
        <View style={x.in}>
          <Animated.View style={[x.pill, { width: on, transform: [{ translateX: to([0, tabs.length], [0, tabs.length * step]) }, { scale: lift.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] }) }] }]} />
          {tabs.map((t, j) => {
            const text = Math.min(labelWidth(t.label), on - 29 - 2 * pad), left = label ? (on - 29 - text) / 2 : (cell - 22) / 2, near = to([j - 0.6, j, j + 0.6], [0, 1, 0]);
            return (
              <Animated.View key={t.id} style={[x.cell, { transform: [{ translateX: to([j - 1, j], [j * step + more, j * step]) }] }]}>
                <Animated.View style={{ transform: [{ translateX: to([j - 1, j, j + 1], [(cell - 22) / 2, left, (cell - 22) / 2]) }, { scale: down === j ? 0.84 : 1 }] }}>
                  <Icon name={t.icon} color={C.text} /><Animated.View style={[StyleSheet.absoluteFill, { opacity: near }]}><Icon name={t.icon} color={C.ink} /></Animated.View></Animated.View>
                {label && <Animated.View style={[x.label, { left: left + 29, width: text + 4, opacity: near }]}><Text style={x.text} numberOfLines={1} maxFontSizeMultiplier={1} adjustsFontSizeToFit minimumFontScale={0.8}>{t.label}</Text></Animated.View>}
              </Animated.View>);
          })}
        </View>
      </View>
      {tabs.map((t, j) => <Pressable key={t.id} onPressIn={() => setDown(j)} onPressOut={() => setDown(-1)} onPress={() => { tick(); go(t.id); }} hitSlop={{ top: 8, bottom: 10 }} style={{ width: j === i ? on : cell, height: 52 }} accessibilityRole="tab" accessibilityState={{ selected: j === i }} accessibilityLabel={t.label} />)}
    </View>);
}
const x = sheet(() => ({
  nav: { position: 'absolute', alignSelf: 'center', flexDirection: 'row', gap: NAV.gap, padding: NAV.pad, borderRadius: 34, borderWidth: NAV.border, borderColor: C.line, backgroundColor: C.nav, boxShadow: C.dark ? '0px 10px 30px rgba(0,0,0,0.45)' : '0px 10px 28px rgba(20,24,32,0.14)' },
  in: { position: 'absolute', left: NAV.pad, top: NAV.pad, height: 52 }, pill: { position: 'absolute', height: 52, borderRadius: 26, backgroundColor: C.lime },
  cell: { position: 'absolute', height: 52, justifyContent: 'center' }, label: { position: 'absolute', height: 52, justifyContent: 'center' }, text: { color: C.ink, fontFamily: F.strong, fontSize: 15 },
}));
