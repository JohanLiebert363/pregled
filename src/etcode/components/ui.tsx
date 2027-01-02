import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Children, type ReactNode } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View, type StyleProp, type TextProps, type ViewStyle } from 'react-native';
import { Pressable } from '../../press';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tick } from './haptics';
import { font, useColors } from './theme';

const ICONS = {
  back: { ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' },
  menu: { ios: 'line.3.horizontal', android: 'menu', web: 'menu' },
  compose: { ios: 'square.and.pencil', android: 'edit_square', web: 'edit_square' },
  send: { ios: 'arrow.up', android: 'arrow_upward', web: 'arrow_upward' },
  stop: { ios: 'stop.fill', android: 'stop', web: 'stop' },
  close: { ios: 'xmark', android: 'close', web: 'close' },
  copy: { ios: 'doc.on.doc', android: 'content_copy', web: 'content_copy' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  trash: { ios: 'trash', android: 'delete', web: 'delete' },
  rename: { ios: 'pencil', android: 'edit', web: 'edit' },
  settings: { ios: 'gearshape', android: 'settings', web: 'settings' },
  person: { ios: 'person', android: 'person', web: 'person' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  down: { ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' },
  next: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  lock: { ios: 'lock', android: 'lock', web: 'lock' },
} satisfies Record<string, SymbolViewProps['name']>;
export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 21, color }: { name: IconName; size?: number; color?: string }) {
  const colors = useColors();
  return <SymbolView name={ICONS[name]} size={size} tintColor={color ?? colors.text} />;
}

export function Txt({ style, quiet, ...props }: TextProps & { quiet?: boolean }) {
  const colors = useColors();
  return <Text {...props} style={font([{ color: quiet ? colors.quiet : colors.text, fontSize: quiet ? 14 : 16, lineHeight: quiet ? 20 : 24 }, style])} />;
}

/**
 * Scroll settings for every screen with a title bar. On iOS 26 and later that bar is see-through and lies on top of the
 * screen, so the scroll view has to be the screen's outermost view and make room for it.
 */
export function usePage() {
  const insets = useSafeAreaInsets();
  return {
    contentInsetAdjustmentBehavior: 'automatic',
    automaticallyAdjustKeyboardInsets: true,
    keyboardShouldPersistTaps: 'handled',
    contentContainerStyle: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 28 + (Platform.OS === 'ios' ? 0 : insets.bottom) },
  } as const;
}

export function IconButton({ icon, label, onPress, disabled, color, size }: { icon: IconName; label: string; onPress: () => void; disabled?: boolean; color?: string; size?: number }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.iconButton, { opacity: pressed ? 0.5 : 1, transform: [{ scale: pressed ? 0.92 : 1 }] }]}>
      <Icon name={icon} color={color} size={size} />
    </Pressable>
  );
}

export function Button({ title, label, icon, onPress, kind = 'primary', small, disabled, busy, style }: { title: string; /** For screen readers, when the title alone is not clear. */ label?: string; icon?: IconName; onPress: () => void; kind?: 'primary' | 'accent' | 'plain' | 'danger'; small?: boolean; disabled?: boolean; busy?: boolean; style?: StyleProp<ViewStyle> }) {
  const colors = useColors();
  const off = disabled || busy;
  const [backgroundColor, color] = {
    primary: [colors.ink, colors.onInk],
    accent: [colors.accent, colors.onAccent],
    plain: [colors.raised, colors.text],
    danger: [colors.delBack, colors.danger],
  }[kind];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? title}
      accessibilityState={{ disabled: off, busy }}
      disabled={off}
      hitSlop={small ? 5 : 0}
      onPress={onPress}
      style={({ pressed }) => [styles.button, small && styles.small, { backgroundColor, opacity: off ? 0.45 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.975 : 1 }] }, style]}>
      {busy ? <ActivityIndicator color={color} /> : (
        <>
          {!!icon && <Icon name={icon} size={18} color={color} />}
          <Text style={font([styles.buttonText, small && styles.smallText, { color }])}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

/** A row of choices where one is on. */
export function Choice<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (value: T) => void }) {
  const colors = useColors();
  return (
    <View accessibilityRole="radiogroup" style={[styles.choice, { backgroundColor: colors.surface }]}>
      {options.map((option) => {
        const on = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => {
              if (!on) tick();
              onChange(option.value);
            }}
            style={({ pressed }) => [styles.choiceItem, { backgroundColor: on ? colors.raised : undefined, opacity: pressed ? 0.7 : 1 }]}>
            <Text numberOfLines={1} style={font({ color: on ? colors.text : colors.quiet, fontSize: 15, fontWeight: on ? '600' : '500' })}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Label({ children }: { children: string }) {
  return <Txt accessibilityRole="header" quiet style={styles.label}>{children}</Txt>;
}

/** Rows that belong together, with thin lines between them. */
export function Group({ children }: { children: ReactNode }) {
  const colors = useColors();
  return (
    <View style={[styles.group, { backgroundColor: colors.surface }]}>
      {Children.toArray(children).map((child, index) => (
        <View key={index} style={[styles.groupRow, index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.line }]}>{child}</View>
      ))}
    </View>
  );
}

export function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Label>{title}</Label>
      {children}
      {!!note && <Txt quiet style={styles.note}>{note}</Txt>}
    </View>
  );
}

const styles = StyleSheet.create({
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  button: { flexDirection: 'row', gap: 8, minHeight: 50, borderRadius: 16, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 16, fontWeight: '600', letterSpacing: -0.2 },
  small: { minHeight: 36, borderRadius: 18, paddingHorizontal: 14 },
  smallText: { fontSize: 14, letterSpacing: 0 },
  choice: { flexDirection: 'row', borderRadius: 14, padding: 3 },
  choiceItem: { flex: 1, minHeight: 44, paddingHorizontal: 4, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '600', paddingHorizontal: 4 },
  group: { borderRadius: 18, paddingLeft: 16, overflow: 'hidden' },
  groupRow: { paddingRight: 16, paddingVertical: 10 },
  section: { gap: 9, marginBottom: 30 },
  note: { fontSize: 13, lineHeight: 19, paddingHorizontal: 4 },
});
