import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { Icon } from '../icons';
import { useListen } from '../listen';
import { hush, say } from '../phone';
import { C, F, sheet } from '../theme';
import { s } from '../ui';
import { tr } from '../i18n';

export type Line = { id: number; me: boolean; text: string };
const EXAMPLES = ['Probudi me sutra u 7', 'Kakvo je vreme sutra', 'Dodaj sutra u 18h trening', 'Šta imam danas', 'Otvori YouTube'];

export function Assistant({ lines, push, clear, run }: { lines: Line[]; clear: () => void; push: (me: boolean, text: string) => void; run: (text: string) => Promise<string> }) {
  const [draft, setDraft] = useState(''), [busy, setBusy] = useState(false);
  const send = async (text: string, loud: boolean) => {
    if (!text.trim() || busy) return;
    push(true, text.trim()); setBusy(true);
    const answer = await run(text).catch(() => tr('Nije uspelo. Pokušaj ponovo.'));
    push(false, answer); setBusy(false);
    if (loud) say(answer); // na kucanu komandu ne odgovara glasom
  };
  const mic = useListen(t => send(t, true), why => push(false, why));
  const typed = () => { const t = draft; setDraft(''); send(t, false); };
  return (
    <View style={{ paddingHorizontal: 18 }}>
      <Text style={x.big} accessibilityRole="header">{tr('Asistent')}</Text>
      <View style={x.stage}>
        <Pressable onPress={() => { hush(); mic.start(); }} style={({ pressed }) => [x.mic, mic.on && x.micOn, pressed && { opacity: 0.85 }]} accessibilityRole="button" accessibilityLabel={mic.on ? tr('Prestani da slušaš') : tr('Govori')}>
          <Icon name="asistent" size={58} color={mic.on ? C.accent : C.ink} /></Pressable>
        <Text style={x.state} accessibilityLiveRegion="polite">{mic.on ? mic.heard || tr('Slušam') : tr('Dodirni i reci šta ti treba')}</Text>
      </View>
      <View style={x.bar}>
        <TextInput style={x.input} value={draft} onChangeText={setDraft} onSubmitEditing={typed} returnKeyType="send" submitBehavior="submit" placeholder={tr('Ili upiši komandu')} placeholderTextColor={C.soft} accessibilityLabel={tr('Komanda')} />
        <Pressable onPress={typed} style={x.send} accessibilityRole="button" accessibilityLabel={tr('Pošalji')}><Icon name="strelica" color={C.ink} /></Pressable></View>
      {busy && <ActivityIndicator color={C.accent} style={{ marginTop: 16 }} />}
      {[...lines].reverse().map(l => <View key={l.id} style={[x.line, l.me ? x.me : x.it]}><Text style={[x.lineText, l.me && { color: C.ink }]}>{l.text}</Text></View>)}
      {lines.length > 0 && <Pressable onPress={clear} style={{ height: 48, justifyContent: 'center', marginTop: 8 }} accessibilityRole="button"><Text style={s.link}>{tr('Obriši razgovor')}</Text></Pressable>}
      {!lines.length && <View style={{ marginTop: 18, gap: 8 }}><Text style={s.sub}>{tr('Probaj na primer')}</Text>
        {EXAMPLES.map(e => tr(e)).map(e => <Pressable key={e} onPress={() => send(e, false)} style={x.example} accessibilityRole="button"><Text style={s.itemText}>{e}</Text></Pressable>)}</View>}
    </View>);
}
const x = sheet(() => ({
  big: { color: C.text, fontFamily: F.head, fontSize: 32 }, stage: { alignItems: 'center', paddingVertical: 34, gap: 20 },
  mic: { width: 148, height: 148, borderRadius: 74, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center' }, micOn: { backgroundColor: C.ground, borderWidth: 5, borderColor: C.accent },
  state: { color: C.text, fontFamily: F.head, fontSize: 21, lineHeight: 27, textAlign: 'center' },
  bar: { flexDirection: 'row', alignItems: 'center', height: 54, borderRadius: 27, backgroundColor: C.raised, paddingRight: 5 }, input: { flex: 1, minWidth: 0, height: 54, color: C.text, paddingLeft: 20, fontFamily: F.body, fontSize: 16 },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center' },
  line: { maxWidth: '86%', borderRadius: 24, paddingHorizontal: 18, paddingVertical: 12, marginTop: 10 }, me: { alignSelf: 'flex-end', backgroundColor: C.lime }, it: { alignSelf: 'flex-start', backgroundColor: C.raised },
  lineText: { color: C.text, fontFamily: F.body, fontSize: 17, lineHeight: 23 }, example: { backgroundColor: C.raised, borderRadius: 24, paddingHorizontal: 18, paddingVertical: 13 },
}));
