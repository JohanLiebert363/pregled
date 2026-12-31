// Beleške: spisak u kartici Obaveze i prozor za pisanje. Sve se čuva dok se piše.
import { useEffect, useState } from 'react';
import { Share, Text, View } from 'react-native';
import { dayKey, hhmm } from './brief';
import { dayMonth } from './dates';
import { Icon } from './icons';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { toastUndo } from './toast';
import { AddBar, Card, Lime, s } from './ui';
import { tr } from './i18n';
import { LONGEST, MOST_NOTES, parts, pin, put, sorted, type Zapis } from './zapisi';

export type SetNotes = (f: (l: Zapis[]) => Zapis[]) => void;
export const blankNote = (): Zapis => ({ id: `${Date.now()}`, text: '', at: Date.now() });
const stamp = (at: number, now: Date) => (dayKey(new Date(at)) === dayKey(now) ? hhmm(at) : dayMonth(dayKey(new Date(at))));
const drop = (set: SetNotes, z: Zapis) => { set(l => l.filter(q => q.id !== z.id)); toastUndo(tr`Obrisano: ${parts(z.text).title.slice(0, 40)}`, () => set(l => [...l, z])); };

export function Notes({ list, set, now, open }: { list: Zapis[]; set: SetNotes; now: Date; open: (z: Zapis) => void }) {
  const full = list.length >= MOST_NOTES;
  return (
    <View>
      <AddBar label={tr('Nova beleška')} hint={tr('Dodaj: šifra kapije 4512')} tip={full ? tr('Spisak je pun. Obriši nešto staro.') : undefined} onAdd={t => { if (!t.trim() || full) return false; set(l => put(l, { ...blankNote(), text: t.trim() })); return true; }} />
      <Card>{sorted(list).map(z => { const { title, rest } = parts(z.text); return (
        <Pressable key={z.id} style={x.row} onPress={() => open(z)} accessibilityRole="button" accessibilityHint={tr('Otvara izmenu')}>
          <View style={{ flex: 1 }}><Text style={x.title} numberOfLines={2}>{title}</Text>{!!rest && <Text style={s.sub} numberOfLines={2}>{rest}</Text>}</View>
          {z.pin && <View accessible accessibilityLabel={tr('Zakačena')}><Icon name="igla" size={18} color={C.accent} /></View>}
          <Text style={s.sub}>{stamp(z.at, now)}</Text></Pressable>); })}
        {!list.length && <Text style={s.note}>{tr('Ovde stoji ono što nije obaveza: šifra kapije, mere za zavese, ideja za poklon.')}</Text>}</Card>
      {!full && <View style={x.more}><Lime label={tr('Napiši dužu belešku')} onPress={() => open(blankNote())} /></View>}
      <Text style={f.note}>{tr('Beleške ostaju na telefonu. AI ih ne vidi.')}</Text>
    </View>);
}
/** `value` je beleška koja je otvorena. Nova se upiše tek kad ima tekst. */
export function ZapisSheet({ value, list, close, set, task }: { value: Zapis | null; list: Zapis[]; close: () => void; set: SetNotes; /** Prvi red postaje obaveza. */ task: (title: string) => void }) {
  const [z, setZ] = useState<Zapis | null>(value);
  useEffect(() => { if (value) setZ(value); }, [value]);
  if (!z) return null;
  const saved = list.find(q => q.id === z.id), title = parts(z.text).title;
  const write = (text: string) => { const next = { ...z, text, at: Date.now(), ...(saved?.pin && { pin: true }) }; setZ(next); set(l => put(l, next)); };
  return (
    <Page open={!!value} close={close} title={tr('Beleška')}>
      <Field key={z.id} tall autoFocus={!value?.text} style={[f.input, x.paper]} label={tr('Tekst beleške')} defaultValue={value?.text} onChangeText={write} maxLength={LONGEST} placeholder={tr('Prvi red je naslov')} />
      <Text style={f.note}>{tr('Čuva se samo, dok pišeš.')}</Text>
      {!!title && <View style={f.row}>
        <Btn label={saved?.pin ? tr('Otkači') : tr('Zakači na vrh')} onPress={() => set(l => pin(l, z.id))} />
        <Btn label={tr('Napravi obavezu')} onPress={() => { close(); task(title.slice(0, 120)); }} />
        <Btn label={tr('Pošalji')} onPress={() => { Share.share({ message: z.text }).catch(() => {}); }} />
        <Btn red label={tr('Obriši')} onPress={() => { close(); if (saved) drop(set, saved); }} /></View>}
    </Page>);
}
const x = sheet(() => ({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 60, gap: 12, paddingVertical: 8 }, title: { color: C.text, fontFamily: F.strong, fontSize: 17, lineHeight: 23 },
  more: { flexDirection: 'row', marginTop: 12 }, paper: { height: undefined, minHeight: 240, maxHeight: 420, paddingTop: 16, paddingBottom: 16, lineHeight: 25, textAlignVertical: 'top' },
}));
