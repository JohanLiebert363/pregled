// Razgovor sa asistentom. Polje za pisanje je pri dnu, a sjaj u njemu pokazuje da li sluša, razmišlja ili odgovara.
import * as Clipboard from 'expo-clipboard';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Animated, Keyboard, Platform, ScrollView, Share, Text, View } from 'react-native';
import { TextInput } from '../TextInput';
import { wakeAI } from '../account';
import { Said } from '../ai';
import { understand } from '../assistant';
import { dayKey, greeting, slotFor } from '../brief';
import { success } from '../etcode/components/haptics';
import { useStore } from '../etcode/state/store';
import { Glow, type Mood, useGlow } from '../Glow';
import type { UI } from '../glyphs';
import { tr } from '../i18n';
import { Icon } from '../icons';
import { speechSupported, useListen } from '../listen';
import { PhoneButton } from '../PersonalSheet';
import { alarmSupported, hush, say } from '../phone';
import { sayLive, splitCommands } from '../predlozi';
import { Pressable } from '../press';
import { C, F, sheet } from '../theme';
import { toast } from '../toast';
import { CHIPS, type ToolId } from '../ToolSheet';
import { Rise } from '../motion';
import { Turn } from '../Turn';
import { Card, Chip, EDGE, Lime, s } from '../ui';

export type Line = { id: number; me: boolean; text: string; /** Odgovor sa podacima o zdravlju. Ne šalje se AI-ju na internetu. */ own?: boolean };
/** Šta treba uraditi čim se kartica otvori: slušati, ili samo upisati tekst. Tekst iz veze se nikad ne šalje sam. */
export type Ask = { n: number; mic?: boolean; text?: string; /** Samo prozor sa widgeta, koji niko osim widgeta ne može da otvori. */ send?: boolean } | null;
const EXAMPLES = ['Šta imam danas', 'Kakvo je vreme sutra', 'Dodaj sutra u 18h trening', 'Probudi me sutra u 7'];

type Props = {
  lines: Line[]; clear: () => void; push: (me: boolean, text: string) => void; /** Briše poruke od ove do kraja. */ cut: (id: number) => void;
  run: (text: string, /** Deo odgovora koji je upravo stigao. */ onText: (piece: string) => void, stop: AbortSignal) => Promise<string>; /** Pokreće radnju koju je AI predložio. */ act: (command: string) => Promise<string>;
  /** Predlozi prema današnjem danu. */ ideas: string[]; signedIn: boolean; account: () => void; personal: () => void; etcode: () => void; plus: boolean; tool: (t: ToolId | 'cilj') => void; /** Preostalo poruka danas. */ left: number | null;
  name: string; now: Date; motion: boolean; /** Boja sjaja, null je plavo-ljubičast. */ glow: string | null; ask: Ask; asked: () => void; top: number; /** Prostor koji uzima donja traka. */ navSpace: number; typing: boolean;
  /** Mali prozor koji otvara widget: samo polje, dugmad i odgovor, preko početnog ekrana. */ panel?: { open: () => void; close: () => void };
};
export function Assistant(p: Props) {
  const { lines, push, ideas, signedIn, plus, left } = p;
  const [draft, setDraft] = useState(''), [busy, setBusy] = useState(false), [live, setLive] = useState(''), [more, setMore] = useState(false), [picked, setPicked] = useState(0), [reading, setReading] = useState(0), [again, setAgain] = useState<string | null>(null);
  const list = useRef<ComponentRef<typeof ScrollView>>(null), field = useRef<ComponentRef<typeof TextInput>>(null), stop = useRef<AbortController | null>(null), end = useRef(true), [far, setFar] = useState(false), old = useRef(lines.at(-1)?.id ?? 0), streamed = useRef(0), gone = useRef(false);
  useEffect(() => { if (signedIn) wakeAI(); }, [signedIn]);
  const has = useStore(v => v.keys[v.settings.provider]), phone = useStore(v => v.phone), day = useStore(v => v.settings.day || v.settings.provider === 'phone');

  const send = async (text: string, loud: boolean) => {
    if (!text.trim() || busy) return;
    const ctl = new AbortController(); let got = ''; stop.current = ctl; gone.current = false; end.current = true; hush(); setMore(false); setPicked(0);
    push(true, text.trim()); setBusy(true);
    const halted = new Promise<string>(done => ctl.signal.addEventListener('abort', () => done(sayLive(got) || tr('Zaustavljeno.')), { once: true }));
    const answer = await Promise.race([p.run(text, t => { if (ctl.signal.aborted) return; got += t; setLive(got); }, ctl.signal).catch(() => tr('Nije uspelo. Pokušaj ponovo.')), halted]);
    streamed.current = got ? Date.now() : 0; if (!gone.current) push(false, answer); setLive(''); setBusy(false);
    if (loud && !ctl.signal.aborted) void say(splitCommands(answer).say); // na kucanu komandu ne odgovara glasom
    else if (!ctl.signal.aborted) success();
  };
  const mic = useListen(t => send(t, true), why => push(false, why));
  const listen = () => { hush(); setReading(0); Keyboard.dismiss(); void mic.start(); };
  const typed = () => { if (!draft.trim() || busy) return; if (Platform.OS === 'ios' || p.panel) Keyboard.dismiss(); const t = draft; setDraft(''); void send(t, false); };
  // Ponavljanje čeka da stari odgovor nestane iz razgovora, da ga AI ne bi opet video.
  useEffect(() => { if (again !== null) { setAgain(null); void send(again, false); } }, [again]);
  useEffect(() => { if (!p.ask) return; const { mic: speak, text, send: now } = p.ask; p.asked(); if (speak && speechSupported) listen(); else if (text && now) void send(text, false); else { if (text) setDraft(text); setTimeout(() => field.current?.focus(), 350); } }, [p.ask]);
  useEffect(() => () => hush(), []);

  const mood: Mood = mic.on ? 'slusa' : live ? 'pise' : busy ? 'misli' : 'mir', g = useGlow(mood, p.motion, mic.level);
  const tall = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(tall, { toValue: mic.on ? 1 : 0, duration: 260, useNativeDriver: false }).start(); }, [mic.on, tall]);

  const tries = [...(has ? ideas : []), ...EXAMPLES.slice(0, alarmSupported ? 4 : 3).map(e => tr(e))].slice(0, 4), last = lines.at(-1);
  /** Pitanje na koje je ovo odgovor, ako sme da se ponovi. Radnja kao „dodaj trening" bi se upisala dvaput. */
  const question = (l: Line) => { const i = lines.indexOf(l), q = lines[i - 1]; return has && !busy && l === last && q?.me && !understand(q.text, new Date(), dayKey(new Date())) ? q : null; };
  const tool = (icon: keyof typeof UI, label: string, go: () => void) => <Pressable key={icon} onPress={go} style={x.act} accessibilityRole="button" accessibilityLabel={label}><Icon name={icon} size={19} color={C.soft} /></Pressable>;
  const acts = (l: Line) => {
    const text = l.me ? l.text : splitCommands(l.text).say, q = l.me ? null : question(l);
    return <View style={[x.acts, l.me && { alignSelf: 'flex-end' }]}>
      {tool('kopiraj', tr('Kopiraj'), () => { Clipboard.setStringAsync(text).then(() => toast(tr('Kopirano'))).catch(() => {}); })}
      {l.me ? tool('izmeni', tr('Izmeni'), () => { setDraft(l.text); setPicked(0); field.current?.focus(); }) : <>
        {tool(reading === l.id ? 'stani' : 'zvuk', reading === l.id ? tr('Prestani da čitaš') : tr('Pročitaj naglas'), () => { if (reading === l.id) { hush(); return setReading(0); } setReading(l.id); void say(text, () => setReading(r => (r === l.id ? 0 : r))).then(ok => { if (!ok) { setReading(0); toast(tr('Telefon nema glas za ovaj jezik. Dodaj ga u podešavanjima, pod Glas.')); } }); })}
        {tool('podeli', tr('Podeli'), () => { Share.share({ message: text }).catch(() => {}); })}
        {q && tool('ponovi', tr('Odgovori ponovo'), () => { p.cut(q.id); setAgain(q.text); })}</>}</View>;
  };
  const extra = <><Card><Text style={s.title}>{tr('AI alati')}</Text><Text style={s.text}>{plus ? tr('Za ciljeve, plan nedelje, pisanje, sažimanje i prevod.') : tr('Za ciljeve, plan nedelje, pisanje, sažimanje i prevod, uz plan Pro.')}</Text><View style={x.wrap}>{CHIPS.map(([k, l]) => <Chip key={k} raised label={tr(l)} on={false} onPress={() => p.tool(k)} />)}</View></Card>
    <Pressable onPress={p.etcode} style={x.plus} accessibilityRole="button"><Icon name="etcode" /><View style={{ flex: 1 }}><Text style={s.title}>Etcode</Text><Text style={s.text}>{plus ? tr('AI za kod i projekte') : tr('AI za kod i projekte, uz plan Pro')}</Text></View><Icon name="strelica" /></Pressable></>;

  const shown = p.panel ? lines.filter(l => l.id > old.current) : lines; // prozor pokazuje samo ono što je u njemu pitano, a ceo razgovor je u aplikaciji
  return (
    <View style={p.panel ? x.sheet : { flex: 1 }}>
      <Glow g={g} h={p.typing || p.panel ? 90 : p.navSpace + 70} accent={p.glow} strong={C.dark ? 0.42 : 0.5} />
      {p.panel ? <View style={x.small}><Text style={x.smallText} accessibilityRole="header">{tr('Asistent')}</Text>
        <Pressable onPress={p.panel.open} style={x.you} accessibilityRole="button"><Text style={x.youText}>{tr('Otvori aplikaciju')}</Text></Pressable>
        <Pressable onPress={p.panel.close} style={x.round} accessibilityRole="button" accessibilityLabel={tr('Zatvori')}><Icon name="zatvori" size={20} /></Pressable></View>
      : <View style={[x.top, { paddingTop: p.top }]}><Text style={x.big} accessibilityRole="header">{tr('Asistent')}</Text>
        {lines.length > 0 && <Pressable onPress={() => { gone.current = true; stop.current?.abort(); mic.cancel(); hush(); setReading(0); p.clear(); }} style={x.round} accessibilityRole="button" accessibilityLabel={tr('Novi razgovor')}><Icon name="novi" size={20} /></Pressable>}
        <Pressable onPress={p.personal} style={x.you} accessibilityRole="button"><Icon name="nalog" size={18} /><Text style={x.youText}>{tr('Tvoj AI')}</Text></Pressable></View>}

      <ScrollView ref={list} style={p.panel ? { flexGrow: 0, flexShrink: 1 } : { flex: 1 }} contentContainerStyle={p.panel ? x.short : x.list} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" scrollEventThrottle={64}
        onScroll={e => { const { contentOffset: o, contentSize: c, layoutMeasurement: m } = e.nativeEvent, away = c.height - m.height - o.y; end.current = away < 60; if (far !== away > 240) setFar(away > 240); }}
        onLayout={() => { if (lines.length && end.current) list.current?.scrollToEnd({ animated: false }); }} onContentSizeChange={() => { if (lines.length && end.current) list.current?.scrollToEnd({ animated: !!old.current && !live }); }}>
        {p.panel && !shown.length && !busy && <View style={x.ideas}>{tries.map(e => <Chip key={e} raised label={e} on={false} onPress={() => { Keyboard.dismiss(); void send(e, false); }} />)}</View>}
        {!p.panel && !lines.length && !busy && <Turn from={0} y={14} ms={360}>
          <Text style={x.hello}>{tr(greeting[slotFor(p.now)])}{p.name.trim() ? `, ${p.name.trim()}` : ''}</Text><Text style={x.what}>{tr('Šta ti treba?')}</Text>
          <View style={{ gap: 8, marginTop: 20 }}>{tries.map(e => <Rise key={e}><Pressable onPress={() => send(e, false)} style={x.example} accessibilityRole="button"><Text style={[s.itemText, { flex: 1 }]}>{e}</Text><Icon name="strelica" size={18} color={C.soft} /></Pressable></Rise>)}</View>
          {!has && <Card><Text style={s.title}>{tr('Uključi lični AI')}</Text><Text style={s.text}>{tr('Komande rade i bez njega. Sa njim možeš da pitaš bilo šta, a predlozi se prave prema tvom danu. Ne treba ti nikakav ključ.')}</Text>
            {!signedIn && <View style={x.wrap}><Lime label={tr('Prijavi se')} onPress={p.account} /></View>}{phone !== 'none' && <PhoneButton />}</Card>}
          {has && !day && <Card><Text style={s.title}>{tr('Da te bolje upozna')}</Text><Text style={s.text}>{tr('Dozvoli da zna vreme, kalendar i obaveze, i reci mu nešto o sebi.')}</Text><View style={x.wrap}><Lime label={tr('Podesi')} onPress={p.personal} /></View></Card>}
          {extra}</Turn>}
        {shown.map(l => {
          const fresh = l.id > old.current && (l.me || Date.now() - streamed.current > 400);
          return <Turn key={l.id} from={0} y={fresh ? 18 : 0} ms={260}><Pressable still onPress={() => setPicked(picked === l.id ? 0 : l.id)} style={[x.line, l.me ? x.me : x.it]} accessibilityHint={tr('Prikazuje dugmad za poruku')}>{l.me ? <Text style={[x.lineText, { color: C.ink }]}>{l.text}</Text> : <Said text={l.text} act={p.act} />}</Pressable>
            {(picked === l.id || (!l.me && l === last && !busy)) && acts(l)}</Turn>;
        })}
        {!!sayLive(live) && <View style={[x.line, x.it]}><Text style={x.lineText}>{sayLive(live)}</Text></View>}
        {busy && !sayLive(live) && <Dots motion={p.motion} />}
        {has && shown.length > 0 && !busy && <Text style={x.fine}>{tr('AI može da pogreši. Važne stvari proveri.')}</Text>}
      </ScrollView>
      {far && lines.length > 0 && <View style={x.downAt} pointerEvents="box-none"><Pressable onPress={() => { end.current = true; list.current?.scrollToEnd({ animated: true }); }} style={x.down} accessibilityRole="button" accessibilityLabel={tr('Na kraj razgovora')}><Icon name="dole" /></Pressable></View>}

      <View style={{ paddingHorizontal: 14, paddingBottom: p.panel ? 14 : p.typing ? 10 : p.navSpace }}>
        {!has && shown.length > 0 && !p.typing && !mic.on && <View style={x.offer}><Text style={[s.text, { flex: 1, marginTop: 0 }]}>{tr('Uključi lični AI')}</Text><Lime label={signedIn ? tr('Podesi') : tr('Prijavi se')} onPress={signedIn ? p.personal : p.account} /></View>}
        {more && !mic.on && <Turn from={0} y={12} ms={180} style={x.panel}>{CHIPS.map(([k, l]) => <Chip key={k} raised label={tr(l)} on={false} onPress={() => { setMore(false); p.tool(k); }} />)}<Chip raised label="Etcode" on={false} onPress={p.etcode} /></Turn>}
        <Animated.View style={[x.box, { minHeight: tall.interpolate({ inputRange: [0, 1], outputRange: [112, 212] }) }]}>
          <Glow g={g} h={62} accent={p.glow} style={{ height: 210 }} />
          {mic.on ? <><Text style={x.heard} accessibilityLiveRegion="polite" numberOfLines={4}>{mic.heard || tr('Slušam')}</Text>
            <View style={[x.tools, { justifyContent: 'center', gap: 20 }]}><Pressable onPress={mic.cancel} style={x.btn} accessibilityRole="button" accessibilityLabel={tr('Otkaži')}><Icon name="zatvori" /></Pressable>
              <Pressable onPress={() => void mic.start()} style={[x.btn, x.big2]} accessibilityRole="button" accessibilityLabel={tr('Prestani da slušaš')}><Icon name="stani" size={30} color={C.ink} /></Pressable><View style={{ width: 46 }} /></View></>
          : <><TextInput ref={field} style={x.input} value={draft} onChangeText={setDraft} onSubmitEditing={typed} multiline {...(Platform.OS === 'web' ? { blurOnSubmit: false, onKeyPress: (e: { nativeEvent: { key: string }; preventDefault: () => void }) => { if (e.nativeEvent.key === 'Enter') { e.preventDefault(); typed(); } } } : {})} returnKeyType="send" submitBehavior={Platform.OS === 'ios' ? 'blurAndSubmit' : 'submit'} placeholder={has ? tr('Pitaj bilo šta') : tr('Ili upiši komandu')} placeholderTextColor={C.soft} accessibilityLabel={tr('Komanda')} />
            <View style={[x.tools, !!p.panel && { paddingLeft: 20 }]}>{!p.panel && <Pressable onPress={() => setMore(!more)} style={x.btn} accessibilityRole="button" accessibilityState={{ expanded: more }} accessibilityLabel={tr('AI alati')}><Icon name={more ? 'zatvori' : 'plus'} /></Pressable>}
              <Text style={x.left} numberOfLines={1}>{left !== null ? tr`Preostalo danas: ${left}` : ''}</Text>
              {busy ? <Pressable onPress={() => stop.current?.abort()} style={[x.btn, x.lime]} accessibilityRole="button" accessibilityLabel={tr('Zaustavi odgovor')}><Icon name="stani" color={C.ink} /></Pressable>
                : draft.trim() || !speechSupported ? <Pressable onPress={typed} style={[x.btn, x.lime, !draft.trim() && { opacity: 0.45 }]} accessibilityRole="button" accessibilityLabel={tr('Pošalji')}><Icon name="strelica" color={C.ink} /></Pressable>
                  : <Pressable onPress={listen} style={[x.btn, x.lime]} accessibilityRole="button" accessibilityLabel={tr('Govori')}><Icon name="asistent" color={C.ink} /></Pressable>}</View></>}
        </Animated.View>
      </View>
    </View>);
}

/** Tri tačke dok prvi deo odgovora ne stigne. */
function Dots({ motion }: { motion: boolean }) {
  const v = useRef([0, 1, 2].map(() => new Animated.Value(0.35))).current;
  useEffect(() => {
    if (!motion) return;
    const all = Animated.loop(Animated.stagger(160, v.map(d => Animated.sequence([1, 0.35].map(toValue => Animated.timing(d, { toValue, duration: 380, useNativeDriver: true }))))));
    all.start(); return () => all.stop();
  }, [motion, v]);
  return <View style={[x.line, x.it, { flexDirection: 'row', gap: 6, paddingVertical: 18 }]} accessible accessibilityLabel={tr('AI piše')}>{v.map((o, i) => <Animated.View key={i} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.text, opacity: o }} />)}</View>;
}
const x = sheet(() => ({
  sheet: { flexShrink: 1, borderRadius: 34, backgroundColor: C.ground, borderWidth: 1, borderColor: C.line, overflow: 'hidden' }, small: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingLeft: 22, paddingRight: 14, paddingTop: 14, paddingBottom: 6 }, smallText: { flex: 1, color: C.text, fontFamily: F.head, fontSize: 20 },
  short: { paddingHorizontal: 14, paddingBottom: 14 }, ideas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 6 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 18, paddingBottom: 10 }, big: { flex: 1, color: C.text, fontFamily: F.head, fontSize: 32 },
  you: { flexDirection: 'row', alignItems: 'center', gap: 7, height: 44, borderRadius: 22, paddingHorizontal: 16, backgroundColor: C.raised }, youText: { color: C.text, fontFamily: F.strong, fontSize: 15 }, round: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' },
  list: { flexGrow: 1, paddingHorizontal: 18, paddingBottom: 18 }, hello: { color: C.soft, fontFamily: F.head, fontSize: 22, marginTop: 14 }, what: { color: C.text, fontFamily: F.head, fontSize: 34, lineHeight: 40 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }, example: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, backgroundColor: C.raised, borderRadius: 26, paddingLeft: 18, paddingRight: 14, paddingVertical: 12 },
  line: { maxWidth: '88%', borderRadius: 24, paddingHorizontal: 18, paddingVertical: 12, marginTop: 10 }, me: { alignSelf: 'flex-end', backgroundColor: C.lime, borderBottomRightRadius: 8 }, it: { alignSelf: 'flex-start', backgroundColor: C.raised, borderBottomLeftRadius: 8 },
  lineText: { color: C.text, fontFamily: F.body, fontSize: 17, lineHeight: 23 }, acts: { flexDirection: 'row', marginTop: 2 }, act: { width: 44, height: 40, alignItems: 'center', justifyContent: 'center' }, fine: { color: C.soft, fontFamily: F.body, fontSize: 13, marginTop: 8 },
  plus: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 26, backgroundColor: C.raised, paddingHorizontal: 18, paddingVertical: 14, marginTop: 12 },
  downAt: { height: 0, alignItems: 'center', zIndex: 2 }, down: { position: 'absolute', bottom: 10, width: 44, height: 44, borderRadius: 22, backgroundColor: C.high, alignItems: 'center', justifyContent: 'center', boxShadow: '0px 4px 14px rgba(0,0,0,0.3)' },
  offer: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 26, backgroundColor: C.raised, paddingLeft: 18, paddingRight: 6, paddingVertical: 6, marginBottom: 8 }, panel: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, borderRadius: 26, backgroundColor: C.raised, padding: 12, marginBottom: 8 },
  box: { borderRadius: 30, backgroundColor: C.raised, borderWidth: 1, borderColor: C.line, overflow: 'hidden', justifyContent: 'space-between' },
  input: { minHeight: 52, maxHeight: 132, color: C.text, paddingHorizontal: 20, paddingTop: 15, paddingBottom: 6, fontFamily: F.body, fontSize: 17, textAlignVertical: 'top', ...(Platform.OS === 'web' ? { outlineWidth: 0 } : {}) },
  tools: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 7 }, btn: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: C.dark ? 'rgba(12,12,13,0.45)' : 'rgba(255,255,255,0.7)' }, lime: { backgroundColor: C.lime, boxShadow: EDGE },
  big2: { width: 72, height: 72, borderRadius: 36, backgroundColor: C.lime, boxShadow: EDGE }, left: { flex: 1, color: C.text, fontFamily: F.body, fontSize: 14 },
  heard: { color: C.text, fontFamily: F.head, fontSize: 24, lineHeight: 31, textAlign: 'center', paddingHorizontal: 22, paddingTop: 24 },
}));
