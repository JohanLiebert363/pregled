// Delovi koje dele svi prikazi u kartici Posao. Boje, slova i dugmad su iste kao u ostatku aplikacije.
import type { ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Pressable } from './press';
import { TextInput } from './TextInput';
import { C, F, sheet } from './theme';
import { Card, Chip, Heading } from './ui';

/** Naslov i kartica ispod njega. */
export const Block = ({ title, sub, link, onLink, again, children }: { title: string; sub?: string; link?: string; onLink?: () => void; again?: unknown; children?: ReactNode }) => (
  <View><Heading title={title} link={link} onLink={onLink} />{!!sub && <Text style={[w.sub, { marginTop: 2 }]}>{sub}</Text>}{!!children && <Card again={again}>{children}</Card>}</View>);
/** Dugme na kartici. Uz `filled` ima podlogu, inače je samo tekst. */
export const Ghost = ({ label, onPress, filled }: { label: string; onPress: () => void; filled?: boolean }) => <Pressable style={[w.ghost, filled && w.filled]} accessibilityRole="button" onPress={onPress}><Text style={w.ghostText}>{label}</Text></Pressable>;
/** Red dugmadi za izbor, klizi u stranu kad ne stane. `quiet` je za izbor unutar prikaza. */
export function Seg<K extends string>({ items, on, pick, label, quiet }: { items: readonly { k: K; label: string; n?: number }[]; on: K; pick: (k: K) => void; label: string; quiet?: boolean }) {
  const name = (i: { label: string; n?: number }) => (i.n ? `${i.label} ${i.n}` : i.label);
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} style={w.bleed} contentContainerStyle={w.chips} accessibilityRole="tablist" accessibilityLabel={label} keyboardShouldPersistTaps="handled">
    {items.map(i => (quiet ? <Pressable key={i.k} onPress={() => pick(i.k)} style={[w.pick, on === i.k && { backgroundColor: C.high }]} accessibilityRole="tab" accessibilityState={{ selected: on === i.k }}><Text style={[w.pickText, on === i.k && { color: C.text }]}>{name(i)}</Text></Pressable>
      : <Chip key={i.k} label={name(i)} on={on === i.k} onPress={() => pick(i.k)} />))}</ScrollView>;
}
/** Pločica sa jednim brojem. */
export const Tile = ({ label, value, note, onPress, children }: { label: string; value: string; note?: string; onPress?: () => void; children?: ReactNode }) => {
  const body = <><Text style={w.sub} numberOfLines={1}>{label}</Text><Text style={w.num} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>{value}</Text>{!!note && <Text style={w.sub} numberOfLines={2}>{note}</Text>}{children}</>;
  return onPress ? <Pressable style={w.tile} accessibilityRole="button" onPress={onPress}>{body}</Pressable> : <View style={w.tile}>{body}</View>;
};
/** Polje na kartici ili na strani. */
export const Input = ({ value, onChangeText, label, placeholder, tall }: { value: string; onChangeText: (t: string) => void; label: string; placeholder?: string; tall?: boolean }) => {
  const lines = tall ? value.split('\n').reduce((n, l) => n + Math.max(1, Math.ceil(l.length / 36)), 0) : 1; // visina po dužini teksta, bez merenja
  return <TextInput style={[w.input, tall && [w.tall, { height: Math.min(260, Math.max(92, lines * 22 + 26)) }]]} multiline={tall} value={value} onChangeText={onChangeText} accessibilityLabel={label} placeholder={placeholder} placeholderTextColor={C.soft} maxLength={tall ? 1500 : 120} />;
};

export const w = sheet(() => ({
  big: { flex: 1, color: C.text, fontFamily: F.head, fontSize: 32 }, sub: { color: C.soft, fontFamily: F.body, fontSize: 14, lineHeight: 19 }, num: { color: C.text, fontFamily: F.head, fontSize: 25, marginVertical: 2 },
  text: { color: C.text, fontFamily: F.body, fontSize: 17, lineHeight: 23 }, strong: { color: C.text, fontFamily: F.strong, fontSize: 17, lineHeight: 23 }, bad: { color: C.red, fontFamily: F.strong, fontSize: 14, lineHeight: 19 }, hot: { color: C.accent, fontFamily: F.strong, fontSize: 14, lineHeight: 19 },
  ghost: { minHeight: 46, borderRadius: 23, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' }, filled: { backgroundColor: C.ground, paddingHorizontal: 18 }, ghostText: { color: C.accent, fontFamily: F.strong, fontSize: 15 },
  bleed: { marginHorizontal: -18, marginTop: 12, flexGrow: 0 }, chips: { gap: 8, paddingHorizontal: 18 }, pick: { height: 44, borderRadius: 22, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' }, pickText: { color: C.soft, fontFamily: F.strong, fontSize: 15 },
  tile: { flexGrow: 1, flexBasis: '45%', minHeight: 92, backgroundColor: C.raised, borderRadius: 26, paddingHorizontal: 18, paddingVertical: 14 }, tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 12 },
  input: { color: C.text, fontFamily: F.body, fontSize: 17, height: 52, borderRadius: 24, paddingHorizontal: 18, backgroundColor: C.raised }, tall: { lineHeight: 22, paddingTop: 13, paddingBottom: 13, textAlignVertical: 'top', marginTop: 10, backgroundColor: C.ground },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingVertical: 8 }, acts: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 12 },
  bar: { height: 5, borderRadius: 3, backgroundColor: C.high, marginTop: 10, overflow: 'hidden' }, barOn: { height: 5, borderRadius: 3, backgroundColor: C.accent },
}));
