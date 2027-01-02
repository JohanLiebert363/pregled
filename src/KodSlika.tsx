// Kod je uvek crn na belom, i u tamnoj temi: čitači na kasi drugačije ne vide.
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { tr } from './i18n';
import { barcode, barPath, qr, qrPath } from './kodovi';

export function KodSlika({ text, square }: { text: string; square?: boolean }) {
  const bar = square ? null : barcode(text), m = bar ? null : qr(text), b = bar && barPath(bar.bars); if (!b && !m) return null;
  return (
    <View style={{ backgroundColor: '#FFFFFF', borderRadius: 24, padding: m ? 20 : 24, alignItems: 'center' }} accessible accessibilityRole="image" accessibilityLabel={m ? tr('QR kod') : tr('Barkod')}>
      {b ? <Svg width="100%" height={130} viewBox={`0 0 ${b.w} 1`} preserveAspectRatio="none"><Path d={b.d} fill="#000000" /></Svg>
        : <Svg width={260} height={260} viewBox={`-1 -1 ${m!.length + 2} ${m!.length + 2}`}><Path d={qrPath(m!)} fill="#000000" /></Svg>}
    </View>);
}
