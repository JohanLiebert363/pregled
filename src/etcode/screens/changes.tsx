import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { F } from '../../theme';
import { DiffHead, DiffLines } from '@/components/diff';
import { confirm } from '@/components/drawer';
import { success } from '@/components/haptics';
import { useColors } from '@/components/theme';
import { Button, Txt, usePage } from '@/components/ui';
import type { Change } from '@/core/types.ts';
import { currentChanges, describe, publish, revertFile, undoLast, useStore } from '@/state/store';

export default function ChangesScreen() {
  const colors = useColors();
  const page = usePage();
  const chat = useStore((state) => state.chat);
  const running = useStore((state) => state.running);
  const busy = useStore((state) => state.busy);
  const [changes, setChanges] = useState<Change[] | null>(null);
  const [title, setTitle] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const overlay = chat?.workspace.overlay;
  const undoCount = chat?.workspace.undo.length ?? 0;

  useEffect(() => {
    let current = true;
    currentChanges()
      .then((list) => current && setChanges(list))
      .catch((e) => current && setError(describe(e)));
    return () => {
      current = false;
    };
  }, [overlay]);

  const act = async (job: () => Promise<string>) => {
    setError('');
    setNote('');
    try {
      setNote(await job());
    } catch (e) {
      setError(describe(e));
    }
  };
  if (!chat) return <ScrollView {...page}><Txt>Open a chat first.</Txt></ScrollView>;
  const off = running || busy;
  const unfinishedPull = !!chat.workBranch && !chat.pullUrl;
  const count = changes?.length ?? 0;
  return (
    <ScrollView {...page} contentContainerStyle={[page.contentContainerStyle, styles.page]}>
      {!changes && !error && <ActivityIndicator color={colors.accent} accessibilityLabel="Loading" />}
      {count > 0 && <Txt quiet>These changes are only on this phone until you send them.</Txt>}
      {changes?.length === 0 && <Txt quiet>{chat.pullUrl ? 'Everything is on GitHub.' : unfinishedPull ? 'Your changes are on GitHub, but there is no pull request yet.' : 'No changes yet. What you apply in the chat shows up here.'}</Txt>}
      {changes?.map((change) => (
        <View key={change.path} style={[styles.card, { backgroundColor: colors.surface }]}>
          <DiffHead change={change} />
          <DiffLines change={change} />
          <Button kind="plain" title="Take back this file" label={`Take back ${change.path}`} disabled={off} style={styles.inCard} onPress={() => confirm('Take back this file?', `${change.path} goes back to how it is on GitHub.`, 'Take back', () => void act(async () => (await revertFile(change.path), `${change.path} is back to how it was.`)))} />
        </View>
      ))}
      {undoCount > 0 && (
        <Button kind="plain" title="Undo the last change" disabled={off} onPress={() => void act(async () => { const undone = await undoLast(); return undone ? `Undid the last change to ${undone.path}.` : ''; })} />
      )}
      {(count > 0 || unfinishedPull) && (
        <View style={styles.send}>
          <Txt style={styles.bold}>{chat.pullUrl ? 'Add to the pull request' : 'Send to GitHub'}</Txt>
          <TextInput accessibilityLabel="Title" value={title ?? chat.title} onChangeText={setTitle} maxLength={120} style={[styles.input, { color: colors.text, backgroundColor: colors.surface }]} />
          <Txt quiet>{chat.pullUrl ? `Goes to ${chat.workBranch}.` : `Goes to a new branch with a pull request into ${chat.branch}. Nothing is merged.`}</Txt>
          {!chat.canPush && <Txt style={{ color: colors.danger }}>You can read this project but not send changes to it.</Txt>}
          <Button title={chat.pullUrl ? 'Send changes' : 'Create pull request'} busy={busy} disabled={off || !chat.canPush} onPress={() => void act(async () => { await publish(title ?? chat.title); success(); setTitle(null); return 'Sent to GitHub.'; })} />
          {running && <Txt quiet>Wait until Etcode is done, or stop it first.</Txt>}
        </View>
      )}
      {!!error && <Txt selectable accessibilityLiveRegion="polite" style={{ color: colors.danger }}>{error}</Txt>}
      {!!note && <Txt accessibilityLiveRegion="polite">{note}</Txt>}
      {!!chat.pullUrl && <Button kind="plain" title="Open the pull request" onPress={() => void Linking.openURL(chat.pullUrl!)} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { gap: 14 },
  card: { borderRadius: 18, overflow: 'hidden' },
  inCard: { margin: 10 },
  send: { gap: 12, marginTop: 14 },
  bold: { fontSize: 20, lineHeight: 26, fontWeight: '700', letterSpacing: -0.4 },
  input: { minHeight: 50, fontFamily: F.body, borderRadius: 14, paddingHorizontal: 15, fontSize: 16 },
});
