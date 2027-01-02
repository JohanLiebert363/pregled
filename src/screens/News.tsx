import { useEffect, useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { Pressable } from '../press';
import { usePicks } from '../ai';
import { dayKey, hhmm, slotFor } from '../brief';
import { News, SourceId, SOURCES } from '../data';
import { C, F, sheet } from '../theme';
import { TextInput } from '../TextInput';
import { Icon } from '../icons';
import { Rise, Waiting } from '../motion';
import { Chip, Heading, Lime, s } from '../ui';
import { plural, tr } from '../i18n';

export const NewsRow = ({ n, open, why }: { n: News; open: (n: News) => void; why?: string }) => (
  <Rise><Pressable style={x.row} accessibilityRole="link" onPress={() => open(n)}>
    <View style={{ flex: 1 }}><Text style={x.title} numberOfLines={3}>{n.title}</Text>{why ? <Text style={x.why}>{why}</Text> : n.at > 0 && <Text style={s.sub}>{hhmm(n.at)}</Text>}</View>
    {n.image && <Image source={{ uri: n.image }} style={x.thumb} />}
  </Pressable></Rise>);

export function NewsScreen({ news, failed, source, setSource, open, auto, words, setWords, hidden }: { /** Vesti sa ovim rečima se ne vide. */ words: string[]; setWords: (f: (l: string[]) => string[]) => void; hidden: number; auto: boolean; news: News[] | null; failed: boolean; source: SourceId; setSource: (s: SourceId) => void; open: (n: News) => void }) {
  const now = new Date(), top = (news ?? []).slice(0, 30);
  const { picks } = usePicks(`${source} ${dayKey(now)} ${slotFor(now)}`, top.map(n => n.title), auto);
  // Izbor se čuva uz naslove za koje je napravljen, jer se lista u međuvremenu menja.
  const [kept, setKept] = useState<{ key: string; list: { n: News; why: string }[] }>({ key: '', list: [] }), key = `${source} ${picks.map(p => `${p.i}${p.why}`).join()}`;
  useEffect(() => { if (key !== kept.key) setKept({ key, list: picks.flatMap(p => (top[p.i] ? [{ n: top[p.i], why: p.why }] : [])) }); }, [key]);
  return (
    <View style={{ paddingHorizontal: 18 }}>
      <Text style={x.big} accessibilityRole="header">{tr('Vesti')}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 6 }}>
        {(Object.keys(SOURCES) as SourceId[]).map(id => <Chip key={id} label={SOURCES[id].name} on={id === source} onPress={() => setSource(id)} />)}</ScrollView>
      {kept.list.length > 0 && <><Heading title={tr('Za tebe')} />{kept.list.map(p => <NewsRow key={`za${p.n.link}`} n={p.n} why={p.why} open={open} />)}<Heading title={tr('Sve vesti')} /></>}
      {news?.map(n => <NewsRow key={source + n.link + n.title} n={n} open={open} />)}
      {news?.length === 0 && hidden > 0 && <Text style={s.note}>{tr('Sve vesti su sakrivene rečima ispod.')}</Text>}
      <Hide words={words} set={setWords} hidden={hidden} />
      {!news && !failed && <Waiting rows={4} style={[x.row, { height: 104 }]} />}
      {!news && <Text style={s.note}>{failed ? tr('Vesti nisu učitane. Povuci nadole da pokušaš ponovo.') : tr('Učitavam vesti.')}</Text>}
    </View>);
}
/** Reči koje sklanjaju vest. Ostaju na telefonu. */
function Hide({ words, set, hidden }: { words: string[]; set: (f: (l: string[]) => string[]) => void; hidden: number }) {
  const [text, setText] = useState('');
  const add = () => { const w = text.trim().slice(0, 40); if (w.length < 2) return; set(l => (l.length >= 40 || l.some(q => q.toLowerCase() === w.toLowerCase()) ? l : [...l, w])); setText(''); };
  return <View style={{ marginTop: 28 }}><Heading title={tr('Ne prikazuj vesti o')} />
    <View style={x.add}><TextInput style={x.input} value={text} onChangeText={setText} placeholder={tr('Reč, na primer fudbal')} placeholderTextColor={C.soft} accessibilityLabel={tr('Reč koju ne želiš u vestima')} maxLength={40} returnKeyType="done" onSubmitEditing={add} /><Lime label={tr('Sakrij')} onPress={add} /></View>
    {words.length > 0 && <View style={x.words}>{words.map(w => <Pressable key={w} style={x.word} onPress={() => set(l => l.filter(q => q !== w))} accessibilityRole="button" accessibilityLabel={tr`Ponovo prikazuj: ${w}`}><Text style={x.wordText}>{w}</Text><Icon name="zatvori" size={16} /></Pressable>)}</View>}
    {hidden > 0 && <Text style={s.note}>{tr`Sakriveno: ${plural(hidden, 'vest', 'vesti', 'vesti')}.`}</Text>}</View>;
}
const x = sheet(() => ({
  add: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 }, input: { flex: 1, minWidth: 0, backgroundColor: C.raised, color: C.text, fontFamily: F.body, fontSize: 17, borderRadius: 24, paddingHorizontal: 18, height: 50 },
  words: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }, word: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, borderRadius: 22, backgroundColor: C.raised, paddingHorizontal: 16 }, wordText: { color: C.text, fontFamily: F.body, fontSize: 15 },
  big: { color: C.text, fontFamily: F.head, fontSize: 32, marginBottom: 14 },
  row: { flexDirection: 'row', gap: 14, backgroundColor: C.raised, borderRadius: 24, padding: 14, marginTop: 10, alignItems: 'center' },
  why: { color: C.accent, fontFamily: F.body, fontSize: 14, lineHeight: 19, marginTop: 4 },
  title: { color: C.text, fontFamily: F.strong, fontSize: 16, lineHeight: 22 }, thumb: { width: 76, height: 76, borderRadius: 16, backgroundColor: C.high },
}));
