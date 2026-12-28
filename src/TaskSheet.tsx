import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { addDays, dayKey, dayName, pad, shortDay, type Task } from './brief';
import { dayMonth } from './dates';
import { Icon } from './icons';
import { firstDay, WEEK } from './repeat';
import { C, F } from './theme';
import { Chip, Lime } from './ui';

const LETTERS = ['N', 'P', 'U', 'S', 'Č', 'P', 'S'], NAMES = ['Nedelja', 'Ponedeljak', 'Utorak', 'Sreda', 'Četvrtak', 'Petak', 'Subota'];

/** Izmena obaveze: naziv, dan, vreme i ponavljanje. */
export function TaskSheet({ task, close, save, remove }: { task: Task | null; close: () => void; save: (t: Task) => void; remove: (t: Task) => void }) {
  const inset = useSafeAreaInsets();
  const [t, setT] = useState<Task | null>(task);
  useEffect(() => { if (task) setT(task); }, [task]);
  if (!t) return null;
  const now = new Date(), every = t.every ?? [], patch = (p: Partial<Task>) => setT({ ...t, ...p });
  const days = Array.from({ length: 8 }, (_, i) => dayKey(addDays(now, i)));
  if (!every.length && !days.includes(t.date)) days.unshift(t.date); // daleki ili prošli dan
  const min = t.time ? +t.time.slice(0, 2) * 60 + +t.time.slice(3) : 0;
  const step = (by: number) => { const m = (min + by + 1440) % 1440; patch({ time: `${pad(Math.floor(m / 60))}:${pad(m % 60)}` }); };
  const btn = (label: string, text: string, by: number) => <Pressable style={x.step} onPress={() => step(by)} accessibilityRole="button" accessibilityLabel={label}><Text style={x.stepText}>{text}</Text></Pressable>;
  const day = (d: number) => { const on = every.includes(d); return (
    <Pressable key={d} onPress={() => patch({ every: on ? every.filter(e => e !== d) : [...every, d] })} style={[x.dayBtn, on && { backgroundColor: C.lime }]} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={NAMES[d]}>
      <Text style={[x.dayText, on && { color: C.ink }]}>{LETTERS[d]}</Text></Pressable>); };
  const done = () => {
    const title = t.title.trim(); if (!title) return;
    save(every.length ? { ...t, title, done: false, date: firstDay(every, t.time, now) } : { ...t, title, every: undefined, doneOn: undefined });
    close();
  };
  return (
    <Modal visible={!!task} transparent animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <Pressable style={x.back} onPress={close} accessibilityLabel="Zatvori" />
        <View style={[x.sheet, { paddingBottom: inset.bottom + 18 }]}><ScrollView keyboardShouldPersistTaps="handled" bounces={false}>
          <View style={x.top}><Text style={x.title} accessibilityRole="header">Izmeni obavezu</Text>
            <Pressable onPress={() => { remove(t); close(); }} style={x.del} accessibilityRole="button"><Text style={x.delText}>Obriši</Text></Pressable></View>
          <TextInput style={x.input} value={t.title} onChangeText={title => patch({ title })} placeholder="Naziv" placeholderTextColor={C.soft} accessibilityLabel="Naziv obaveze" maxLength={120} />

          {!every.length && <><Text style={x.label}>Dan</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} keyboardShouldPersistTaps="handled">
              {days.map(k => <Chip key={k} raised label={k === dayKey(now) ? 'Danas' : k === dayKey(addDays(now, 1)) ? 'Sutra' : k > dayKey(addDays(now, 6)) || k < dayKey(now) ? `${shortDay(k)} ${dayMonth(k)}` : dayName(k)} on={t.date === k} onPress={() => patch({ date: k })} />)}</ScrollView></>}

          <Text style={x.label}>Vreme</Text>
          {t.time ? <View style={x.time}>{btn('Sat ranije', '−1h', -60)}{btn('Pet minuta ranije', '−5', -5)}<Text style={x.clock}>{t.time}</Text>{btn('Pet minuta kasnije', '+5', 5)}{btn('Sat kasnije', '+1h', 60)}
            <Pressable onPress={() => patch({ time: undefined })} style={x.clear} accessibilityRole="button" accessibilityLabel="Bez vremena"><Icon name="minus" color={C.soft} /></Pressable></View>
            : <View style={{ flexDirection: 'row' }}><Chip raised label="Dodaj vreme" on={false} onPress={() => patch({ time: `${pad(Math.min(23, now.getHours() + 1))}:00` })} /></View>}

          <Text style={x.label}>Ponavljanje</Text>
          <View style={x.week}>{WEEK.map(day)}</View>
          <Text style={x.note}>{every.length ? 'Izmena važi za sva ponavljanja.' : 'Izaberi dane ako se obaveza ponavlja svake nedelje.'}</Text>
          <Lime wide label="Sačuvaj" onPress={done} />
        </ScrollView></View>
      </KeyboardAvoidingView></Modal>);
}
const x = StyleSheet.create({
  back: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' }, sheet: { backgroundColor: C.raised, borderTopLeftRadius: 34, borderTopRightRadius: 34, padding: 22, flexShrink: 1 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }, title: { color: C.text, fontFamily: F.head, fontSize: 24 },
  del: { height: 44, justifyContent: 'center' }, delText: { color: '#FF8A7A', fontFamily: F.strong, fontSize: 16 },
  input: { backgroundColor: C.high, color: C.text, fontFamily: F.body, fontSize: 17, borderRadius: 24, paddingHorizontal: 18, height: 50 },
  label: { color: C.text, fontFamily: F.strong, fontSize: 15, marginTop: 20, marginBottom: 10 },
  time: { flexDirection: 'row', alignItems: 'center', gap: 6 }, clock: { flex: 1, textAlign: 'center', color: C.lime, fontFamily: F.head, fontSize: 28 },
  step: { height: 44, minWidth: 44, paddingHorizontal: 8, borderRadius: 22, backgroundColor: C.high, alignItems: 'center', justifyContent: 'center' }, stepText: { color: C.text, fontFamily: F.strong, fontSize: 15 }, clear: { width: 36, height: 44, alignItems: 'center', justifyContent: 'center' },
  week: { flexDirection: 'row', justifyContent: 'space-between' }, dayBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.high, alignItems: 'center', justifyContent: 'center' }, dayText: { color: C.text, fontFamily: F.strong, fontSize: 16 },
  note: { color: C.soft, fontFamily: F.body, fontSize: 14, marginTop: 10, marginBottom: 20 },
});
