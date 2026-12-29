import type { ReactNode } from 'react';
import { Keyboard, KeyboardAvoidingView, ScrollView, Text, TextInput, type TextInputProps, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from './icons';
import { Modal } from './Modal';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { tr } from './i18n';

/** Nazad prvo spusti tastaturu, pa tek onda zatvara prozor. Bez toga bi nestalo ono što se upravo upisuje. */
export const backTo = (close: () => void) => () => { if (Keyboard.isVisible?.()) Keyboard.dismiss(); else close(); };

export type Steps = { at: number; of: number; back?: () => void; /** Bez dugmeta za zatvaranje, kad se iz koraka izlazi samo napred. */ stay?: boolean };
/** Prozor preko celog ekrana, sa naslovom i dugmetom Gotovo. Uz `steps` pokazuje dokle se stiglo i strelicu za korak nazad. */
export function Page({ open, close, title, steps, children }: { open: boolean; close: () => void; title: string; steps?: Steps; children: ReactNode }) {
  return (
    <Modal visible={open} animationType="slide" onRequestClose={backTo(steps?.back ?? close)}>
      <SafeAreaView style={f.page}><KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        {steps ? <><View style={[f.top, { minHeight: 72 }]}>
          {steps.back ? <Pressable onPress={steps.back} style={f.back} accessibilityRole="button" accessibilityLabel={tr('Nazad')}><View style={{ transform: [{ rotate: '180deg' }] }}><Icon name="strelica" /></View></Pressable> : <View />}
          {!steps.stay && <Pressable onPress={close} style={f.btn} accessibilityRole="button"><Text style={f.btnText}>{tr('Zatvori')}</Text></Pressable>}</View>
          <View style={f.steps} accessible accessibilityRole="progressbar" accessibilityLabel={tr`Korak ${steps.at} od ${steps.of}`}>{Array.from({ length: steps.of }, (_, i) => <View key={i} style={[f.step, i < steps.at && { backgroundColor: C.accent }]} />)}</View></>
        : <View style={f.top}><Text style={f.title} accessibilityRole="header">{title}</Text>
          <Pressable onPress={close} style={f.btn} accessibilityRole="button"><Text style={f.btnText}>{tr('Gotovo')}</Text></Pressable></View>}
        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 8, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">{steps && <Text style={f.big} accessibilityRole="header">{title}</Text>}{children}</ScrollView>
      </KeyboardAvoidingView></SafeAreaView></Modal>);
}
/** Polje sa natpisom. */
export function Field({ label, tall, ...rest }: TextInputProps & { label: string; tall?: boolean }) {
  return <><Text style={f.label}>{label}</Text><TextInput style={[f.input, tall && f.tall]} multiline={tall} placeholderTextColor={C.soft} accessibilityLabel={label} {...rest} /></>;
}
/** Obično dugme. `red` je za brisanje. */
export const Btn = ({ label, onPress, red, wide }: { label: string; onPress: () => void; red?: boolean; wide?: boolean }) => <Pressable style={[f.btn, wide && f.wide]} accessibilityRole="button" onPress={onPress}><Text style={[f.btnText, red && { color: C.red }]}>{label}</Text></Pressable>;

export const f = sheet(() => ({
  page: { flex: 1, backgroundColor: C.ground },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 12 },
  title: { flexShrink: 1, fontFamily: F.head, fontSize: 30, color: C.text }, h: { fontFamily: F.head, fontSize: 20, color: C.text, marginTop: 32 },
  label: { fontFamily: F.strong, fontSize: 15, color: C.text, marginBottom: 8, marginTop: 20 },
  back: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' }, steps: { flexDirection: 'row', gap: 6, paddingHorizontal: 20, paddingBottom: 12 }, step: { flex: 1, height: 5, borderRadius: 3, backgroundColor: C.raised },
  big: { fontFamily: F.head, fontSize: 34, lineHeight: 40, color: C.text, marginTop: 12, marginBottom: 10 }, wide: { alignSelf: 'stretch', alignItems: 'center', height: 56, borderRadius: 28 }, stack: { gap: 10, marginTop: 24 },
  input: { backgroundColor: C.raised, color: C.text, fontFamily: F.body, fontSize: 17, borderRadius: 24, paddingHorizontal: 18, height: 52 },
  tall: { height: 128, paddingTop: 14, paddingBottom: 14, textAlignVertical: 'top' },
  btn: { backgroundColor: C.raised, borderRadius: 24, height: 48, paddingHorizontal: 16, justifyContent: 'center', alignSelf: 'flex-start' }, btnText: { color: C.accent, fontFamily: F.strong, fontSize: 16 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginTop: 14 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, minHeight: 56 },
  text: { flexShrink: 1, fontFamily: F.body, fontSize: 17, lineHeight: 24, color: C.text }, note: { fontFamily: F.body, fontSize: 15, color: C.soft, marginTop: 10, lineHeight: 21 },
  bad: { fontFamily: F.strong, fontSize: 15, color: C.red, marginTop: 14, lineHeight: 21 }, link: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start', marginTop: 6 },
}));
