import { router } from '@/router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { Pressable } from '../../press';

import { F } from '../../theme';
import { useColors } from '@/components/theme';
import { Button, Icon, Txt, usePage } from '@/components/ui';
import type { Repo } from '@/core/github.ts';
import { describe, fetchBranches, fetchRepos, newChat, useStore } from '@/state/store';

export default function ProjectScreen() {
  const colors = useColors();
  const layout = usePage();
  const login = useStore((state) => state.settings.login);
  const [repos, setRepos] = useState<Repo[]>([]);
  const [page, setPage] = useState(1);
  const [more, setMore] = useState(false);
  const [repo, setRepo] = useState<Repo | null>(null);
  const [branches, setBranches] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(!!login);
  const [error, setError] = useState('');

  const load = useCallback(async (next: number) => {
    setBusy(true);
    setError('');
    try {
      const list = await fetchRepos(next);
      setRepos((now) => (next === 1 ? list : [...now, ...list]));
      setPage(next);
      setMore(list.length === 100);
    } catch (e) {
      setError(describe(e));
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (!login) return;
    let current = true;
    fetchRepos(1)
      .then((list) => {
        if (!current) return;
        setRepos(list);
        setMore(list.length === 100);
      })
      .catch((e) => current && setError(describe(e)))
      .finally(() => current && setBusy(false));
    return () => {
      current = false;
    };
  }, [login]);

  const pick = async (picked: Repo) => {
    setRepo(picked);
    setQuery('');
    setBusy(true);
    setError('');
    try {
      const list = await fetchBranches(picked.fullName);
      setBranches([...list.filter((b) => b === picked.defaultBranch), ...list.filter((b) => b !== picked.defaultBranch)]);
    } catch (e) {
      setError(describe(e));
    } finally {
      setBusy(false);
    }
  };
  const open = async (branch: string) => {
    setBusy(true);
    setError('');
    try {
      await newChat(repo!, branch);
      router.dismissTo('/');
    } catch (e) {
      setError(describe(e));
      setBusy(false);
    }
  };

  if (!login) {
    return (
      <ScrollView {...layout}>
        <View style={styles.setup}>
          <Txt>Connect GitHub to see your projects.</Txt>
          <Button title="Open Settings" onPress={() => router.replace('/settings')} />
        </View>
      </ScrollView>
    );
  }
  const wanted = query.trim().toLowerCase();
  const items = repo
    ? branches.filter((b) => b.toLowerCase().includes(wanted)).map((b) => ({ key: b, title: b, detail: b === repo.defaultBranch ? 'Default branch' : '', locked: false, press: () => void open(b) }))
    : repos
        .filter((r) => r.fullName.toLowerCase().includes(wanted))
        .map((r) => ({ key: r.fullName, title: r.fullName, detail: [r.canPush ? '' : 'Read only', r.description].filter(Boolean).join(' · '), locked: r.isPrivate, press: () => void pick(r) }));

  return (
    <FlatList
      {...layout}
      data={items}
      keyExtractor={(item) => item.key}
      ListHeaderComponent={
        <View style={styles.top}>
          {!!repo && (
            <View style={styles.picked}>
              <Txt style={[styles.fill, styles.bold]}>{repo.fullName}</Txt>
              <Button kind="plain" small title="Change" disabled={busy} onPress={() => { setRepo(null); setBranches([]); setQuery(''); setError(''); }} />
            </View>
          )}
          <TextInput accessibilityLabel={repo ? 'Search branches' : 'Search projects'} value={query} onChangeText={setQuery} autoCapitalize="none" autoCorrect={false} placeholder={repo ? 'Search branches' : 'Search projects'} placeholderTextColor={colors.quiet} style={[styles.search, { color: colors.text, backgroundColor: colors.surface }]} />
          {!!error && <Txt accessibilityLiveRegion="polite" style={{ color: colors.danger }}>{error}</Txt>}
        </View>
      }
      renderItem={({ item }) => (
        <Pressable accessibilityRole="button" disabled={busy} onPress={item.press} style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surface }]}>
          <View style={styles.fill}>
            <Txt numberOfLines={1} style={styles.name}>{item.title}</Txt>
            {!!item.detail && <Txt quiet numberOfLines={1}>{item.detail}</Txt>}
          </View>
          {item.locked && <Icon name="lock" size={15} color={colors.quiet} />}
          <Icon name="next" size={14} color={colors.quiet} />
        </Pressable>
      )}
      ListEmptyComponent={busy ? undefined : <Txt quiet style={styles.empty}>{error ? '' : wanted ? 'Nothing matches.' : 'Nothing here yet. If a project is missing, your GitHub token may not include it.'}</Txt>}
      ListFooterComponent={busy ? <ActivityIndicator color={colors.accent} accessibilityLabel="Loading" style={styles.empty} /> : !repo && more ? <Button kind="plain" title="Load more" onPress={() => void load(page + 1)} style={styles.empty} /> : undefined}
    />
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bold: { fontWeight: '600' },
  name: { fontWeight: '500' },
  setup: { gap: 16 },
  top: { paddingBottom: 10, gap: 12 },
  picked: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  search: { minHeight: 48, fontFamily: F.body, borderRadius: 14, paddingHorizontal: 15, fontSize: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 9 },
  empty: { margin: 20 },
});
