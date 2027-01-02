import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { Pressable } from '../../press';

import { F } from '../../theme';
import { SKILLS } from '@/core/skills.ts';
import { projectFiles, sendMessage, stop, useStore } from '@/state/store';
import { tap } from './haptics';
import { useColors } from './theme';
import { IconButton, Txt } from './ui';

interface Suggestion { insert: string; title: string; detail?: string }

const PLAIN_STARTERS = [
  { title: 'Write code', insert: 'Write ' },
  { title: 'Explain', insert: 'Explain ' },
  { title: 'Fix an error', insert: 'Fix this error: ' },
  { title: 'Give me ideas', insert: 'Give me ideas for ' },
];
/** `next` is what comes next today, or null when Etcode does not know the day. */
const dayStarters = (next: string | null) =>
  next === null ? [] : [
    ...(next ? [{ title: `Get ready for ${next.length > 24 ? `${next.slice(0, 23)}…` : next}`, insert: `Help me get ready for ${next}` }] : []),
    { title: 'Plan my day', insert: 'Plan the rest of my day' },
    { title: 'What should I wear?', insert: 'What should I wear today?' },
  ];
const STARTERS = [
  { title: 'Explain', insert: '/explain ' },
  { title: 'Review', insert: '/review ' },
  { title: 'Fix a bug', insert: '/fix ' },
  { title: 'Plan', insert: '/plan ' },
];

function suggest(text: string): Suggestion[] {
  const slash = /^\/([a-z]*)$/i.exec(text);
  if (slash) {
    return SKILLS.filter((skill) => skill.name.startsWith(slash[1].toLowerCase())).map((skill) => ({ insert: `/${skill.name} `, title: `/${skill.name}`, detail: skill.description }));
  }
  const at = /(^|\s)@(\S*)$/.exec(text);
  if (!at) return [];
  const query = at[2].toLowerCase();
  const start = text.slice(0, text.length - at[2].length);
  const rank = (path: string) => (path.toLowerCase().split('/').pop()!.startsWith(query) ? 0 : 1);
  return projectFiles()
    .filter((path) => path.toLowerCase().includes(query))
    .sort((a, b) => rank(a) - rank(b) || a.length - b.length)
    .slice(0, 30)
    .map((path) => ({ insert: `${start}${path} `, title: path }));
}

export function Composer({ plain, disabled, starters }: { /** Without a project there are no skills and no files. */ plain?: boolean; disabled?: boolean; starters?: boolean }) {
  const colors = useColors();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const running = useStore((state) => state.running);
  const waiting = useStore((state) => state.pending !== null);
  const [text, setText] = useState('');
  const next = useStore((state) => (state.settings.day ? state.person.next : null));
  const suggestions = useMemo(() => (plain ? [] : suggest(text)), [text, plain]);
  const canSend = !!text.trim() && !disabled && (!running || waiting);
  const send = async () => {
    const draft = text;
    tap();
    setText('');
    if (!(await sendMessage(draft))) setText((now) => now || draft);
  };
  return (
    <View style={styles.wrap}>
      {starters && !text && !disabled && (
        <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} style={styles.starters} contentContainerStyle={styles.starterRow}>
          {(plain ? [...dayStarters(next), ...PLAIN_STARTERS] : STARTERS).map((item) => (
            <Pressable
              key={item.title}
              accessibilityRole="button"
              hitSlop={4}
              onPress={() => {
                setText(item.insert);
                input.current?.focus();
              }}
              style={({ pressed }) => [styles.starter, { borderColor: colors.line, backgroundColor: pressed ? colors.raised : colors.surface }]}>
              <Txt style={styles.starterText}>{item.title}</Txt>
            </Pressable>
          ))}
        </ScrollView>
      )}
      {suggestions.length > 0 && (
        <ScrollView keyboardShouldPersistTaps="handled" style={[styles.menu, { backgroundColor: colors.surface, borderColor: colors.line }]}>
          {suggestions.map((item) => (
            <Pressable key={item.title} accessibilityRole="button" onPress={() => setText(item.insert)} style={({ pressed }) => [styles.option, pressed && { backgroundColor: colors.raised }]}>
              <Txt style={styles.optionTitle}>{item.title}</Txt>
              {!!item.detail && <Txt quiet>{item.detail}</Txt>}
            </Pressable>
          ))}
        </ScrollView>
      )}
      <View style={[styles.box, { backgroundColor: colors.surface, borderColor: waiting ? colors.accent : colors.line }]}>
        <TextInput
          ref={input}
          accessibilityLabel="Message"
          multiline
          value={text}
          onChangeText={setText}
          editable={!disabled}
          placeholder={waiting ? 'Or say what to do instead' : plain ? 'Message' : 'Message, / for skills, @ for files'}
          placeholderTextColor={colors.quiet}
          selectionColor={colors.accent}
          style={[styles.input, { color: colors.text }]}
        />
        {running && !canSend ? (
          <View style={[styles.round, { backgroundColor: colors.ink }]}><IconButton icon="stop" label="Stop" size={16} color={colors.onInk} onPress={stop} /></View>
        ) : (
          <View style={[styles.round, { backgroundColor: canSend ? colors.accent : colors.raised }]}>
            <IconButton icon="send" label="Send" size={19} color={canSend ? colors.onAccent : colors.quiet} disabled={!canSend} onPress={() => void send()} />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  starters: { flexGrow: 0, marginHorizontal: -12 },
  starterRow: { gap: 8, paddingHorizontal: 12 },
  starter: { minHeight: 38, justifyContent: 'center', borderRadius: 19, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 15 },
  starterText: { fontSize: 15, lineHeight: 20, fontWeight: '500' },
  menu: { maxHeight: 240, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth },
  option: { minHeight: 46, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 9 },
  optionTitle: { fontWeight: '500' },
  box: { flexDirection: 'row', alignItems: 'flex-end', borderRadius: 27, borderWidth: StyleSheet.hairlineWidth, padding: 5, paddingLeft: 18 },
  input: { flex: 1, fontFamily: F.body, fontSize: 16, lineHeight: 22, maxHeight: 150, paddingTop: 11, paddingBottom: 11 },
  round: { borderRadius: 22 },
});
