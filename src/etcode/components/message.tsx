import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Pressable } from '../../press';

import { costOf } from '@/core/providers/index.ts';
import type { Message, ToolResult, Usage } from '@/core/types.ts';
import { answer, setAuto, useStore } from '@/state/store';
import { DiffHead, DiffLines } from './diff';
import { CopyButton, Markdown } from './markdown';
import { success, tap } from './haptics';
import { useColors } from './theme';
import { Button, Txt } from './ui';

const STATUS = { applied: 'Applied', skipped: 'Skipped', undone: 'Undone', pending: '' };

function ChangeCard({ result }: { result: ToolResult }) {
  const colors = useColors();
  const waiting = useStore((state) => result.status === 'pending' && state.pending === result.change);
  const [open, setOpen] = useState(false);
  const change = result.change!;
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: waiting ? colors.accent : colors.surface }]}>
      <Pressable accessibilityRole="button" accessibilityHint="Shows or hides the change" disabled={waiting} onPress={() => setOpen(!open)}>
        <DiffHead change={change} />
        {!waiting && !!STATUS[result.status!] && <Txt quiet style={styles.status}>{STATUS[result.status!]}{result.isError ? `: ${result.content}` : ''}</Txt>}
      </Pressable>
      {(waiting || open) && <DiffLines change={change} />}
      {waiting && (
        <View style={styles.actions}>
          <View style={styles.row}>
            <Button kind="plain" title="Skip" style={styles.fill} onPress={() => { tap(); answer({ action: 'skip' }); }} />
            <Button kind="accent" title="Apply" style={styles.fill} onPress={() => { success(); answer({ action: 'apply' }); }} />
          </View>
          <Pressable accessibilityRole="button" onPress={() => setAuto(true)} style={styles.always}>
            <Txt quiet>Apply everything in this chat without asking</Txt>
          </Pressable>
        </View>
      )}
    </View>
  );
}

function ToolView({ result }: { result: ToolResult }) {
  const colors = useColors();
  const [open, setOpen] = useState(false);
  if (result.change) return <ChangeCard result={result} />;
  return (
    <Pressable accessibilityRole="button" accessibilityHint="Shows what the AI saw" onPress={() => setOpen(!open)} style={({ pressed }) => [styles.tool, { borderColor: colors.line, opacity: pressed ? 0.6 : 1 }]}>
      <Txt quiet numberOfLines={open ? undefined : 1}>{result.isError ? `${result.label}: ${result.content}` : result.label}</Txt>
      {open && !result.isError && <Txt quiet selectable>{result.content.length > 1500 ? `${result.content.slice(0, 1500)}…` : result.content}</Txt>}
    </Pressable>
  );
}

export function formatUsage(items: { model: string; usage?: Usage }[]): string {
  let tokens = 0;
  let cost: number | null = 0;
  for (const { model, usage } of items) {
    if (!usage) continue;
    tokens += usage.input + usage.cacheRead + usage.cacheWrite + usage.output;
    const price = costOf(model, usage);
    cost = cost === null || price === null ? null : cost + price;
  }
  if (!tokens) return '';
  const amount = tokens >= 1000 ? `${(tokens / 1000).toFixed(tokens >= 100_000 ? 0 : 1)}k tokens` : `${tokens} tokens`;
  return cost === null ? amount : `${amount}, ${cost < 0.01 ? 'under 1¢' : `about $${cost.toFixed(2)}`}`;
}

export function MessageView({ message, usage }: { message: Message; usage?: string }) {
  const colors = useColors();
  if (message.role === 'user') {
    return <View style={[styles.user, { backgroundColor: colors.raised }]}><Txt selectable>{message.display}</Txt></View>;
  }
  if (message.role === 'tool') return <View style={styles.tools}>{message.results.map((result) => <ToolView key={result.id} result={result} />)}</View>;
  const last = !message.toolCalls.length;
  return (
    <View style={styles.reply}>
      {!!message.text.trim() && <Markdown text={message.text} />}
      {message.stopped && <Txt quiet>You stopped this reply.</Txt>}
      {last && !!message.text.trim() && (
        <View style={styles.foot}>
          <CopyButton text={message.text} label="Copy reply" />
          {!!usage && <Txt quiet>{usage}</Txt>}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  row: { flexDirection: 'row', gap: 10 },
  user: { alignSelf: 'flex-end', maxWidth: '86%', borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10 },
  reply: { gap: 4 },
  foot: { flexDirection: 'row', alignItems: 'center', marginLeft: -13 },
  tools: { gap: 8 },
  tool: { minHeight: 32, justifyContent: 'center', borderLeftWidth: 2, paddingLeft: 12, paddingVertical: 4 },
  card: { borderRadius: 18, borderWidth: 1, overflow: 'hidden' },
  status: { paddingHorizontal: 16, paddingBottom: 10, marginTop: -6 },
  actions: { padding: 12, paddingBottom: 4 },
  always: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
