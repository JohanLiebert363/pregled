import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { pad } from './brief';
import { daysTo, dateOf, MONTHS, nextKey, type Special } from './dates';
import { C, F } from './theme';
import { Chip, Lime, s } from './ui';

/** Dodavanje i izmena rođendana, godišnjice ili odbrojavanja. Prazan id znači da je novi. */
export function DateSheet({ value, close, save, remove }: { value: Special | null; close: () => void; save: (v: Special) => void; remove: (v: Special) => void }) {
  const inset = useSafeAreaInsets(), now = new Date();
  const [title, setTitle] = useState(''), [day, setDay] = useState(''), [month, setMonth] = useState(1), [year, setYear] = useState(''), [yearly, setYearly] = useState(true), [msg, setMsg] = useState('');
  useEffect(() => { if (!value) return; setTitle(value.title); setDay(`${+value.md.slice(3)}`); setMonth(+value.md.slice(0, 2)); setYear(value.year ? `${value.year}` : ''); setYearly(value.yearly); setMsg(''); }, [value]);
  const done = () => {
    const d = +day, y = year.trim() ? +year : undefined;
    if (!value) return;
    if (!title.trim()) return setMsg('Upiši naziv.');
    if (y !== undefined && !(Number.isInteger(y) && y >= 1900 && y <= 2200)) return setMsg('Godina nije ispravna.');
    if (!(Number.isInteger(d) && d >= 1 && d <= new Date(y ?? 2028, month, 0).getDate())) return setMsg('Taj dan ne postoji u izabranom mesecu.');
    const md = `${pad(month)}-${pad(d)}`, v: Special = { id: value.id, title: title.trim(), md, yearly, year: yearly ? y : y ?? +nextKey(md, now).slice(0, 4) };
    if (daysTo(dateOf(v, now), now) < 0) return setMsg('Taj datum je prošao.');
    save(v); close();
  };
  return (
    <Modal visible={!!value} transparent animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <Pressable style={x.back} onPress={close} accessibilityLabel="Zatvori" />
        <View style={[x.sheet, { paddingBottom: inset.bottom + 18 }]}><ScrollView keyboardShouldPersistTaps="handled" bounces={false}>
          <View style={x.top}><Text style={x.title} accessibilityRole="header">{value?.id ? 'Izmeni datum' : 'Novi datum'}</Text>
            {!!value?.id && <Pressable onPress={() => { remove(value); close(); }} style={x.del} accessibilityRole="button"><Text style={x.delText}>Obriši</Text></Pressable>}</View>
          <TextInput style={x.input} value={title} onChangeText={setTitle} placeholder="Na primer: Rođendan Ane" placeholderTextColor={C.soft} accessibilityLabel="Naziv datuma" maxLength={80} />
          <View style={x.chips}><Chip raised label="Svake godine" on={yearly} onPress={() => setYearly(true)} /><Chip raised label="Jednom" on={!yearly} onPress={() => setYearly(false)} /></View>
          <Text style={x.label}>Mesec</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} contentOffset={{ x: Math.max(0, (month - 2) * 90), y: 0 }} keyboardShouldPersistTaps="handled">
            {MONTHS.map((m, i) => <Chip key={m} raised label={m[0].toUpperCase() + m.slice(1)} on={month === i + 1} onPress={() => setMonth(i + 1)} />)}</ScrollView>
          <View style={x.pair}>
            <View style={{ flex: 1 }}><Text style={x.label}>Dan</Text><TextInput style={x.input} value={day} onChangeText={setDay} keyboardType="number-pad" maxLength={2} accessibilityLabel="Dan" /></View>
            <View style={{ flex: 2 }}><Text style={x.label}>{yearly ? 'Godina rođenja ili početka' : 'Godina'}</Text><TextInput style={x.input} value={year} onChangeText={setYear} keyboardType="number-pad" maxLength={4} placeholder={yearly ? 'Ne mora' : 'Prva sledeća'} placeholderTextColor={C.soft} accessibilityLabel="Godina" /></View></View>
          <Text style={[s.note, { minHeight: 40 }, !!msg && { color: C.lime }]}>{msg || 'Podsetnik stiže dan ranije u 18:00 i tog dana u 9:00.'}</Text>
          <Lime wide label="Sačuvaj" onPress={done} />
        </ScrollView></View>
      </KeyboardAvoidingView></Modal>);
}
const x = StyleSheet.create({
  back: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' }, sheet: { backgroundColor: C.raised, borderTopLeftRadius: 34, borderTopRightRadius: 34, padding: 22, flexShrink: 1 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, minHeight: 44 }, title: { color: C.text, fontFamily: F.head, fontSize: 24 },
  del: { height: 44, justifyContent: 'center' }, delText: { color: '#FF8A7A', fontFamily: F.strong, fontSize: 16 }, chips: { flexDirection: 'row', gap: 8, marginTop: 14 },
  input: { backgroundColor: C.high, color: C.text, fontFamily: F.body, fontSize: 17, borderRadius: 24, paddingHorizontal: 18, height: 50 }, label: { color: C.text, fontFamily: F.strong, fontSize: 15, marginTop: 18, marginBottom: 10 }, pair: { flexDirection: 'row', gap: 12 },
});
