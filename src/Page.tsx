import type { ReactNode } from 'react';
import { Keyboard, KeyboardAvoidingView, Modal, ScrollView, Text, TextInput, type TextInputProps, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { tr } from './i18n';

/** Nazad prvo spusti tastaturu, pa tek onda zatvara prozor. Bez toga bi nestalo ono što se upravo upisuje. */
export const backTo = (close: () => void) => () => { if (Keyboard.isVisible?.()) Keyboard.dismiss(); else close(); };

/** Prozor preko celog ekrana, sa naslovom i dugmetom Gotovo. */
export function Page({ open, close, title, children }: { open: boolean; close: () => void; title: string; children: ReactNode }) {
  return (
    <Modal visible={open} animationType="slide" onRequestClose={backTo(close)}>
      <SafeAreaView style={f.page}><KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <View style={f.top}><Text style={f.title} accessibilityRole="header">{title}</Text>
          <Pressable onPress={close} style={f.btn} accessibilityRole="button"><Text style={f.btnText}>{tr('Gotovo')}</Text></Pressable></View>
        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 8, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
      </KeyboardAvoidingView></SafeAreaView></Modal>);
}
/** Polje sa natpisom. */
export function Field({ label, tall, ...rest }: TextInputProps & { label: string; tall?: boolean }) {
  return <><Text style={f.label}>{label}</Text><TextInput style={[f.input, tall && f.tall]} multiline={tall} placeholderTextColor={C.soft} accessibilityLabel={label} {...rest} /></>;
}
/** Obično dugme. `red` je za brisanje. */
export const Btn = ({ label, onPress, red }: { label: string; onPress: () => void; red?: boolean }) => <Pressable style={f.btn} accessibilityRole="button" onPress={onPress}><Text style={[f.btnText, red && { color: C.red }]}>{label}</Text></Pressable>;

export const f = sheet(() => ({
  page: { flex: 1, backgroundColor: C.ground },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 12 },
  title: { flexShrink: 1, fontFamily: F.head, fontSize: 30, color: C.text }, h: { fontFamily: F.head, fontSize: 20, color: C.text, marginTop: 32 },
  label: { fontFamily: F.strong, fontSize: 15, color: C.text, marginBottom: 8, marginTop: 20 },
  input: { backgroundColor: C.raised, color: C.text, fontFamily: F.body, fontSize: 17, borderRadius: 24, paddingHorizontal: 18, height: 52 },
  tall: { height: 128, paddingTop: 14, paddingBottom: 14, textAlignVertical: 'top' },
  btn: { backgroundColor: C.raised, borderRadius: 24, height: 48, paddingHorizontal: 16, justifyContent: 'center', alignSelf: 'flex-start' }, btnText: { color: C.accent, fontFamily: F.strong, fontSize: 16 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginTop: 14 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, minHeight: 56 },
  text: { flexShrink: 1, fontFamily: F.body, fontSize: 17, lineHeight: 24, color: C.text }, note: { fontFamily: F.body, fontSize: 15, color: C.soft, marginTop: 10, lineHeight: 21 },
  bad: { fontFamily: F.strong, fontSize: 15, color: C.red, marginTop: 14, lineHeight: 21 }, link: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start', marginTop: 6 },
}));
