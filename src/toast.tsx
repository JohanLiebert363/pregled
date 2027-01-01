// Kratka poruka pri dnu ekrana. Bez dugmeta je na Androidu sistemska, a na iPhone-u i uz dugme „Vrati" se crta ovde.
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Platform, Text, ToastAndroid, View } from 'react-native';
import { tr } from './i18n';
import { Pressable } from './press';
import { C, F, sheet } from './theme';

type Note = { text: string; undo?: () => void };
let show: ((n: Note) => void) | null = null;
export function toast(message: string) { if (!message) return; if (Platform.OS === 'android') ToastAndroid.show(message, ToastAndroid.LONG); else show?.({ text: message }); }
/** Posle brisanja. „Vrati" ostaje šest sekundi. */
export const toastUndo = (text: string, undo: () => void) => show?.({ text, undo });
export function Toasts({ bottom }: { bottom: number }) {
  const [m, setM] = useState<Note | null>(null), v = useRef(new Animated.Value(0)).current;
  useEffect(() => { show = n => { setM(n); AccessibilityInfo.announceForAccessibility(n.text); }; return () => { show = null; }; }, []);
  useEffect(() => {
    if (!m) return;
    v.setValue(0); Animated.spring(v, { toValue: 1, speed: 20, bounciness: 6, useNativeDriver: true }).start();
    const t = setTimeout(() => setM(null), m.undo ? 6000 : 3500); return () => clearTimeout(t);
  }, [m, v]);
  return m && <Animated.View pointerEvents="box-none" style={[x.wrap, { bottom, opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }]}>
    <View style={x.box} pointerEvents={m.undo ? 'auto' : 'none'}><Text style={x.text} numberOfLines={m.undo ? 4 : undefined}>{m.text}</Text>
      {m.undo && <Pressable onPress={() => { m.undo?.(); setM(null); }} style={x.undo} accessibilityRole="button"><Text style={x.undoText}>{tr('Vrati')}</Text></Pressable>}</View></Animated.View>;
}
const x = sheet(() => ({
  wrap: { position: 'absolute', left: 18, right: 18, alignItems: 'center' },
  box: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, maxWidth: 480, borderRadius: 24, backgroundColor: C.text, paddingLeft: 18, paddingRight: 6 },
  text: { flexShrink: 1, color: C.ground, fontFamily: F.strong, fontSize: 15, lineHeight: 21, paddingVertical: 12, paddingRight: 12 },
  undo: { height: 38, borderRadius: 19, paddingHorizontal: 16, justifyContent: 'center', backgroundColor: C.lime }, undoText: { color: C.ink, fontFamily: F.strong, fontSize: 15 },
}));
