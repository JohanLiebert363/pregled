import { Children, type ComponentRef, type ReactNode, useEffect, useRef } from 'react';
import { Keyboard, KeyboardAvoidingView, ScrollView, Text, type TextInputProps, View } from 'react-native';
import { TextInput } from './TextInput';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Modal } from './Modal';
import { Rise } from './motion';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { Lime } from './ui';
import { Toasts } from './toast';
import { tr } from './i18n';

/** Nazad prvo spusti tastaturu, pa tek onda zatvara prozor. Bez toga bi nestalo ono što se upravo upisuje. */
export const backTo = (close: () => void) => () => { if (Keyboard.isVisible?.()) Keyboard.dismiss(); else close(); };

type Way = { label: string; go: () => void };
export type Steps = { at: number; of: number; back?: () => void; /** Gore desno: preskoči ili zatvori. */ out?: Way; /** Glavno dugme, uvek vidljivo pri dnu, iznad tastature. */ next?: Way; busy?: boolean };
/** Prozor preko celog ekrana, sa naslovom i dugmetom Gotovo. Uz `steps` pokazuje dokle se stiglo, a Nazad i glavno dugme stalno stoje pri dnu. */
export function Page({ open, close, title, steps, form, foot, children }: { /** Stoji pri dnu dok se spisak pomera. */ foot?: ReactNode; /** Obrazac sa dugmetom Sačuvaj. Gore onda piše Odustani, jer izlazak ne čuva upisano. Dokument može da se snimi i pre izlaska, pa piše Zatvori. */ form?: boolean | 'dokument'; open: boolean; close: () => void; title: string; steps?: Steps; children: ReactNode }) {
  const body = useRef<ComponentRef<typeof ScrollView>>(null), at = steps?.at;
  useEffect(() => { body.current?.scrollTo({ y: 0, animated: false }); }, [at, title]);
  return (
    <Modal visible={open} animationType="slide" onRequestClose={backTo(steps?.back ?? close)}>
      <SafeAreaView style={f.page}><KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        {steps ? <><View style={f.top}><Text style={f.note0}>{tr`Korak ${steps.at} od ${steps.of}`}</Text>
          {steps.out && <Pressable onPress={steps.out.go} style={f.btn} hitSlop={10} accessibilityRole="button"><Text style={f.btnText}>{steps.out.label}</Text></Pressable>}</View>
          <View style={f.steps} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{Array.from({ length: steps.of }, (_, i) => <View key={i} style={[f.step, i < steps.at && { backgroundColor: C.accent }]} />)}</View></>
        : <View style={f.top}><Text style={[f.title, /\S{14,}/.test(title) && { fontSize: 24 }]} accessibilityRole="header">{title}</Text>
          <Pressable onPress={close} style={f.btn} hitSlop={10} accessibilityRole="button"><Text style={f.btnText}>{form === 'dokument' ? tr('Zatvori') : form ? tr('Odustani') : tr('Gotovo')}</Text></Pressable></View>}
        <ScrollView ref={body} style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingTop: 8, paddingBottom: steps ? 20 : 60 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">{steps && <Rise again={at}><Text style={f.big} accessibilityRole="header">{title}</Text></Rise>}{Children.toArray(children).map((c, i) => <Rise key={(c as { key?: string }).key ?? i} again={at}>{c}</Rise>)}</ScrollView>
        {steps && (steps.back || steps.next) && <View style={f.foot}>
          {steps.back && <Pressable onPress={steps.back} style={[f.btn, f.wide]} accessibilityRole="button"><Text style={f.btnText}>{tr('Nazad')}</Text></Pressable>}
          {steps.next && <View style={{ flex: 1 }}><Lime wide label={steps.busy ? tr('Sačekaj') : steps.next.label} onPress={steps.next.go} /></View>}</View>}
        {!!foot && <View style={f.foot}>{foot}</View>}
        {open && <Toasts bottom={foot ? 180 : steps && (steps.back || steps.next) ? 96 : 20} />}
      </KeyboardAvoidingView></SafeAreaView></Modal>);
}
/** Polje sa natpisom. */
export function Field({ label, tall, inset, ...rest }: TextInputProps & { label: string; tall?: boolean; /** Na kartici. */ inset?: boolean }) {
  return <><Text style={f.label}>{label}</Text><TextInput style={[f.input, tall && f.tall, inset && { backgroundColor: C.high }]} multiline={tall} placeholderTextColor={C.soft} accessibilityLabel={label} {...rest} /></>;
}
/** Obično dugme. `red` je za brisanje, a `inset` za dugme na kartici, koje bi inače imalo istu boju kao ona. */
export const Btn = ({ label, onPress, red, wide, inset, tip }: { /** Šta čitač ekrana kaže kad ima više istih dugmadi. */ tip?: string; label: string; onPress: () => void; red?: boolean; wide?: boolean; inset?: boolean }) => <Pressable style={[f.btn, wide && f.wide, inset && { backgroundColor: C.ground }]} accessibilityRole="button" accessibilityLabel={tip} onPress={onPress}><Text style={[f.btnText, red && { color: C.red }]}>{label}</Text></Pressable>;

export const f = sheet(() => ({
  page: { flex: 1, backgroundColor: C.ground },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 12 },
  title: { flexShrink: 1, fontFamily: F.head, fontSize: 30, color: C.text }, h: { fontFamily: F.head, fontSize: 20, color: C.text, marginTop: 32 },
  label: { fontFamily: F.strong, fontSize: 15, color: C.text, marginBottom: 8, marginTop: 20 },
  note0: { fontFamily: F.strong, fontSize: 15, color: C.soft, minHeight: 48, lineHeight: 48 }, foot: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 14, borderTopWidth: 1, borderColor: C.line }, steps: { flexDirection: 'row', gap: 6, paddingHorizontal: 20, paddingBottom: 12 }, step: { flex: 1, height: 5, borderRadius: 3, backgroundColor: C.raised },
  big: { fontFamily: F.head, fontSize: 34, lineHeight: 40, color: C.text, marginTop: 12, marginBottom: 10 }, wide: { alignSelf: 'stretch', alignItems: 'center', height: 56, borderRadius: 28, paddingHorizontal: 22 }, stack: { gap: 10, marginTop: 24 },
  input: { backgroundColor: C.raised, color: C.text, fontFamily: F.body, fontSize: 17, borderRadius: 24, paddingHorizontal: 18, height: 52 },
  tall: { height: 128, paddingTop: 14, paddingBottom: 14, textAlignVertical: 'top' },
  btn: { backgroundColor: C.raised, borderRadius: 24, height: 48, paddingHorizontal: 16, justifyContent: 'center', alignSelf: 'flex-start' }, btnText: { color: C.accent, fontFamily: F.strong, fontSize: 16 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginTop: 14 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, minHeight: 56 },
  text: { flexShrink: 1, fontFamily: F.body, fontSize: 17, lineHeight: 24, color: C.text }, note: { fontFamily: F.body, fontSize: 15, color: C.soft, marginTop: 10, lineHeight: 21 },
  bad: { fontFamily: F.strong, fontSize: 15, color: C.red, marginTop: 14, lineHeight: 21 }, link: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start', marginTop: 6 },
}));
