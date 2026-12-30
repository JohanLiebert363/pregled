import { useEffect } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { TextInput } from './TextInput';
import { backTo } from './Page';
import { Modal } from './Modal';
import { Pressable } from './press';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { placeKey } from './city';
import { type Place } from './data';
import { usePlaces } from './usePlaces';
import { C, F, sheet } from './theme';
import { s } from './ui';
import { tr } from './i18n';

/** Dodavanje i uređivanje gradova u prognozi. */
export function PlaceSheet({ open, close, main, saved, add, remove, setMain }: { open: boolean; close: () => void; main: Place; saved: Place[]; add: (p: Place) => void; remove: (p: Place) => void; setMain: (p: Place) => void }) {
  const inset = useSafeAreaInsets(), { q, setQ, found, busy, msg, reset, search } = usePlaces();
  useEffect(() => { if (open) reset(); }, [open]);
  const act = (label: string, p: Place, f: () => void, color = C.accent) => <Pressable onPress={f} style={x.act} accessibilityRole="button" accessibilityLabel={`${label}: ${p.name}`}><Text style={[x.actText, { color }]}>{label}</Text></Pressable>;
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={backTo(close)}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <Pressable still style={x.back} onPress={close} accessibilityLabel={tr('Zatvori')} />
        <View style={[x.sheet, { paddingBottom: inset.bottom + 18 }]}><ScrollView keyboardShouldPersistTaps="handled" bounces={false}>
          <Text style={x.title} accessibilityRole="header">{tr('Gradovi')}</Text>
          <TextInput style={x.input} value={q} onChangeText={setQ} onSubmitEditing={search} returnKeyType="search" placeholder={tr('Upiši grad')} placeholderTextColor={C.soft} accessibilityLabel={tr('Pretraga grada')} />
          {busy && <ActivityIndicator color={C.accent} style={{ marginTop: 14 }} />}
          {!!msg && <Text style={s.note}>{msg}</Text>}
          {found?.map(p => <Pressable key={placeKey(p)} style={x.row} onPress={() => { add({ name: p.name, lat: p.lat, lon: p.lon }); close(); }} accessibilityRole="button"><View><Text style={s.itemText}>{p.name}</Text><Text style={s.sub}>{p.region}</Text></View></Pressable>)}
          {!found?.length && <>
            <View style={x.row}><Text style={[s.itemText, { flex: 1 }]}>{main.name}</Text><Text style={s.sub}>{tr('Glavno mesto')}</Text></View>
            {saved.map(p => <View key={placeKey(p)} style={x.row}><Text style={[s.itemText, { flex: 1 }]}>{p.name}</Text>{act(tr('Glavno'), p, () => setMain(p))}{act(tr('Obriši'), p, () => remove(p), C.red)}</View>)}
            <Text style={s.note}>{tr('Pregled, widgeti i obaveštenja prate glavno mesto.')}</Text></>}
        </ScrollView></View>
      </KeyboardAvoidingView></Modal>);
}
const x = sheet(() => ({
  back: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' }, sheet: { backgroundColor: C.raised, borderTopLeftRadius: 34, borderTopRightRadius: 34, padding: 22, flexShrink: 1, minHeight: 320 },
  title: { color: C.text, fontFamily: F.head, fontSize: 24, marginBottom: 14 }, input: { backgroundColor: C.high, color: C.text, fontFamily: F.body, fontSize: 17, borderRadius: 24, paddingHorizontal: 18, height: 50, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 56, gap: 6 }, act: { height: 48, justifyContent: 'center', paddingHorizontal: 8 }, actText: { fontFamily: F.strong, fontSize: 15 },
}));
