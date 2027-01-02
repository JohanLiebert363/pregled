// Sličice za vreme i dugmad. Iste vremenske sličice idu i u widgete (scripts/slike.mjs).
import { SvgXml } from 'react-native-svg';
import type { IconKey } from './brief';
import { C } from './theme';
import { GLYPHS, svg, UI } from './glyphs';

export const WxIcon = ({ name, size = 24, color = C.text }: { name: IconKey; size?: number; color?: string }) => <SvgXml xml={svg(GLYPHS[name], color)} width={size} height={size} />;
export const Icon = ({ name, size = 22, color = C.text }: { name: keyof typeof UI; size?: number; color?: string }) => <SvgXml xml={svg(UI[name], color)} width={size} height={size} />;
