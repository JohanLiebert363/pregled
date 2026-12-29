// Kratka poruka pri dnu ekrana. Android ima svoju, a na iPhone-u se crta ovde.
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, Text, ToastAndroid, View } from 'react-native';
import { C, F, sheet } from './theme';

let show: ((m: string) => void) | null = null;
export function toast(message: string) { if (!message) return; if (Platform.OS === 'android') ToastAndroid.show(message, ToastAndroid.LONG); else show?.(message); }
export function Toasts({ bottom }: { bottom: number }) {
  const [m, setM] = useState<{ text: string } | null>(null);
  useEffect(() => { show = text => { setM({ text }); AccessibilityInfo.announceForAccessibility(text); }; return () => { show = null; }; }, []);
  useEffect(() => { if (!m) return; const t = setTimeout(() => setM(null), 3500); return () => clearTimeout(t); }, [m]);
  return m && <View pointerEvents="none" style={[x.wrap, { bottom }]}><Text style={x.text}>{m.text}</Text></View>;
}
const x = sheet(() => ({
  wrap: { position: 'absolute', left: 24, right: 24, alignItems: 'center' },
  text: { backgroundColor: C.text, color: C.ground, fontFamily: F.strong, fontSize: 15, lineHeight: 21, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 22, overflow: 'hidden', textAlign: 'center' },
}));
