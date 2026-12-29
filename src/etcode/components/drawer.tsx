import { router } from '@/router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Alert, Animated, FlatList, Modal, Platform, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { Pressable } from '../../press';
import { F } from '../../theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { deleteChat, isPlain, newPlainChat, openChat, renameChat, useStore, type ChatMeta } from '@/state/store';
import { useColors } from './theme';
import { Button, Icon, IconButton, Txt } from './ui';

export function confirm(title: string, message: string, action: string, onYes: () => void): void {
  if (Platform.OS === 'web') {
    onYes();
    return;
  }
  Alert.alert(title, message, [{ text: 'Cancel', style: 'cancel' }, { text: action, style: 'destructive', onPress: onYes }]);
}

function Row({ chat, current, close }: { chat: ChatMeta; current: boolean; close: () => void }) {
  const colors = useColors();
  const [name, setName] = useState<string | null>(null);
  const save = () => {
    if (name !== null) void renameChat(chat.id, name);
    setName(null);
  };
  return (
    <View style={[styles.row, current && { backgroundColor: colors.raised }]}>
      {name === null ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: current }}
          style={({ pressed }) => [styles.rowText, { opacity: pressed ? 0.6 : 1 }]}
          onPress={() => {
            close();
            void openChat(chat.id);
          }}>
          <Txt numberOfLines={1} style={current && styles.current}>{chat.title}</Txt>
          <Txt quiet numberOfLines={1} style={styles.repo}>{chat.repo || 'Chat'}</Txt>
        </Pressable>
      ) : (
        <TextInput autoFocus accessibilityLabel="Chat name" value={name} onChangeText={setName} onSubmitEditing={save} onBlur={save} style={[styles.fill, styles.rename, { color: colors.text, borderColor: colors.accent }]} />
      )}
      {current && name === null && <IconButton icon="rename" label="Rename chat" size={17} color={colors.quiet} onPress={() => setName(chat.title)} />}
      {current && name === null && (
        <IconButton icon="trash" label="Delete chat" size={17} color={colors.quiet} onPress={() => confirm('Delete this chat?', isPlain(chat) ? 'You cannot get it back.' : 'Changes that you have not sent to GitHub are lost.', 'Delete', () => void deleteChat(chat.id))} />
      )}
    </View>
  );
}

/** 0 is closed, 1 is open. Stays on screen until it has slid out. */
function useSlide(visible: boolean) {
  const [progress] = useState(() => new Animated.Value(0));
  const [mounted, setMounted] = useState(visible);
  const [reduced, setReduced] = useState(false);
  if (visible && !mounted) setMounted(true);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced).catch(() => {});
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => listener.remove();
  }, []);
  useEffect(() => {
    const toValue = visible ? 1 : 0;
    const useNativeDriver = Platform.OS !== 'web';
    const motion = reduced
      ? Animated.timing(progress, { toValue, duration: 150, useNativeDriver })
      : Animated.spring(progress, { toValue, stiffness: 420, damping: 41, mass: 1, overshootClamping: true, useNativeDriver });
    motion.start(({ finished }) => {
      if (finished && !visible) setMounted(false);
    });
  }, [visible, reduced, progress]);
  return { progress, mounted, reduced };
}

export function Drawer({ visible, close }: { visible: boolean; close: () => void }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const chats = useStore((state) => state.chats);
  const currentId = useStore((state) => state.chat?.id);
  const [query, setQuery] = useState('');
  const { progress, mounted, reduced } = useSlide(visible);
  const width = Math.min(window.width * 0.86, 380);
  const wanted = query.trim().toLowerCase();
  const shown = wanted ? chats.filter((chat) => `${chat.title} ${chat.repo}`.toLowerCase().includes(wanted)) : chats;
  const go = (path: '/project' | '/settings' | '/personal') => {
    close();
    router.push(path);
  };
  const motion = reduced ? { opacity: progress } : { transform: [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [-width, 0] }) }] };
  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={close} statusBarTranslucent navigationBarTranslucent>
      <View style={styles.fill} pointerEvents={visible ? 'auto' : 'none'}>
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: progress }]}>
          <Pressable accessibilityLabel="Close menu" accessibilityRole="button" still onPress={close} style={styles.shade} />
        </Animated.View>
        <Animated.View style={[styles.panel, motion, { width, backgroundColor: colors.background, borderColor: colors.line, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 8, paddingLeft: insets.left + 12 }]}>
          <View style={styles.top}>
            <Txt accessibilityRole="header" style={styles.brand}>Etcode</Txt>
            <IconButton icon="close" label="Close menu" size={18} color={colors.quiet} onPress={close} />
          </View>
          <Button title="New chat" icon="compose" onPress={() => { close(); void newPlainChat(); }} />
          <Button kind="plain" title="Open a GitHub project" onPress={() => go('/project')} />
          <View style={[styles.search, { backgroundColor: colors.surface }]}>
            <Icon name="search" size={17} color={colors.quiet} />
            <TextInput accessibilityLabel="Search chats" value={query} onChangeText={setQuery} placeholder="Search chats" placeholderTextColor={colors.quiet} autoCorrect={false} style={[styles.searchText, { color: colors.text }]} />
          </View>
          <FlatList
            style={styles.fill}
            contentContainerStyle={styles.list}
            data={shown}
            keyboardShouldPersistTaps="handled"
            keyExtractor={(chat) => chat.id}
            renderItem={({ item }) => <Row chat={item} current={item.id === currentId} close={close} />}
            ListEmptyComponent={<Txt quiet style={styles.empty}>{wanted ? 'No chat matches.' : 'Your chats show up here.'}</Txt>}
          />
          <Pressable accessibilityRole="button" accessibilityLabel="About you" onPress={() => go('/personal')} style={({ pressed }) => [styles.settings, styles.about, pressed && { backgroundColor: colors.surface }]}>
            <Icon name="person" size={20} color={colors.quiet} />
            <Txt>About you</Txt>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Settings" onPress={() => go('/settings')} style={({ pressed }) => [styles.settings, pressed && { backgroundColor: colors.surface }]}>
            <Icon name="settings" size={20} color={colors.quiet} />
            <Txt>Settings</Txt>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  panel: { position: 'absolute', top: 0, bottom: 0, left: 0, paddingRight: 12, gap: 12, borderRightWidth: StyleSheet.hairlineWidth },
  shade: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 8 },
  brand: { fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.6 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 44, borderRadius: 14, paddingHorizontal: 13 },
  searchText: { flex: 1, fontFamily: F.body, fontSize: 16, minHeight: 44 },
  list: { gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, paddingLeft: 12, minHeight: 60 },
  rowText: { flex: 1, minHeight: 60, justifyContent: 'center', paddingRight: 8 },
  current: { fontWeight: '600' },
  repo: { fontSize: 13, lineHeight: 18 },
  rename: { fontFamily: F.body, fontSize: 16, borderBottomWidth: 2, minHeight: 44, marginRight: 12 },
  empty: { padding: 12 },
  about: { marginBottom: -12 },
  settings: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, borderRadius: 14, paddingHorizontal: 12 },
});
