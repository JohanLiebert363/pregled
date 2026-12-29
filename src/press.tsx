// Pressable koji se pod prstom vidno utisne: smanji se, spusti i potamni, pa se vrati uz mali odskok i dodir vibracije.
import { useRef, useState } from 'react';
import { Animated, Pressable as Base, type PressableProps, type StyleProp, StyleSheet, type ViewStyle } from 'react-native';
import { tap } from './etcode/components/haptics';
import { touched } from './spread';

const Moving = Animated.createAnimatedComponent(Base);
type Props = PressableProps & { /** Bez pokreta, za pozadinu koja samo zatvara prozor. */ still?: boolean };

export function Pressable({ still, style, onPressIn, onPressOut, onPress, onLayout, ...rest }: Props) {
  const v = useRef(new Animated.Value(0)).current, [wide, setWide] = useState(false), [down, setDown] = useState(false);
  if (still || !onPress) return <Base {...rest} style={style} onPress={onPress} onPressIn={onPressIn} onPressOut={onPressOut} onLayout={onLayout} />;
  const own = typeof style === 'function', to = (a: number, b: number) => v.interpolate({ inputRange: [0, 1], outputRange: [a, b] });
  const base = StyleSheet.flatten((own ? style({ pressed: down, hovered: false } as never) : style) as StyleProp<ViewStyle>) ?? {}, full = own || typeof base.opacity !== 'number' ? 1 : base.opacity;
  return (
    <Moving {...rest} onLayout={e => { setWide(e.nativeEvent.layout.width > 240); onLayout?.(e); }}
      onPress={e => { tap(); onPress(e); }}
      onPressIn={e => { touched(e.nativeEvent.pageX, e.nativeEvent.pageY); if (own) setDown(true); Animated.timing(v, { toValue: 1, duration: 60, useNativeDriver: true }).start(); onPressIn?.(e); }}
      onPressOut={e => { if (own) setDown(false); Animated.spring(v, { toValue: 0, speed: 28, bounciness: 9, useNativeDriver: true }).start(); onPressOut?.(e); }}
      // Široki redovi se manje smanjuju, jer isti procenat na njima izgleda kao skok.
      style={[base, { opacity: to(full, full * 0.68), transform: [{ translateY: to(0, 3) }, { scale: to(1, wide ? 0.97 : 0.92) }] }]} />);
}
