import { Platform, StyleSheet, type StyleProp, type TextStyle } from 'react-native';

import { C, F, useTheme } from '../../theme';

/** Pregled's colors: neutral surfaces and one accent. `ink` is for the main button, `accent` only for what needs you. */
const make = () => ({
  background: C.ground, surface: C.raised, raised: C.high, line: C.dark ? '#38383C' : C.line,
  text: C.text, quiet: C.soft, ink: C.lime, onInk: C.ink,
  accent: C.accent, onAccent: C.dark ? C.ink : '#FFFFFF', accentSoft: C.dark ? `${C.lime}29` : `${C.lime}66`,
  ...(C.dark
    ? { add: '#7fdc96', addBack: '#11291a', del: '#ff9f95', delBack: '#331917', danger: '#ff8f84' }
    : { add: '#17642f', addBack: '#dcf3e2', del: '#a3271c', delBack: '#fbe1de', danger: '#b3261e' }),
});
export type Colors = ReturnType<typeof make>;
let made = -1;
let colors = make();
export function useColors(): Colors {
  const version = useTheme();
  if (made !== version) {
    colors = make();
    made = version;
  }
  return colors;
}

/** Pregled's font has one file per weight, so a weight picks the family instead. */
export function font(style: StyleProp<TextStyle>): TextStyle {
  const { fontWeight, ...rest } = StyleSheet.flatten(style) ?? {};
  return { fontFamily: Number(fontWeight ?? 400) >= 600 || fontWeight === 'bold' ? F.strong : F.body, ...rest };
}

export const mono = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'Consolas, Menlo, monospace' });
