import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PHOTOS } from '../photos';
import { C, F } from '../theme';
import { Lime, Scrim } from '../ui';

export function Welcome({ start }: { start: () => Promise<void> }) {
  const inset = useSafeAreaInsets(), [busy, setBusy] = useState(false);
  return (
    <View style={x.page}><Image source={PHOTOS.oblacno_dan} style={x.photo} resizeMode="cover" /><Scrim top={0.1} bottom={0.94} />
      <View style={{ padding: 24, paddingBottom: inset.bottom + 28 }}>
        <Text style={x.title} accessibilityRole="header">Ceo dan u jednom pogledu</Text>
        <Text style={x.text}>Vreme, obaveze i vesti, ujutru, popodne i uveče. Telefon će te pitati za lokaciju, kalendar i obaveštenja.</Text>
        <Lime wide label={busy ? 'Pripremam pregled' : 'Kreni'} onPress={() => { if (!busy) { setBusy(true); start().finally(() => setBusy(false)); } }} />
      </View></View>);
}
const x = StyleSheet.create({
  page: { flex: 1, justifyContent: 'flex-end', backgroundColor: C.ground }, photo: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' },
  title: { color: C.text, fontFamily: F.head, fontSize: 38, lineHeight: 43 }, text: { color: C.text, fontFamily: F.body, fontSize: 16, lineHeight: 23, marginTop: 12, marginBottom: 26 },
});
