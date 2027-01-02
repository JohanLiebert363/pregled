// Mesto uz obavezu i koliko treba do njega. Procena je po pravoj liniji, bez gužve, pa korisnik može da je popravi.
import * as Location from 'expo-location';
import { useState } from 'react';
import { Text, View } from 'react-native';
import type { Task } from './brief';
import { askPlace } from './data';
import { openMap } from './PorukeSheet';
import { Pressable } from './press';
import { mapsUrl, MAX_TRIP, type Mode, MODE, MODES, tripMinutes } from './put';
import { TextInput } from './TextInput';
import { useStored } from './store';
import { C, F, sheet } from './theme';
import { Chip } from './ui';
import { tr } from './i18n';

const soon = <T,>(ms: number, p: Promise<T>) => Promise.race([p, new Promise<never>((_, no) => setTimeout(() => no(new Error('sporo')), ms))]);
async function estimate(place: string, mode: Mode): Promise<number | null> {
  try {
    if (!(await askPlace())) return null;
    const [to] = await soon(8000, Location.geocodeAsync(place)); if (!to) return null;
    const here = (await Location.getLastKnownPositionAsync({ maxAge: 3600e3 })) ?? (await soon(8000, Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low })));
    return tripMinutes({ lat: here.coords.latitude, lon: here.coords.longitude }, { lat: to.latitude, lon: to.longitude }, mode);
  } catch { return null; }
}
export function Trip({ t, patch }: { t: Task; patch: (p: Partial<Task>) => void }) {
  const [busy, setBusy] = useState(false), [note, setNote] = useState(''), place = t.place?.trim() ?? '', [last, setLast] = useStored<Mode>(MODE, 'kola');
  const pick = async (mode: Mode) => {
    if (t.go && t.mode === mode) { patch({ go: undefined, mode: undefined }); return; }
    setLast(mode); setBusy(true); setNote(''); const min = await estimate(place, mode); setBusy(false);
    patch({ mode, go: min ?? 30 }); setNote(min === null ? tr('Mesto nije pronađeno, pa podesi sam koliko ti treba.') : tr('Procena bez gužve. Popravi je ako znaš bolje.'));
  };
  const step = (by: number) => patch({ go: Math.min(MAX_TRIP, Math.max(5, (t.go ?? 30) + by)) });
  return (
    <>
      <Text style={x.label}>{tr('Mesto')}</Text>
      <TextInput style={x.input} value={t.place ?? ''} onChangeText={v => patch({ place: v || undefined, ...(v.trim() ? {} : { go: undefined, mode: undefined }) })} placeholder={tr('Adresa ili naziv, ne mora')} placeholderTextColor={C.soft} accessibilityLabel={tr('Mesto')} maxLength={120} />
      {!!place && !!t.time && <>
        <Text style={x.label}>{tr('Javi mi kad treba da krenem')}</Text>
        <View style={x.row}>{MODES.map(([k, l]) => <Chip key={k} raised label={tr(l)} on={t.mode === k} onPress={() => { void pick(k); }} />)}</View>
        {busy && <Text style={x.note}>{tr('Računam put.')}</Text>}
        {!!t.go && <View style={x.time}><Pressable style={x.step} onPress={() => step(-5)} accessibilityRole="button" accessibilityLabel={tr('Pet minuta kraće')}><Text style={x.stepText}>−5</Text></Pressable><Text style={x.min}>{t.go} min</Text><Pressable style={x.step} onPress={() => step(5)} accessibilityRole="button" accessibilityLabel={tr('Pet minuta duže')}><Text style={x.stepText}>+5</Text></Pressable></View>}
        {!!note && !!t.go && <Text style={x.note}>{note}</Text>}</>}
      {!!place && <Pressable onPress={() => openMap(mapsUrl(place, t.mode ?? last))} style={x.link} accessibilityRole="button"><Text style={x.linkText}>{tr('Put i gužva u Google mapama')}</Text></Pressable>}
    </>);
}
const x = sheet(() => ({
  label: { color: C.text, fontFamily: F.strong, fontSize: 15, marginTop: 20, marginBottom: 10 }, input: { backgroundColor: C.high, color: C.text, fontFamily: F.body, fontSize: 17, borderRadius: 24, paddingHorizontal: 18, height: 50 }, row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  time: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 }, step: { height: 44, minWidth: 54, borderRadius: 22, backgroundColor: C.high, alignItems: 'center', justifyContent: 'center' }, stepText: { color: C.text, fontFamily: F.strong, fontSize: 15 }, min: { minWidth: 90, textAlign: 'center', color: C.accent, fontFamily: F.head, fontSize: 24 },
  note: { color: C.soft, fontFamily: F.body, fontSize: 14, marginTop: 10 }, link: { minHeight: 46, justifyContent: 'center', marginTop: 4, alignSelf: 'flex-start' }, linkText: { color: C.accent, fontFamily: F.strong, fontSize: 15 },
}));
