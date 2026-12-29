import { router } from '@/router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';
import { Pressable } from '../../press';

import { tick } from '@/components/haptics';
import { useColors } from '@/components/theme';
import { Button, Choice, Group, Icon, Label, Txt, usePage } from '@/components/ui';
import { PROVIDER_IDS, PROVIDERS } from '@/core/providers/index.ts';
import { describeFit } from '@/core/providers/ollama.ts';
import type { Effort, ProviderId } from '@/core/types.ts';
import { checkModel, describe, fetchModels, modelOf, updateSettings, useStore } from '@/state/store';

const EFFORTS: { value: Effort; label: string }[] = [
  { value: 'default', label: 'Auto' }, { value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' }, { value: 'high', label: 'High' },
];

function Memory({ model, disabled }: { model: string; disabled: boolean }) {
  const colors = useColors();
  const fit = useStore((state) => state.fits[model]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const check = async () => {
    setBusy(true);
    setError('');
    try {
      await checkModel(model);
    } catch (e) {
      setError(describe(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Group>
      <View style={styles.memory}>
        <Txt accessibilityLiveRegion="polite" style={fit?.kind === 'no' && { color: colors.danger }}>
          {busy ? 'Loading the model on your PC to see if it fits. This can take a minute.' : fit ? describeFit(fit) : `See if your PC has enough memory for ${model}.`}
        </Txt>
        {!!fit?.context && !busy && <Txt quiet>It can keep about {Math.round(fit.context / 1024)}k tokens in mind.</Txt>}
        {!!error && <Txt style={{ color: colors.danger }}>{error}</Txt>}
        <Button kind="plain" title={fit ? 'Check again' : 'Check memory'} busy={busy} disabled={disabled} onPress={() => void check()} />
      </View>
    </Group>
  );
}

export default function ModelScreen() {
  const colors = useColors();
  const page = usePage();
  const settings = useStore((state) => state.settings);
  const keys = useStore((state) => state.keys);
  const running = useStore((state) => state.running);
  const [loaded, setLoaded] = useState<{ provider: ProviderId; models: string[]; error: string } | null>(null);
  const { provider } = settings;
  const hasKey = keys[provider];

  useEffect(() => {
    if (!hasKey) return;
    let current = true;
    fetchModels(provider)
      .then((models) => current && setLoaded({ provider, models, error: '' }))
      .catch((e) => current && setLoaded({ provider, models: [], error: describe(e) }));
    return () => {
      current = false;
    };
  }, [provider, hasKey]);

  const chosen = modelOf(settings);
  const now = loaded?.provider === provider ? loaded : null;
  const local = provider === 'ollama';
  const inPhone = provider === 'phone';
  const shared = provider === 'pregled';
  const phone = useStore((state) => state.phone);
  const shown = PROVIDER_IDS.filter((id) => (id !== 'phone' || phone !== 'none' || keys.phone || inPhone) && (id !== 'pregled' || keys.pregled || shared));
  const models = [...new Set([PROVIDERS[provider].model, chosen, ...(now?.models ?? [])])].filter(Boolean);
  return (
    <FlatList
      {...page}
      data={hasKey ? models : []}
      keyExtractor={(id) => id}
      ListHeaderComponent={
        <View style={styles.head}>
          <Choice options={shown.map((id) => ({ value: id, label: PROVIDERS[id].label }))} value={provider} onChange={(id) => updateSettings({ provider: id })} />
          {inPhone ? <Txt quiet style={styles.note}>Free and works offline. Your messages stay on the phone. It is small, so it is best for short questions and cannot work on projects.</Txt> : shared ? <Txt quiet style={styles.note}>Comes with your Pregled account, with a daily limit. It answers questions but cannot work on projects.</Txt> : local ? hasKey && !!chosen && (
            <>
              <View style={styles.gap}><Label>Memory</Label></View>
              <Memory key={chosen} model={chosen} disabled={running} />
            </>
          ) : (
            <>
              <View style={styles.gap}><Label>How hard it thinks</Label></View>
              <Choice options={EFFORTS} value={settings.effort} onChange={(effort) => updateSettings({ effort })} />
              <Txt quiet style={styles.note}>Auto answers fast in chats and thinks longer on projects. Higher is slower and costs more.</Txt>
            </>
          )}
          {running && <Txt quiet>Changes here count from your next message.</Txt>}
          <View style={styles.gap}><Label>Model</Label></View>
          {!hasKey && <Txt quiet>{shared ? 'Sign in to Pregled first.' : inPhone ? 'Turn it on in Settings first.' : local ? 'Connect your PC in Settings first.' : `Add a key for ${PROVIDERS[provider].label} in Settings first.`}</Txt>}
          {!hasKey && <Button kind="plain" title="Open Settings" onPress={() => router.push('/settings')} />}
          {!!now?.error && <Txt style={{ color: colors.danger }}>{now.error}</Txt>}
        </View>
      }
      renderItem={({ item }) => (
        <Pressable accessibilityRole="radio" accessibilityState={{ checked: item === chosen }} onPress={() => { tick(); updateSettings({ models: { ...settings.models, [provider]: item } }); }} style={({ pressed }) => [styles.row, { backgroundColor: item === chosen ? colors.surface : pressed ? colors.surface : undefined }]}>
          <Txt style={[styles.fill, item === chosen && styles.chosen]}>{item}</Txt>
          {item === chosen && <Icon name="check" size={18} color={colors.accent} />}
        </Pressable>
      )}
      ListFooterComponent={hasKey && !now ? <ActivityIndicator color={colors.accent} accessibilityLabel="Loading models" style={styles.wait} /> : undefined}
    />
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  head: { gap: 10, paddingBottom: 8 },
  gap: { marginTop: 16 },
  note: { fontSize: 13, lineHeight: 19, paddingHorizontal: 4 },
  chosen: { fontWeight: '600' },
  memory: { gap: 12, paddingVertical: 4 },
  row: { minHeight: 52, borderRadius: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center' },
  wait: { margin: 20 },
});
