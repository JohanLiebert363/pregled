import { router } from '@/router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Keyboard, KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import { Pressable } from '../../press';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Composer } from '@/components/composer';
import { Drawer } from '@/components/drawer';
import { PhoneButton } from '@/components/phone';
import { Markdown } from '@/components/markdown';
import { formatUsage, MessageView } from '@/components/message';
import { useColors } from '@/components/theme';
import { Button, Icon, IconButton, Txt } from '@/components/ui';
import { hello } from '@/core/personal.ts';
import { PROVIDERS } from '@/core/providers/index.ts';
import type { AssistantMessage, Message } from '@/core/types.ts';
import { dismissError, isPlain, modelOf, nameOf, newPlainChat, retry, setAuto, useStore } from '@/state/store';

/** The tab bar hides while you type, so the message box can sit right above the keyboard. */
export function useKeyboard(): boolean {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setShown(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setShown(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return shown;
}

function Setup() {
  const hasKey = useStore((state) => Object.values(state.keys).some(Boolean));
  const phone = useStore((state) => state.phone);
  const name = useStore(nameOf);
  const personal = useStore(({ settings }) => settings.day || !!settings.about || settings.memory.length > 0);
  return (
    <View style={styles.setup}>
      <Txt accessibilityRole="header" style={styles.title}>{hasKey ? hello(new Date().getHours(), name) : 'Set up Etcode'}</Txt>
      <Txt quiet style={styles.lead}>
        {hasKey
          ? 'What can I help with?'
          : phone !== 'none' ? 'Your phone has its own AI. It is free, works offline and keeps your messages on the phone. For harder questions and code, add an AI key.'
          : 'Add an AI key, or use Ollama on your PC for free. That is all you need. Your key stays on this phone.'}
      </Txt>
      {!hasKey && phone !== 'none' && <PhoneButton />}
      {!hasKey && <Button kind={phone !== 'none' ? 'plain' : undefined} title="Choose an AI" onPress={() => router.push('/settings')} />}
      {hasKey && !personal && <Button kind="plain" title="Tell Etcode about you" onPress={() => router.push('/personal')} />}
    </View>
  );
}

/** Newest first, for the inverted list. One usage line per question: everything the AI used until it was done. */
function toRows(messages: Message[]) {
  const rows: { key: string; message: Message; usage?: string }[] = [];
  let turn: AssistantMessage[] = [];
  messages.forEach((message, index) => {
    if (message.role === 'user') turn = [];
    if (message.role === 'assistant') turn.push(message);
    const done = message.role === 'assistant' && !message.toolCalls.length;
    rows.unshift({ key: String(index), message, usage: done ? formatUsage(turn) : undefined });
  });
  return rows;
}

export default function ChatScreen({ top, navSpace }: { top: number; navSpace: number }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [drawer, setDrawer] = useState(false);
  const typing = useKeyboard();
  const chat = useStore((state) => state.chat);
  const loading = useStore((state) => state.loadingChat);
  const truncated = useStore((state) => state.truncated);
  const running = useStore((state) => state.running);
  const status = useStore((state) => state.status);
  const live = useStore((state) => state.live);
  const error = useStore((state) => state.error);
  const auto = useStore((state) => state.auto);
  const settings = useStore((state) => state.settings);
  const hasKey = useStore((state) => Object.values(state.keys).some(Boolean));
  const plain = !chat || isPlain(chat);
  const messages = chat?.messages;
  const changed = chat ? Object.keys(chat.workspace.overlay).length : 0;
  const rows = useMemo(() => toRows(messages ?? []), [messages]);
  const last = messages?.[messages.length - 1];

  return (
    // The bottom bar already leaves room for the home indicator, which the keyboard covers.
    <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={-insets.bottom} style={[styles.fill, { backgroundColor: colors.background, paddingTop: top }]}>
      <View style={styles.bar}>
        <IconButton icon="menu" label="Chats" onPress={() => setDrawer(true)} />
        <Pressable accessibilityRole="button" accessibilityHint="Changes the AI model" onPress={() => router.push('/model')} style={({ pressed }) => [styles.barTitle, { opacity: pressed ? 0.6 : 1 }]}>
          <View style={styles.barRow}>
            <Txt numberOfLines={1} style={styles.barText}>{plain ? (rows.length ? chat!.title : 'Etcode') : chat!.repo.split('/')[1]}</Txt>
            <Icon name="down" size={13} color={colors.quiet} />
          </View>
          <Txt quiet numberOfLines={1} style={styles.barDetail}>{plain ? '' : `${chat!.workBranch ?? chat!.branch} · `}{modelOf(settings) || 'Pick a model'}</Txt>
        </Pressable>
        {!plain && (
          <Pressable accessibilityRole="button" accessibilityLabel={`Changes: ${changed} ${changed === 1 ? 'file' : 'files'}`} onPress={() => router.push('/changes')} hitSlop={4} style={({ pressed }) => [styles.badge, { backgroundColor: changed ? colors.accentSoft : colors.surface, opacity: pressed ? 0.6 : 1 }]}>
            <Txt style={[styles.badgeText, { color: changed ? colors.accent : colors.quiet }]}>{changed ? `${changed} changed` : 'Changes'}</Txt>
          </Pressable>
        )}
        <IconButton icon="compose" label="New chat" onPress={() => void newPlainChat()} />
      </View>

      {!chat ? (
        <View style={styles.center}>{loading ? <ActivityIndicator color={colors.accent} accessibilityLabel="Loading" /> : <Setup />}</View>
      ) : (
        <FlatList
          inverted={rows.length > 0}
          style={styles.fill}
          data={rows}
          keyExtractor={(row) => row.key}
          renderItem={({ item }) => <MessageView message={item.message} usage={item.usage} />}
          contentContainerStyle={rows.length ? styles.list : styles.emptyList}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          ListHeaderComponent={
            rows.length > 0 && running ? (
              <View style={styles.live}>
                {!!live && <Markdown text={live} />}
                <View style={styles.status} accessibilityLiveRegion="polite">
                  <ActivityIndicator size="small" color={colors.accent} />
                  <Txt quiet numberOfLines={1} style={styles.fill}>{status}</Txt>
                </View>
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            loading ? <ActivityIndicator color={colors.accent} accessibilityLabel="Loading" /> : plain ? <Setup /> : (
              <View style={styles.setup}>
                <Txt accessibilityRole="header" style={styles.title}>{chat.repo.split('/')[1]}</Txt>
                <Txt quiet style={styles.lead}>Ask about the code, or say what to change. Type / for skills such as /fix, or @ to attach a file.</Txt>
                {truncated && <Txt quiet style={styles.lead}>This project is very large, so GitHub left some files out of the list.</Txt>}
              </View>
            )
          }
        />
      )}

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 8 + (typing ? 0 : navSpace) }]}>
        {!!error && (
          <View accessibilityLiveRegion="assertive" style={[styles.error, { backgroundColor: colors.delBack }]}>
            <Txt selectable style={[styles.fill, { fontSize: 15, lineHeight: 21 }]}>{error}</Txt>
            {!!chat && !running && last && last.role !== 'assistant' && <Button kind="plain" small title="Retry" onPress={retry} />}
            <IconButton icon="close" label="Dismiss" size={18} onPress={dismissError} />
          </View>
        )}
        {auto && (
          <View style={styles.auto}>
            <Txt quiet style={styles.fill}>Changes are applied without asking.</Txt>
            <Button kind="plain" small title="Ask again" onPress={() => setAuto(false)} />
          </View>
        )}
        {!!chat && hasKey && <Composer key={chat.id} plain={plain} disabled={loading} starters={!rows.length && !running} />}
        {!!chat && hasKey && !rows.length && <Txt quiet style={styles.notice}>{`Your messages${!plain ? ' and the files the AI reads' : settings.day ? ' and your day' : ''} ${settings.provider === 'phone' ? 'stay on this phone' : settings.provider === 'ollama' ? 'only go to your own PC' : `are sent to ${PROVIDERS[settings.provider].label}`}.`}</Txt>}
      </View>
      <Drawer visible={drawer} close={() => setDrawer(false)} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, minHeight: 58 },
  barTitle: { flex: 1, minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  barText: { flexShrink: 1, fontSize: 17, fontWeight: '600', lineHeight: 22, letterSpacing: -0.3 },
  barDetail: { fontSize: 13, lineHeight: 17 },
  badge: { minHeight: 36, borderRadius: 18, paddingHorizontal: 13, justifyContent: 'center' },
  badgeText: { fontSize: 14, fontWeight: '600', lineHeight: 19 },
  center: { flex: 1, justifyContent: 'center' },
  list: { paddingHorizontal: 16, paddingVertical: 16, gap: 22 },
  emptyList: { flexGrow: 1, justifyContent: 'center' },
  live: { gap: 10 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 28 },
  setup: { paddingHorizontal: 24, gap: 12 },
  title: { fontSize: 32, lineHeight: 37, fontWeight: '700', letterSpacing: -0.9 },
  lead: { fontSize: 16, lineHeight: 24, marginBottom: 10 },
  notice: { fontSize: 13, lineHeight: 18, textAlign: 'center' },
  bottom: { paddingHorizontal: 12, paddingTop: 6, gap: 8 },
  error: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 18, paddingLeft: 16, paddingVertical: 8 },
  auto: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 6 },
});
