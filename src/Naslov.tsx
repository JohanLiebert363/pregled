import { Text, View } from 'react-native';
import { C, F } from './theme';

/** Visina reda sa imenom aplikacije, bez statusne trake. Ekrani za toliko počinju niže. */
export const NASLOV = 42;

/** Ime aplikacije, uvek na vrhu, na svakoj kartici. `over`: stoji preko fotografije, pa nema podlogu. */
export function Naslov({ top, over }: { top: number; over: boolean }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: top + NASLOV, paddingTop: top, paddingHorizontal: 18, justifyContent: 'center', backgroundColor: over ? 'transparent' : C.ground }}>
      <Text importantForAccessibility="no" accessibilityElementsHidden maxFontSizeMultiplier={1.2} style={{ fontFamily: F.brand, fontSize: 25, lineHeight: 32, letterSpacing: -0.4, color: over ? C.photo : C.text }}>Pregled</Text>
    </View>);
}
