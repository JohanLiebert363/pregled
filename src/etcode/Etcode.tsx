import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '@/components/theme';
import { IconButton, Txt } from '@/components/ui';
import { router, usePath } from '@/router';
import ChangesScreen from '@/screens/changes';
import ChatScreen from '@/screens/chat';
import ModelScreen from '@/screens/model';
import PersonalScreen from '@/screens/personal';
import ProjectScreen from '@/screens/project';
import SettingsScreen from '@/screens/settings';
import { start, useStore } from '@/state/store';

const PAGES = {
  '/project': { title: 'Pick a project', Screen: ProjectScreen },
  '/model': { title: 'AI and model', Screen: ModelScreen },
  '/changes': { title: 'Changes', Screen: ChangesScreen },
  '/settings': { title: 'Settings', Screen: SettingsScreen },
  '/personal': { title: 'About you', Screen: PersonalScreen },
};

let started = false;

/** The Etcode app, as one tab of Pregled. `navSpace` is the room that the tab bar takes. */
export function Etcode({ navSpace }: { navSpace: number }) {
  const ready = useStore((state) => state.ready);
  const path = usePath();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  useEffect(() => {
    if (started) return;
    started = true;
    void start();
  }, []);
  if (!ready) return <View style={styles.wait}><ActivityIndicator color={colors.accent} accessibilityLabel="Loading" /></View>;
  if (path === '/') return <ChatScreen navSpace={navSpace} />;
  const { title, Screen } = PAGES[path];
  return (
    <View style={[styles.fill, { paddingTop: insets.top }]}>
      <View style={styles.head}>
        <IconButton icon="back" label="Back" onPress={() => router.back()} />
        <Txt accessibilityRole="header" style={styles.title}>{title}</Txt>
      </View>
      <Screen />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  wait: { flex: 1, justifyContent: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', minHeight: 58, paddingHorizontal: 6 },
  title: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
});
