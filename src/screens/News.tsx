import { useEffect, useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { Pressable } from '../press';
import { usePicks } from '../ai';
import { dayKey, hhmm, slotFor } from '../brief';
import { News, SourceId, SOURCES } from '../data';
import { C, F, sheet } from '../theme';
import { Chip, Heading, s } from '../ui';
import { tr } from '../i18n';

export const NewsRow = ({ n, open, why }: { n: News; open: (n: News) => void; why?: string }) => (
  <Pressable style={x.row} accessibilityRole="link" onPress={() => open(n)}>
    <View style={{ flex: 1 }}><Text style={x.title} numberOfLines={3}>{n.title}</Text>{why ? <Text style={x.why}>{why}</Text> : n.at > 0 && <Text style={s.sub}>{hhmm(n.at)}</Text>}</View>
    {n.image && <Image source={{ uri: n.image }} style={x.thumb} />}
  </Pressable>);

export function NewsScreen({ news, failed, source, setSource, open, auto }: { auto: boolean; news: News[] | null; failed: boolean; source: SourceId; setSource: (s: SourceId) => void; open: (n: News) => void }) {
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
      {news?.map(n => <NewsRow key={n.link + n.title} n={n} open={open} />)}
      {!news && <Text style={s.note}>{failed ? tr('Vesti nisu učitane. Povuci nadole da pokušaš ponovo.') : tr('Učitavam vesti.')}</Text>}
    </View>);
}
const x = sheet(() => ({
  big: { color: C.text, fontFamily: F.head, fontSize: 32, marginBottom: 14 },
  row: { flexDirection: 'row', gap: 14, backgroundColor: C.raised, borderRadius: 24, padding: 14, marginTop: 10, alignItems: 'center' },
  why: { color: C.accent, fontFamily: F.body, fontSize: 14, lineHeight: 19, marginTop: 4 },
  title: { color: C.text, fontFamily: F.strong, fontSize: 16, lineHeight: 22 }, thumb: { width: 76, height: 76, borderRadius: 16, backgroundColor: C.high },
}));
