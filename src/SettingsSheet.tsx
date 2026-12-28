import { useState } from 'react';
import { ActivityIndicator, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { pad } from './brief';
import { calendarSupported, myPlace, Place, searchPlace, SourceId, SOURCES } from './data';
import { askNotify } from './notify';
import type { Settings } from './store';
import { widgetSupported } from './widget';
import { C, F, Slot } from './theme';

const SLOTS: [Slot, string][] = [['jutro', 'Jutro'], ['dan', 'Dan'], ['vece', 'Veče']];
const shift = (t: string, by: number) => { const [h, m] = t.split(':').map(Number), x = (h * 60 + m + by + 1440) % 1440; return `${pad(Math.floor(x / 60))}:${pad(x % 60)}`; };

export function SettingsSheet({ open, close, value, set, calendarOn, connectCalendar }: {
  open: boolean; close: () => void; value: Settings; set: (f: (s: Settings) => Settings) => void; calendarOn: boolean; connectCalendar: () => void;
}) {
  const [q, setQ] = useState(''), [found, setFound] = useState<(Place & { region: string })[] | null>(null);
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState('');
  const patch = (p: Partial<Settings>) => set(s => ({ ...s, ...p }));
  const run = async (f: () => Promise<void>, fail: string) => { setBusy(true); setMsg(''); try { await f(); } catch { setMsg(fail); } setBusy(false); };
  const pick = (p: Place) => { patch({ place: { name: p.name, lat: p.lat, lon: p.lon } }); setFound(null); setQ(''); };
  const sw = (v: boolean, f: (v: boolean) => void, label: string) => <Switch accessibilityLabel={label} value={v} onValueChange={f} trackColor={{ true: C.ember, false: C.line }} thumbColor={C.text} {...(Platform.OS === 'web' ? { activeThumbColor: C.text } : {})} />;

  return (
    <Modal visible={open} animationType="slide" onRequestClose={close}>
      <SafeAreaView style={s.page}>
        <View style={s.top}><Text style={s.title}>Podešavanja</Text>
          <Pressable onPress={close} style={s.btn} accessibilityRole="button"><Text style={s.btnText}>Gotovo</Text></Pressable></View>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
          <Text style={s.label}>Kako da te oslovljavam</Text>
          <TextInput style={s.input} value={value.name} onChangeText={name => patch({ name })} placeholder="Ime" placeholderTextColor={C.soft} maxLength={24} />

          <Text style={s.label}>Mesto za prognozu: {value.place.name}</Text>
          <View style={s.row}>
            <TextInput style={[s.input, { flex: 1 }]} value={q} onChangeText={setQ} placeholder="Upiši grad" placeholderTextColor={C.soft} returnKeyType="search"
              onSubmitEditing={() => q.trim().length > 1 && run(async () => setFound(await searchPlace(q.trim())), 'Pretraga nije uspela. Proveri internet.')} />
            <Pressable style={s.btn} accessibilityRole="button" onPress={() => run(async () => { const p = await myPlace(); p ? pick(p) : setMsg('Lokacija nije dozvoljena. Upiši grad ručno.'); }, 'Lokacija nije pronađena. Uključi GPS ili upiši grad.')}>
              <Text style={s.btnText}>Lociraj me</Text></Pressable>
          </View>
          {busy && <ActivityIndicator color={C.ember} style={{ marginTop: 12 }} />}
          {!!msg && <Text style={s.note}>{msg}</Text>}
          {found?.length === 0 && <Text style={s.note}>Nema mesta sa tim imenom.</Text>}
          {found?.map(p => <Pressable key={`${p.lat},${p.lon}`} style={s.result} onPress={() => pick(p)}><Text style={s.text}>{p.name}</Text><Text style={s.sub}>{p.region}</Text></Pressable>)}

          <View style={[s.between, { marginTop: 32 }]}><Text style={s.h}>Obaveštenja</Text>
            {sw(value.notify, v => { if (!v) patch({ notify: false }); else run(async () => { const ok = await askNotify(); patch({ notify: ok }); if (!ok) setMsg('Dozvoli obaveštenja za Pregled u podešavanjima telefona.'); }, 'Obaveštenja nisu uključena. Pokušaj ponovo.'); }, 'Obaveštenja')}</View>
          {value.notify && SLOTS.map(([k, name]) => (
            <View key={k} style={s.between}><Text style={s.text}>{name}</Text>
              <View style={s.row}>
                <Pressable style={s.step} accessibilityLabel={`${name}, ranije`} onPress={() => patch({ times: { ...value.times, [k]: shift(value.times[k], -15) } })}><Text style={s.btnText}>−</Text></Pressable>
                <Text style={s.time}>{value.times[k]}</Text>
                <Pressable style={s.step} accessibilityLabel={`${name}, kasnije`} onPress={() => patch({ times: { ...value.times, [k]: shift(value.times[k], 15) } })}><Text style={s.btnText}>+</Text></Pressable>
                {sw(value.on[k], v => patch({ on: { ...value.on, [k]: v } }), name)}
              </View></View>))}

          <View style={[s.between, { marginTop: 24 }]}><Text style={s.h}>Kalendar</Text>
            {calendarOn ? <Text style={s.sub}>Povezan</Text> : calendarSupported && <Pressable style={s.btn} onPress={connectCalendar}><Text style={s.btnText}>Poveži</Text></Pressable>}</View>
          {!calendarSupported && !calendarOn && <Text style={s.note}>Kalendar radi u instaliranoj aplikaciji, ne u Expo Go.</Text>}

          {widgetSupported && <><Text style={[s.h, { marginTop: 32 }]}>Widget</Text>
            <Text style={s.note}>Zadrži prst na početnom ekranu, otvori Widgets i izaberi Pregled.</Text></>}

          <View style={[s.between, { marginTop: 24 }]}><Text style={s.h}>Vesti</Text>{sw(value.showNews, showNews => patch({ showNews }), 'Vesti')}</View>
          {value.showNews && (Object.keys(SOURCES) as SourceId[]).map(id => (
            <Pressable key={id} style={s.between} accessibilityRole="radio" accessibilityState={{ checked: value.source === id }} onPress={() => patch({ source: id })}>
              <Text style={s.text}>{SOURCES[id].name}</Text><View style={[s.radio, value.source === id && { borderColor: C.ember, borderWidth: 7 }]} /></Pressable>))}
        </ScrollView>
      </SafeAreaView>
    </Modal>);
}
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.ground },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 },
  title: { fontFamily: F.head, fontSize: 36, color: C.text }, h: { fontFamily: F.head, fontSize: 27, color: C.text },
  label: { fontFamily: F.strong, fontSize: 15, color: C.text, marginBottom: 8, marginTop: 20 },
  input: { backgroundColor: C.raised, color: C.text, fontFamily: F.body, fontSize: 17, borderRadius: 10, paddingHorizontal: 14, height: 48 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 52 },
  btn: { backgroundColor: C.raised, borderRadius: 10, height: 48, paddingHorizontal: 16, justifyContent: 'center' }, btnText: { color: C.sun, fontFamily: F.strong, fontSize: 16 },
  step: { width: 44, height: 44, borderRadius: 10, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' },
  time: { fontFamily: F.head, fontSize: 24, color: C.text, width: 52, textAlign: 'center' },
  text: { fontFamily: F.body, fontSize: 17, color: C.text }, sub: { fontFamily: F.body, fontSize: 14, color: C.soft }, note: { fontFamily: F.body, fontSize: 15, color: C.soft, marginTop: 10, lineHeight: 21 },
  result: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.line }, radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: C.soft },
});
