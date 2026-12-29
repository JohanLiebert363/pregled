import { useEffect, useState } from 'react';
import { wakeAI } from '../account';
import { ActivityIndicator, Keyboard, Platform, Text, TextInput, View } from 'react-native';
import { Said } from '../ai';
import { PhoneButton } from '../PersonalSheet';
import { Pressable } from '../press';
import { useStore } from '../etcode/state/store';
import { Icon } from '../icons';
import { speechSupported, useListen } from '../listen';
import { alarmSupported, hush, say } from '../phone';
import { sayLive, splitCommands } from '../predlozi';
import { TOOLS, type ToolId } from '../ToolSheet';
import { C, F, sheet } from '../theme';
import { Card, Chip, EDGE, Lime, s } from '../ui';
import { tr } from '../i18n';

export type Line = { id: number; me: boolean; text: string; /** Odgovor sa podacima o zdravlju. Ne šalje se AI-ju na internetu. */ own?: boolean };
const EXAMPLES = ['Probudi me sutra u 7', 'Kakvo je vreme sutra', 'Dodaj sutra u 18h trening', 'Šta imam danas'];

type Props = {
  lines: Line[]; clear: () => void; push: (me: boolean, text: string) => void; run: (text: string, /** Deo odgovora koji je upravo stigao. */ onText: (piece: string) => void) => Promise<string>; /** Pokreće radnju koju je AI predložio. */ act: (command: string) => Promise<string>;
  /** Predlozi prema današnjem danu. */ ideas: string[]; signedIn: boolean; account: () => void; personal: () => void; etcode: () => void; plus: boolean; tool: (t: ToolId) => void; /** Preostalo poruka danas. */ left: number | null;
};
export function Assistant({ lines, push, clear, run, act, ideas, signedIn, account, personal, etcode, plus, tool, left }: Props) {
  const [draft, setDraft] = useState(''), [busy, setBusy] = useState(false), [live, setLive] = useState('');
  useEffect(() => { if (signedIn) wakeAI(); }, [signedIn]);
  const has = useStore(v => v.keys[v.settings.provider]), phone = useStore(v => v.phone), day = useStore(v => v.settings.day || v.settings.provider === 'phone');
  const send = async (text: string, loud: boolean) => {
    if (!text.trim() || busy) return;
    push(true, text.trim()); setBusy(true);
    const answer = await run(text, t => setLive(l => l + t)).catch(() => tr('Nije uspelo. Pokušaj ponovo.'));
    push(false, answer); setLive(''); setBusy(false);
    if (loud) say(splitCommands(answer).say); // na kucanu komandu ne odgovara glasom
  };
  const mic = useListen(t => send(t, true), why => push(false, why));
  const typed = () => { if (Platform.OS === 'ios') Keyboard.dismiss(); const t = draft; setDraft(''); send(t, false); };
  const tries = [...(has ? ideas : []), ...EXAMPLES.slice(alarmSupported ? 0 : 1).map(e => tr(e))].slice(0, 5);
  return (
    <View style={{ paddingHorizontal: 18 }}>
      <View style={x.top}><Text style={x.big} accessibilityRole="header">{tr('Asistent')}</Text>
        <Pressable onPress={personal} style={x.you} accessibilityRole="button"><Icon name="nalog" size={18} /><Text style={x.youText}>{tr('Tvoj AI')}</Text></Pressable></View>
      {speechSupported ? <View style={x.stage}>
        <Pressable onPress={() => { hush(); mic.start(); }} style={[x.mic, mic.on && x.micOn]} accessibilityRole="button" accessibilityLabel={mic.on ? tr('Prestani da slušaš') : tr('Govori')}>
          <Icon name="asistent" size={48} color={mic.on ? C.accent : C.ink} /></Pressable>
        <Text style={x.state} accessibilityLiveRegion="polite">{mic.on ? mic.heard || tr('Slušam') : tr('Dodirni i reci šta ti treba')}</Text>
      </View> : <View style={{ height: 18 }} />}
      <View style={x.bar}>
        <TextInput style={x.input} value={draft} onChangeText={setDraft} onSubmitEditing={typed} returnKeyType="send" submitBehavior={Platform.OS === 'ios' ? 'blurAndSubmit' : 'submit'} placeholder={has ? tr('Pitaj bilo šta') : tr('Ili upiši komandu')} placeholderTextColor={C.soft} accessibilityLabel={tr('Komanda')} />
        <Pressable onPress={typed} style={x.send} accessibilityRole="button" accessibilityLabel={tr('Pošalji')}><Icon name="strelica" color={C.ink} /></Pressable></View>

      {left !== null && <Text style={[s.sub, { marginTop: 8, marginLeft: 20 }]}>{tr`Preostalo danas: ${left}`}</Text>}
      {!!sayLive(live) && <View style={[x.line, x.it]}><Text style={x.lineText}>{sayLive(live)}</Text></View>}
      {busy && !sayLive(live) && <ActivityIndicator color={C.accent} style={{ marginTop: 16 }} accessibilityLabel={tr('AI piše')} />}
      {[...lines].reverse().map(l => <View key={l.id} style={[x.line, l.me ? x.me : x.it]}>{l.me ? <Text style={[x.lineText, { color: C.ink }]}>{l.text}</Text> : <Said text={l.text} act={act} />}</View>)}
      {lines.length > 0 && <Pressable onPress={clear} style={{ height: 48, justifyContent: 'center', marginTop: 8 }} accessibilityRole="button"><Text style={s.link}>{tr('Obriši razgovor')}</Text></Pressable>}
      {!has && <Card><Text style={s.title}>{tr('Uključi lični AI')}</Text><Text style={s.text}>{tr('Komande rade i bez njega. Sa njim možeš da pitaš bilo šta, a predlozi se prave prema tvom danu. Ne treba ti nikakav ključ.')}</Text>
        {!signedIn && <View style={x.row}><Lime label={tr('Prijavi se')} onPress={account} /></View>}{phone !== 'none' && <PhoneButton />}</Card>}
      {has && !day && <Card><Text style={s.title}>{tr('Da te bolje upozna')}</Text><Text style={s.text}>{tr('Dozvoli da zna vreme, kalendar i obaveze, i reci mu nešto o sebi.')}</Text><View style={x.row}><Lime label={tr('Podesi')} onPress={personal} /></View></Card>}
      {!lines.length && <View style={{ marginTop: 18, gap: 8 }}><Text style={s.sub}>{tr('Probaj na primer')}</Text>
        {tries.map(e => <Pressable key={e} onPress={() => send(e, false)} style={x.example} accessibilityRole="button"><Text style={s.itemText}>{e}</Text></Pressable>)}</View>}
      {has && <Text style={s.note}>{tr('AI može da pogreši. Važne stvari proveri.')}</Text>}

      <Card><Text style={s.title}>{tr('AI alati')}</Text><Text style={s.text}>{plus ? tr('Za plan nedelje, pisanje, sažimanje i prevod.') : tr('Za plan nedelje, pisanje, sažimanje i prevod, uz plan Pro.')}</Text><View style={[x.row, { flexWrap: 'wrap', gap: 8 }]}>{TOOLS.map(([k, l]) => <Chip key={k} raised label={tr(l)} on={false} onPress={() => tool(k)} />)}</View></Card>
      <Pressable onPress={etcode} style={x.plus} accessibilityRole="button"><Icon name="etcode" /><View style={{ flex: 1 }}><Text style={s.title}>Etcode</Text><Text style={s.text}>{plus ? tr('AI za kod i projekte') : tr('AI za kod i projekte, uz plan Pro')}</Text></View><Icon name="strelica" /></Pressable>
    </View>);
}
const x = sheet(() => ({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }, big: { color: C.text, fontFamily: F.head, fontSize: 32 },
  you: { flexDirection: 'row', alignItems: 'center', gap: 7, height: 44, borderRadius: 22, paddingHorizontal: 16, backgroundColor: C.raised }, youText: { color: C.text, fontFamily: F.strong, fontSize: 15 },
  stage: { alignItems: 'center', paddingVertical: 24, gap: 16 }, row: { flexDirection: 'row', marginTop: 12 },
  mic: { width: 116, height: 116, borderRadius: 58, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center', boxShadow: EDGE }, micOn: { backgroundColor: C.ground, borderWidth: 5, borderColor: C.accent, boxShadow: 'none' },
  state: { color: C.text, fontFamily: F.head, fontSize: 21, lineHeight: 27, textAlign: 'center' },
  bar: { flexDirection: 'row', alignItems: 'center', height: 54, borderRadius: 27, backgroundColor: C.raised, paddingRight: 5 }, input: { flex: 1, minWidth: 0, height: 54, color: C.text, paddingLeft: 20, fontFamily: F.body, fontSize: 16 },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center', boxShadow: EDGE },
  line: { maxWidth: '86%', borderRadius: 24, paddingHorizontal: 18, paddingVertical: 12, marginTop: 10 }, me: { alignSelf: 'flex-end', backgroundColor: C.lime }, it: { alignSelf: 'flex-start', backgroundColor: C.raised },
  lineText: { color: C.text, fontFamily: F.body, fontSize: 17, lineHeight: 23 }, example: { backgroundColor: C.raised, borderRadius: 24, paddingHorizontal: 18, paddingVertical: 13 },
  plus: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 26, borderWidth: 1, borderColor: C.line, paddingHorizontal: 18, paddingVertical: 14, marginTop: 22 },
}));
