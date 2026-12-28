import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { hhmm } from '../brief';
import { News, SourceId, SOURCES } from '../data';
import { C, F, sheet } from '../theme';
import { Chip, s } from '../ui';
import { tr } from '../i18n';

export const NewsRow = ({ n, open }: { n: News; open: (n: News) => void }) => (
  <Pressable style={x.row} accessibilityRole="link" onPress={() => open(n)}>
    <View style={{ flex: 1 }}><Text style={x.title} numberOfLines={3}>{n.title}</Text>{n.at > 0 && <Text style={s.sub}>{hhmm(n.at)}</Text>}</View>
    {n.image && <Image source={{ uri: n.image }} style={x.thumb} />}
  </Pressable>);

export function NewsScreen({ news, failed, source, setSource, open }: { news: News[] | null; failed: boolean; source: SourceId; setSource: (s: SourceId) => void; open: (n: News) => void }) {
  return (
    <View style={{ paddingHorizontal: 18 }}>
      <Text style={x.big} accessibilityRole="header">{tr('Vesti')}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 6 }}>
        {(Object.keys(SOURCES) as SourceId[]).map(id => <Chip key={id} label={SOURCES[id].name} on={id === source} onPress={() => setSource(id)} />)}</ScrollView>
      {news?.map(n => <NewsRow key={n.link + n.title} n={n} open={open} />)}
      {!news && <Text style={s.note}>{failed ? tr('Vesti nisu učitane. Povuci nadole da pokušaš ponovo.') : tr('Učitavam vesti.')}</Text>}
    </View>);
}
const x = sheet(() => ({
  big: { color: C.text, fontFamily: F.head, fontSize: 32, marginBottom: 14 },
  row: { flexDirection: 'row', gap: 14, backgroundColor: C.raised, borderRadius: 24, padding: 14, marginTop: 10, alignItems: 'center' },
  title: { color: C.text, fontFamily: F.strong, fontSize: 16, lineHeight: 22 }, thumb: { width: 76, height: 76, borderRadius: 16, backgroundColor: C.high },
}));
