import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PHOTOS } from '../photos';
import { Rise } from '../motion';
import { Naslov } from '../Naslov';
import { C, F, sheet } from '../theme';
import { Chip, Lime, Photo, Scrim } from '../ui';
import { LANGS, type Lang, tr } from '../i18n';

export function Welcome({ start, lang, pick }: { start: () => void; lang: Lang; pick: (l: Lang) => void }) {
  const inset = useSafeAreaInsets();
  return (
    <View style={x.page}><Photo source={PHOTOS.oblacno_dan} /><Scrim top={0.1} bottom={0.94} />
      <View style={{ padding: 24, paddingBottom: inset.bottom + 28 }}>
        <Rise y={40} style={x.langs} accessibilityRole="tablist">{LANGS.map(([k, name]) => <Chip key={k} label={name} on={lang === k} onPress={() => pick(k)} />)}</Rise>
        <Rise y={40}><Text style={x.title} accessibilityRole="header">{tr('Ceo dan u jednom pogledu')}</Text></Rise>
        <Rise y={40}><Text style={x.text}>{tr('Vreme, obaveze i vesti, ujutru, popodne i uveče. Radi odmah, bez naloga i bez podešavanja.')}</Text></Rise>
        <Rise y={40}><Lime wide label={tr('Kreni')} onPress={start} /></Rise>
      </View><Naslov top={inset.top} over /></View>);
}
const x = sheet(() => ({
  page: { flex: 1, justifyContent: 'flex-end', backgroundColor: C.ground },
  langs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 22 },
  title: { color: C.photo, fontFamily: F.head, fontSize: 38, lineHeight: 43 }, text: { color: C.photo, fontFamily: F.body, fontSize: 16, lineHeight: 23, marginTop: 12, marginBottom: 26 },
}));
