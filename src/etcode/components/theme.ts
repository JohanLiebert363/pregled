import { Platform, StyleSheet, type StyleProp, type TextStyle } from 'react-native';

import { C, F } from '../../theme';

/** Pregled's colors: neutral surfaces and one accent. `ink` is for the main button, `accent` only for what needs you. */
const colors = {
  background: C.ground, surface: C.raised, raised: C.high, line: '#38383C',
  text: C.text, quiet: C.soft, ink: C.lime, onInk: C.ink,
  accent: C.lime, onAccent: C.ink, accentSoft: '#2C300C',
  add: '#7fdc96', addBack: '#11291a', del: '#ff9f95', delBack: '#331917', danger: '#ff8f84',
};
export type Colors = typeof colors;
export const useColors = (): Colors => colors;

/** Pregled's font has one file per weight, so a weight picks the family instead. */
export function font(style: StyleProp<TextStyle>): TextStyle {
  const { fontWeight, ...rest } = StyleSheet.flatten(style) ?? {};
  return { fontFamily: Number(fontWeight ?? 400) >= 600 || fontWeight === 'bold' ? F.strong : F.body, ...rest };
}

export const mono = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'Consolas, Menlo, monospace' });
