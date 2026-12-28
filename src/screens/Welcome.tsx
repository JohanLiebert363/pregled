import { useState } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PHOTOS } from '../photos';
import { C, F, sheet } from '../theme';
import { Chip, Lime, Photo, Scrim } from '../ui';
import { LANGS, type Lang, tr } from '../i18n';

export function Welcome({ start, lang, pick }: { start: () => Promise<void>; lang: Lang; pick: (l: Lang) => void }) {
  const inset = useSafeAreaInsets(), [busy, setBusy] = useState(false);
  return (
    <View style={x.page}><Photo source={PHOTOS.oblacno_dan} /><Scrim top={0.1} bottom={0.94} />
      <View style={{ padding: 24, paddingBottom: inset.bottom + 28 }}>
        <View style={x.langs} accessibilityRole="tablist">{LANGS.map(([k, name]) => <Chip key={k} label={name} on={lang === k} onPress={() => pick(k)} />)}</View>
        <Text style={x.title} accessibilityRole="header">{tr('Ceo dan u jednom pogledu')}</Text>
        <Text style={x.text}>{tr('Vreme, obaveze i vesti, ujutru, popodne i uveče. Telefon će te pitati za lokaciju, kalendar i obaveštenja.')}</Text>
        <Lime wide label={busy ? tr('Pripremam pregled') : tr('Kreni')} onPress={() => { if (!busy) { setBusy(true); start().finally(() => setBusy(false)); } }} />
      </View></View>);
}
const x = sheet(() => ({
  page: { flex: 1, justifyContent: 'flex-end', backgroundColor: C.ground },
  langs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 22 },
  title: { color: C.photo, fontFamily: F.head, fontSize: 38, lineHeight: 43 }, text: { color: C.photo, fontFamily: F.body, fontSize: 16, lineHeight: 23, marginTop: 12, marginBottom: 26 },
}));
