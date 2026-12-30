// Kratak prelaz pri promeni kartice: sadržaj uđe sa strane na kojoj je dugme.
import { type ReactNode, useEffect, useRef } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';
import { moves } from './motion';

/** Pokret traje samo pri pravljenju, zato mu treba `key`. */
export function Turn({ from, y = 0, ms = 240, children, style }: { /** Pomeraj na početku. 0 je bez pokreta. */ from: number; y?: number; ms?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const still = useRef((!from && !y) || !moves()).current, v = useRef(new Animated.Value(still ? 1 : 0)).current;
  useEffect(() => { if (!still) Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); }, []);
  if (still) return <Animated.View style={style}>{children}</Animated.View>;
  return <Animated.View style={[style, { opacity: v, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [y, 0] }) }] }]}>{children}</Animated.View>;
}
