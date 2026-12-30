// Izgled kartice Posao: dimljena pozadina, staklene kartice sa svetlom gornjom ivicom, belo glavno dugme i bledoplava za ono što radi.
import { LinearGradient } from 'expo-linear-gradient';
import { type ReactNode, useState } from 'react';
import { ScrollView, type StyleProp, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { tr } from './i18n';
import { Icon } from './icons';
import { Rise, Rows } from './motion';
import { Pressable } from './press';
import { TextInput } from './TextInput';
import { C, F, sheet } from './theme';

const DARK = { sky: ['#5B5350', '#37322F', '#1D1B1A', '#141313'] as const, glass: 'rgba(24,22,22,0.62)', inner: 'rgba(255,255,255,0.07)', on: 'rgba(255,255,255,0.17)', edge: 'inset 0px 1px 0px rgba(255,255,255,0.34)', line: 'rgba(255,255,255,0.09)', text: '#F7F4F2', soft: '#B9B1AC', blue: '#A9C6F7', onBlue: '#14233B', main: '#F7F4F2', ink: '#1B1918', bad: '#FFB4A2' };
const LIGHT: { [K in keyof typeof DARK]: K extends 'sky' ? readonly [string, string, string, string] : string } = { sky: ['#CFC6C0', '#DDD6D1', '#E9E5E2', '#EEEBE9'], glass: 'rgba(255,255,255,0.72)', inner: 'rgba(40,30,25,0.06)', on: 'rgba(40,30,25,0.14)', edge: 'inset 0px 1px 0px rgba(255,255,255,0.95)', line: 'rgba(40,30,25,0.11)', text: '#1B1918', soft: '#5E5651', blue: '#2F62B5', onBlue: '#FFFFFF', main: '#1B1918', ink: '#F7F4F2', bad: '#A93420' };
export const tone = () => (C.dark ? DARK : LIGHT);

export const Smoke = () => { const t = tone(); return <LinearGradient pointerEvents="none" colors={t.sky} locations={[0, 0.3, 0.7, 1]} start={{ x: 0.15, y: 0 }} end={{ x: 0.6, y: 1 }} style={StyleSheet.absoluteFill} />; };
export const Glass = ({ children, style, again }: { children: ReactNode; style?: StyleProp<ViewStyle>; again?: unknown }) => <Rise style={[w.glass, style]} again={again}><Rows>{children}</Rows></Rise>;
export const Title = ({ children, sub, link, onLink }: { children: string; sub?: string; link?: string; onLink?: () => void }) => (
  <View style={w.head}><View style={{ flex: 1 }}><Text style={w.h} accessibilityRole="header">{children}</Text>{!!sub && <Text style={w.sub}>{sub}</Text>}</View>{link && <Ghost label={link} onPress={onLink!} />}</View>);
/** Glavno dugme je belo, ostala su samo tekst. */
export const White = ({ label, onPress, icon, wide }: { label: string; onPress: () => void; icon?: 'plus' | 'iskra'; wide?: boolean }) => <Pressable style={[w.white, wide && { height: 56, borderRadius: 28 }]} accessibilityRole="button" onPress={onPress}>{icon && <Icon name={icon} size={17} color={tone().ink} />}<Text style={w.whiteText}>{label}</Text></Pressable>;
export const Ghost = ({ label, onPress, filled, red }: { label: string; onPress: () => void; filled?: boolean; red?: boolean }) => <Pressable style={[w.ghost, filled && w.filled]} accessibilityRole="button" onPress={onPress}><Text style={[w.ghostText, red && { color: tone().bad }]}>{label}</Text></Pressable>;
/** Izbor u prozorima: izabrano je belo, kao glavno dugme. */
export const Chip = ({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) => <Pressable style={[w.chip, on && { backgroundColor: tone().main }]} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={onPress}><Text style={[w.ghostText, on && { color: tone().ink }]}>{label}</Text></Pressable>;
/** Izbor u jednoj traci, klizi u stranu kad ne stane. */
export function Seg<K extends string>({ items, on, pick, label }: { items: readonly { k: K; label: string; n?: number }[]; on: K; pick: (k: K) => void; label: string }) {
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} style={w.segOut} contentContainerStyle={w.seg} accessibilityRole="tablist" accessibilityLabel={label} keyboardShouldPersistTaps="handled">
    {items.map(i => <Pressable key={i.k} onPress={() => pick(i.k)} style={[w.segItem, on === i.k && { backgroundColor: tone().on }]} accessibilityRole="tab" accessibilityState={{ selected: on === i.k }}><Text style={[w.segText, on === i.k && { color: tone().text }]}>{i.label}</Text>{!!i.n && <View style={w.badge}><Text style={w.badgeText}>{i.n}</Text></View>}</Pressable>)}</ScrollView>;
}
/** Pločica sa jednim brojem. */
export const Tile = ({ label, value, note, onPress, children }: { label: string; value: string; note?: string; onPress?: () => void; children?: ReactNode }) => {
  const body = <><Text style={w.sub} numberOfLines={1}>{label}</Text><Text style={w.num} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>{value}</Text>{!!note && <Text style={w.sub} numberOfLines={2}>{note}</Text>}{children}</>;
  return onPress ? <Pressable style={[w.glass, w.tile]} accessibilityRole="button" onPress={onPress}>{body}</Pressable> : <View style={[w.glass, w.tile]}>{body}</View>;
};
/** Prekidač, bledoplav kad je uključen. */
export const Switch = ({ on, label, onChange }: { on: boolean; label: string; onChange: (v: boolean) => void }) => (
  <Pressable style={w.hit} accessibilityRole="switch" accessibilityState={{ checked: on }} accessibilityLabel={label} onPress={() => onChange(!on)}><View style={[w.track, on && { backgroundColor: tone().blue }]}><View style={[w.knob, on && { alignSelf: 'flex-end', backgroundColor: C.dark ? '#FFFFFF' : tone().ink }]} /></View></Pressable>);
export const Input = ({ value, onChangeText, label, placeholder, tall }: { value: string; onChangeText: (t: string) => void; label: string; placeholder?: string; tall?: boolean }) => {
  const lines = tall ? value.split('\n').reduce((n, l) => n + Math.max(1, Math.ceil(l.length / 36)), 0) : 1; // visina po dužini teksta, bez merenja
  return <TextInput style={[w.input, tall && [w.tall, { height: Math.min(260, Math.max(92, lines * 22 + 26)) }]]} multiline={tall} value={value} onChangeText={onChangeText} accessibilityLabel={label} placeholder={placeholder} placeholderTextColor={tone().soft} maxLength={tall ? 1500 : 120} />;
};

/** Red za pitanje upravniku. */
export function AskBar({ onAdd, label, hint }: { onAdd: (text: string) => boolean; label: string; hint: string }) {
  const [draft, setDraft] = useState(''), add = () => { if (onAdd(draft)) setDraft(''); };
  return <View style={w.ask}><TextInput style={[w.input, { flex: 1, height: 56, backgroundColor: 'transparent' }]} value={draft} onChangeText={setDraft} onSubmitEditing={add} returnKeyType="send" submitBehavior="submit" placeholder={hint} placeholderTextColor={tone().soft} accessibilityLabel={label} />
    <Pressable onPress={add} style={w.askBtn} accessibilityRole="button" accessibilityLabel={tr('Pošalji')}><Icon name="strelica" color={tone().ink} /></Pressable></View>;
}

export const w = sheet(() => { const t = tone(); return {
  glass: { backgroundColor: t.glass, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 14, marginTop: 10, boxShadow: `${t.edge}, 0px 10px 24px rgba(0,0,0,${C.dark ? 0.28 : 0.07})` },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 34 }, h: { color: t.text, fontFamily: F.strong, fontSize: 16 }, sub: { color: t.soft, fontFamily: F.body, fontSize: 14, lineHeight: 19 },
  big: { color: t.text, fontFamily: F.body, fontSize: 30, letterSpacing: -0.6 }, num: { color: t.text, fontFamily: F.body, fontSize: 29, letterSpacing: -0.8, marginVertical: 2 }, text: { color: t.text, fontFamily: F.body, fontSize: 16, lineHeight: 22 }, strong: { color: t.text, fontFamily: F.strong, fontSize: 16, lineHeight: 22 }, bad: { color: t.bad, fontFamily: F.strong, fontSize: 14 }, blue: { color: t.blue, fontFamily: F.strong, fontSize: 14 },
  white: { flexDirection: 'row', gap: 7, minHeight: 44, borderRadius: 22, paddingHorizontal: 20, backgroundColor: t.main, alignItems: 'center', justifyContent: 'center' }, whiteText: { color: t.ink, fontFamily: F.strong, fontSize: 15 },
  chip: { minHeight: 44, borderRadius: 22, paddingHorizontal: 18, backgroundColor: t.on, alignItems: 'center', justifyContent: 'center' },
  ghost: { minHeight: 44, borderRadius: 22, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' }, filled: { backgroundColor: t.on, paddingHorizontal: 18 }, ghostText: { color: t.text, fontFamily: F.strong, fontSize: 15 },
  segOut: { flexGrow: 0, marginTop: 10, borderRadius: 16, backgroundColor: t.glass, boxShadow: t.edge }, seg: { padding: 4, gap: 2 }, segItem: { flexDirection: 'row', gap: 6, height: 44, borderRadius: 12, paddingHorizontal: 14, alignItems: 'center' }, segText: { color: t.soft, fontFamily: F.strong, fontSize: 15 },
  badge: { minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, backgroundColor: t.blue, alignItems: 'center', justifyContent: 'center' }, badgeText: { color: t.onBlue, fontFamily: F.strong, fontSize: 12 },
  tile: { flexGrow: 1, flexBasis: '45%', marginTop: 0, minHeight: 88 }, tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  hit: { width: 54, height: 48, alignItems: 'flex-end', justifyContent: 'center' }, track: { width: 46, height: 28, borderRadius: 14, padding: 3, backgroundColor: t.on, justifyContent: 'center' }, knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: t.soft },
  input: { color: t.text, fontFamily: F.body, fontSize: 16, height: 48, borderRadius: 14, paddingHorizontal: 14, backgroundColor: t.inner }, tall: { lineHeight: 22, paddingTop: 12, paddingBottom: 12, textAlignVertical: 'top', marginTop: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58, paddingVertical: 9, borderTopWidth: 1, borderColor: t.line }, acts: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 10 },
  ask: { flexDirection: 'row', alignItems: 'center', borderRadius: 28, paddingLeft: 6, paddingRight: 6, backgroundColor: t.on }, askBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: t.main, alignItems: 'center', justifyContent: 'center' },
  bar: { height: 3, borderRadius: 2, backgroundColor: t.on, marginTop: 10, overflow: 'hidden' }, barOn: { height: 3, borderRadius: 2, backgroundColor: t.main },
}; });
