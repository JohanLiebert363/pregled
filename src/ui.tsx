import { firstLine } from './detalji';
import { rokText, toRok } from './rok';
import { LinearGradient } from 'expo-linear-gradient';
import { type ComponentRef, ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Image, type ImageSourcePropType, Platform, StyleSheet, Switch, Text, type TextInput as Base, View } from 'react-native';
import { Burst, Gain, moves, Rise, Rows } from './motion';
import { TextInput } from './TextInput';
import { Pressable } from './press';
import type { Row } from './brief';
import { Icon } from './icons';
import { pointsOf } from './poeni';
import { repeating } from './repeat';
import { stepOn, stepsDone } from './koraci';
import { C, F, sheet } from './theme';
import { plural, tr } from './i18n';
import { toast } from './toast';

/** Tamni preliv preko fotografije, da beli tekst ostane čitljiv i na snegu. */
export const Scrim = ({ top = 0.25, bottom = 0.86 }: { top?: number; bottom?: number }) =>
  <LinearGradient colors={[`rgba(8,9,10,${top})`, 'rgba(8,9,10,0.18)', `rgba(8,9,10,${bottom})`]} locations={[0, 0.35, 1]} style={StyleSheet.absoluteFill} />;

/** Fotografija preko celog roditelja. Omotač je tu jer Android širinu 100% računa bez unutrašnjih margina roditelja, pa bi slika ostala uža. */
export const Photo = ({ source }: { source: ImageSourcePropType }) =>
  <View style={StyleSheet.absoluteFill}><Image source={source} style={{ width: '100%', height: '100%' }} resizeMode="cover" /></View>;

/** Izroni pri otvaranju, a redovi u njoj se otvaraju i skupljaju. `again` ponavlja pokret. */
export const Card = ({ children, again }: { children: ReactNode; again?: unknown }) => <Rise style={s.card} again={again}><Rows>{children}</Rows></Rise>;
export const Heading = ({ title, link, onLink }: { title: string; link?: string; onLink?: () => void }) => (
  <Rise style={s.heading} y={14}><Text style={s.h} accessibilityRole="header">{title}</Text>
    {link && <Pressable onPress={onLink} hitSlop={14} accessibilityRole="button"><Text style={s.link}>{link}</Text></Pressable>}</Rise>);
export const Chip = ({ label, on, onPress, icon, raised }: { label: string; on: boolean; onPress: () => void; icon?: ReactNode; /** Na podignutoj površini. */ raised?: boolean }) => (
  <Pressable onPress={onPress} style={[s.chip, raised && { backgroundColor: C.high }]} accessibilityRole="tab" accessibilityState={{ selected: on }}>
    <Pill on={on} />{icon && <View>{icon}</View>}<Text style={[s.chipText, on && { color: C.ink }]}>{label}</Text></Pressable>);
/** Boja izabranog dugmeta naraste iz sredine. */
function Pill({ on }: { on: boolean }) {
  const [v] = useState(() => new Animated.Value(on ? 1 : 0));
  useEffect(() => { if (!moves()) return v.setValue(on ? 1 : 0); Animated.spring(v, { toValue: on ? 1 : 0, speed: 20, bounciness: on ? 9 : 0, useNativeDriver: true }).start(); }, [on, v]);
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: 22, backgroundColor: C.lime, opacity: v.interpolate({ inputRange: [0, 0.6], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [{ scaleX: v.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }) }, { scaleY: v.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }] }]} />;
}
export const Lime = ({ label, onPress, wide, tip }: { /** Šta čitač ekrana kaže kad je natpis samo broj. */ tip?: string; label: string; onPress: () => void; wide?: boolean }) => (
  <Pressable onPress={onPress} style={[s.lime, wide && { height: 56, borderRadius: 28 }]} accessibilityRole="button" accessibilityLabel={tip}><Text style={[s.limeText, wide && { fontSize: 17 }]}>{label}</Text></Pressable>);

/** Prekidač. iPhone crta svoje belo dugme, a ostali boju iz teme. */
export const Toggle = ({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) => (
  <Switch accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{ true: C.lime, false: C.line }}
    {...(Platform.OS === 'ios' ? { ios_backgroundColor: C.line } : { thumbColor: value ? C.text : C.soft })} {...(Platform.OS === 'web' ? { activeThumbColor: C.text } : {})} />);

export function AddBar({ onAdd, mic, photo, label = tr('Nova obaveza'), hint = tr('Dodaj: sutra u 18h trening'), tip, type }: { /** Svaka nova vrednost otvara tastaturu. */ type?: number; /** Kad se upisano ne razume. */ tip?: string | ((draft: string) => string); onAdd: (text: string) => boolean; mic?: () => void; /** Lista ili račun sa slike. */ photo?: () => void; label?: string; hint?: string }) {
  const [draft, setDraft] = useState(''), box = useRef<ComponentRef<typeof Base>>(null);
  useEffect(() => { if (!type) return; const t = setTimeout(() => box.current?.focus(), 450); return () => clearTimeout(t); }, [type]); // ekran prvo treba da stigne
  const add = () => { if (onAdd(draft)) setDraft(''); else toast(draft.trim() && tip ? (typeof tip === 'string' ? tip : tip(draft)) : tr`Napiši šta da dodam. ${hint}`); };
  return (
    <View style={s.add}>
      <TextInput ref={box} style={s.input} value={draft} onChangeText={setDraft} onSubmitEditing={add} returnKeyType="done" submitBehavior="submit" placeholder={hint} placeholderTextColor={C.soft} accessibilityLabel={label} />
      {photo && <Pressable onPress={photo} style={s.micBtn} accessibilityRole="button" accessibilityLabel={tr('Sa slike ili teksta')}><Icon name="slika" /></Pressable>}
      {mic && <Pressable onPress={mic} style={s.micBtn} accessibilityRole="button" accessibilityLabel={tr('Glasovna komanda')}><Icon name="asistent" /></Pressable>}
      <Pressable onPress={add} style={s.addBtn} accessibilityRole="button" accessibilityLabel={tr('Dodaj')}><Icon name="plus" color={C.ink} /></Pressable>
    </View>);
}

/** Kvačica koja iskoči kad se nešto završi. */
export function Check({ on }: { on: boolean }) {
  const v = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => { Animated.spring(v, { toValue: on ? 1 : 0, speed: 22, bounciness: 14, useNativeDriver: true }).start(); }, [on, v]);
  return <View style={s.check}><Burst on={on} /><Animated.View style={[s.checkOn, { opacity: v.interpolate({ inputRange: [0, 0.3], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [{ scale: v }] }]}><Icon name="kvaka" size={18} color={C.ink} /></Animated.View></View>;
}

export type TaskActions = { /** Štiklira jedan korak. */ step: (r: Row, i: number) => void; toggle: (r: Row) => void; remove: (r: Row) => void; edit: (r: Row) => void };
export function Item({ r, past, lead, toggle, remove, edit, step }: { r: Row; past?: boolean; lead?: string } & TaskActions) {
  const t = r.task, dim = t?.done || (!t && past), [open, setOpen] = useState(false), steps = t && !t.done ? t.steps : undefined, ready = t ? stepsDone(t) : 0, due = t ? toRok(t, new Date()) : null;
  return (
    <View><View style={s.item}>
      <Text style={[s.time, dim && { color: C.soft }]}>{lead ?? r.time ?? (r.allDay ? tr('Ceo dan') : '')}</Text>
      <Pressable style={{ flex: 1, minHeight: 48, justifyContent: 'center' }} disabled={!t} onPress={() => edit(r)} accessibilityRole={t ? 'button' : undefined} accessibilityHint={t ? tr('Otvara izmenu') : undefined}>
        <Text style={[s.itemText, dim && { color: C.soft }, t?.done && { textDecorationLine: 'line-through' }]}>{r.title}</Text>
        {t && due !== null && <Text style={[s.sub, { color: due < 0 ? C.red : due <= 1 ? C.warn : C.soft }]}>{rokText(t.rok!, due)}</Text>}
        {!!t?.info && !t.done && <Text style={s.sub} numberOfLines={1}>{firstLine(t.info)}</Text>}
        {(r.sub || (lead && r.time) || t?.poeni) && <Text style={s.sub} numberOfLines={1}>{[lead && r.time, r.sub, t?.poeni && plural(t.poeni, 'poen', 'poena', 'poena')].filter(Boolean).join(', ')}</Text>}
      </Pressable>
      {steps && <Pressable onPress={() => setOpen(!open)} style={s.steps} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={tr`Koraci: ${ready} od ${steps.length}`}><Text style={[s.stepsText, ready === steps.length && { color: C.accent }]}>{`${ready}/${steps.length}`}</Text><View style={open && { transform: [{ rotate: '180deg' }] }}><Icon name="dole" size={14} color={C.soft} /></View></Pressable>}
      {t?.done && !repeating(t) && <Pressable onPress={() => remove(r)} style={s.hit} accessibilityRole="button" accessibilityLabel={tr`Obriši: ${r.title}`}><Text style={s.sub}>{tr('Obriši')}</Text></Pressable>}
      {t && <Pressable onPress={() => toggle(r)} style={s.hit} accessibilityRole="checkbox" accessibilityState={{ checked: t.done }} accessibilityLabel={r.title}>
        <Check on={t.done} /></Pressable>}
      {t && <Gain on={t.done} n={pointsOf(t)} />}
    </View>
      {open && t && steps?.map((q, i) => { const on = stepOn(t, q); return (
        <Pressable key={i} style={s.step} onPress={() => step(r, i)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={q.t}>
          <View style={[s.box, on && { backgroundColor: C.lime, borderColor: C.lime }]}>{on && <Icon name="kvaka" size={14} color={C.ink} />}</View><Text style={[s.stepText, on && { color: C.soft, textDecorationLine: 'line-through' }]}>{q.t}</Text></Pressable>); })}
    </View>);
}

/** Svetla gornja i tamna donja ivica, da dugme deluje ispupčeno dok nije pritisnuto. */
export const EDGE = 'inset 0px 1px 0px rgba(255,255,255,0.45), inset 0px -3px 0px rgba(0,0,0,0.16)';

export const s = sheet(() => ({
  card: { backgroundColor: C.raised, borderRadius: 26, paddingHorizontal: 18, paddingVertical: 14, marginTop: 12 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 22, gap: 12 },
  h: { color: C.text, fontFamily: F.head, fontSize: 20, flexShrink: 1 }, link: { color: C.accent, fontFamily: F.strong, fontSize: 15 },
  chip: { flexDirection: 'row', gap: 7, height: 44, borderRadius: 22, paddingHorizontal: 18, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' }, chipText: { color: C.text, fontFamily: F.strong, fontSize: 15 },
  lime: { height: 46, borderRadius: 23, paddingHorizontal: 20, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center', boxShadow: EDGE }, limeText: { color: C.ink, fontFamily: F.strong, fontSize: 15 },
  add: { flexDirection: 'row', alignItems: 'center', height: 54, borderRadius: 27, backgroundColor: C.raised, paddingRight: 5 },
  micBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, minWidth: 0, height: 54, color: C.text, paddingLeft: 20, paddingRight: 8, fontFamily: F.body, fontSize: 16 },
  addBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center' },
  item: { flexDirection: 'row', alignItems: 'center', minHeight: 54 },
  time: { width: 70, color: C.accent, fontFamily: F.head, fontSize: 16 }, itemText: { color: C.text, fontFamily: F.body, fontSize: 17, lineHeight: 23 },
  sub: { color: C.soft, fontFamily: F.body, fontSize: 14, marginTop: 1 }, hit: { minWidth: 44, height: 48, alignItems: 'center', justifyContent: 'center' },
  steps: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 36, borderRadius: 18, paddingHorizontal: 10, marginLeft: 8, backgroundColor: C.high }, stepsText: { color: C.text, fontFamily: F.strong, fontSize: 14 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44, marginLeft: 70 }, stepText: { flex: 1, color: C.text, fontFamily: F.body, fontSize: 16, lineHeight: 22 }, box: { width: 22, height: 22, borderRadius: 7, borderWidth: 2, borderColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  check: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: C.soft, alignItems: 'center', justifyContent: 'center' }, checkOn: { position: 'absolute', width: 28, height: 28, borderRadius: 14, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center' },
  title: { color: C.text, fontFamily: F.head, fontSize: 17, lineHeight: 23 }, text: { color: C.soft, fontFamily: F.body, fontSize: 15, lineHeight: 21, marginTop: 2 },
  note: { color: C.soft, fontFamily: F.body, fontSize: 16, lineHeight: 23, paddingVertical: 8 }, warn: { color: C.accent, fontFamily: F.strong, fontSize: 15, paddingVertical: 12 },
}));
