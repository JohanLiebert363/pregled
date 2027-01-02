import * as Clipboard from 'expo-clipboard';
import Constants from 'expo-constants';
import { router } from '@/router';
import { useEffect, useRef, useState } from 'react';
import { Linking, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { F } from '../../theme';
import { confirm } from '@/components/drawer';
import { PhoneButton } from '@/components/phone';
import { useColors } from '@/components/theme';
import { Button, Group, Section, Txt, usePage } from '@/components/ui';
import { pollDeviceLogin, startDeviceLogin, type DeviceCode } from '@/core/github.ts';
import { KEY_IDS, PROVIDERS } from '@/core/providers/index.ts';
import { isPrivateHost } from '@/core/providers/ollama.ts';
import type { ProviderId } from '@/core/types.ts';
import { connectGitHub, deleteEverything, describe, disconnectGitHub, fetcher, removeKey, saveKey, updateSettings, useStore } from '@/state/store';

const CLIENT_ID = process.env.EXPO_PUBLIC_GITHUB_CLIENT_ID ?? '';
const TOKEN_PAGE = 'https://github.com/settings/personal-access-tokens/new';

/** Runs one job at a time and keeps its error. */
function useJob() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (job: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await job();
    } catch (e) {
      setError(describe(e));
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, run };
}

function SecretField({ label, hint, action, visible, initial = '', onSave }: { label: string; hint: string; action: string; /** For values that are not secret. */ visible?: boolean; initial?: string; onSave: (value: string) => Promise<void> }) {
  const colors = useColors();
  const [value, setValue] = useState(initial);
  const { busy, error, run } = useJob();
  return (
    <View style={styles.group}>
      <TextInput accessibilityLabel={label} value={value} onChangeText={setValue} placeholder={hint} placeholderTextColor={colors.quiet} secureTextEntry={!visible} autoCapitalize="none" autoCorrect={false} autoComplete="off" style={[styles.input, { color: colors.text, backgroundColor: colors.raised }]} />
      {!!error && <Txt accessibilityLiveRegion="polite" style={{ color: colors.danger }}>{error}</Txt>}
      <Button title={action} busy={busy} disabled={!value.trim()} onPress={() => void run(async () => { await onSave(value); setValue(''); })} />
    </View>
  );
}

function DeviceLogin() {
  const [code, setCode] = useState<DeviceCode | null>(null);
  const { busy, error, run } = useJob();
  const colors = useColors();
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);
  const signIn = () =>
    run(async () => {
      const controller = new AbortController();
      abort.current = controller;
      try {
        const started = await startDeviceLogin(fetcher, CLIENT_ID);
        setCode(started);
        let wait = started.interval;
        while (!controller.signal.aborted) {
          await new Promise((resolve) => setTimeout(resolve, wait * 1000));
          if (controller.signal.aborted) return;
          const answer = await pollDeviceLogin(fetcher, CLIENT_ID, started, controller.signal);
          if ('token' in answer) return await connectGitHub(answer.token);
          wait = answer.wait;
        }
      } finally {
        setCode(null);
      }
    });
  return (
    <View style={styles.group}>
      {code ? (
        <>
          <Txt>Enter this code on GitHub, then come back here:</Txt>
          <Txt selectable style={styles.code}>{code.userCode}</Txt>
          <Button title="Copy code and open GitHub" onPress={() => void Clipboard.setStringAsync(code.userCode).then(() => Linking.openURL(code.url))} />
        </>
      ) : (
        <Button title="Sign in with GitHub" busy={busy} onPress={() => void signIn()} />
      )}
      {!!error && <Txt style={{ color: colors.danger }}>{error}</Txt>}
    </View>
  );
}

function ProviderKey({ id }: { id: ProviderId }) {
  const saved = useStore((state) => state.keys[id]);
  const [open, setOpen] = useState(false);
  const { label, keyUrl, keyHint } = PROVIDERS[id];
  if (saved) {
    return (
      <View style={styles.row}>
        <View style={styles.fill}><Txt>{label}</Txt><Txt quiet>Key saved on this phone</Txt></View>
        <Button kind="plain" small title="Remove" label={`Remove ${label} key`} onPress={() => confirm(`Remove the ${label} key?`, 'You can add it again later.', 'Remove', () => void removeKey(id))} />
      </View>
    );
  }
  if (!open) {
    return (
      <View style={styles.row}>
        <Txt style={styles.fill}>{label}</Txt>
        <Button kind="plain" small title="Add key" label={`Add ${label} key`} onPress={() => setOpen(true)} />
      </View>
    );
  }
  return (
    <View style={styles.group}>
      <View style={styles.row}>
        <Txt style={styles.fill}>{label}</Txt>
        <Button kind="plain" small title="Get a key" label={`Get a ${label} key`} onPress={() => void Linking.openURL(keyUrl)} />
      </View>
      <Txt quiet>By saving a key you allow Etcode to send your messages, and the project files the AI reads, to {label}. They bill you for what you use.</Txt>
      <SecretField label={`${label} key`} hint={keyHint} action="Allow and save" onSave={(value) => saveKey(id, value)} />
    </View>
  );
}

/** While you run the app from your PC with Expo, that PC is the one Expo Go is connected to. */
function likelyPC(): string {
  const host = Constants.expoConfig?.hostUri?.split(':')[0] ?? '';
  return /^\d+\./.test(host) && !host.startsWith('127.') && isPrivateHost(host) ? host : '';
}

/** The AI that is built into some phones. */
function PhoneAI() {
  const saved = useStore((state) => state.keys.phone);
  const status = useStore((state) => state.phone);
  if (saved) {
    return (
      <View style={styles.row}>
        <View style={styles.fill}><Txt>Gemini Nano</Txt><Txt quiet>On. Best for short questions.</Txt></View>
        <Button kind="plain" small title="Turn off" label="Turn off the AI on this phone" onPress={() => void removeKey('phone')} />
      </View>
    );
  }
  if (status === 'none') return <Txt quiet>This phone does not offer a built-in AI to apps. It works on newer phones such as the Galaxy S25 and S26, and Z Fold7 and Flip7.</Txt>;
  return (
    <View style={styles.group}>
      <Txt quiet>Free, works offline, and your messages never leave the phone. Best for short questions. It cannot work on projects.</Txt>
      <PhoneButton />
    </View>
  );
}

function LocalAI() {
  const saved = useStore((state) => state.keys.ollama);
  const model = useStore((state) => state.settings.models.ollama);
  const [open, setOpen] = useState(false);
  if (saved) {
    return (
      <>
        <View style={styles.row}>
          <View style={styles.fill}><Txt>My PC</Txt><Txt quiet>Connected</Txt></View>
          <Button kind="plain" small title="Remove" label="Remove my PC" onPress={() => confirm('Remove your PC?', 'You can connect it again later.', 'Remove', () => void removeKey('ollama'))} />
        </View>
        <View style={styles.row}>
          <View style={styles.fill}><Txt>Model</Txt><Txt quiet>{model}</Txt></View>
          <Button kind="plain" small title="Models and memory" onPress={() => { updateSettings({ provider: 'ollama' }); router.push('/model'); }} />
        </View>
      </>
    );
  }
  if (!open) {
    return (
      <View style={styles.row}>
        <View style={styles.fill}><Txt>My PC</Txt><Txt quiet>Free, with Ollama</Txt></View>
        <Button kind="plain" small title="Connect" label="Connect my PC" onPress={() => setOpen(true)} />
      </View>
    );
  }
  return (
    <View style={styles.group}>
      <View style={styles.row}>
        <Txt style={styles.fill}>My PC</Txt>
        <Button kind="plain" small title="Get Ollama" onPress={() => void Linking.openURL(PROVIDERS.ollama.keyUrl)} />
      </View>
      <Txt quiet>1. On your PC, open Ollama, go to its settings and turn on &quot;Expose Ollama to the network&quot;. Do this only on a network you trust: everyone on it can then use your Ollama.</Txt>
      <Txt quiet>2. Put your phone on the same Wi-Fi as the PC.</Txt>
      <Txt quiet>3. Enter the PC&apos;s address. On Windows, run ipconfig and look for IPv4 Address.</Txt>
      <SecretField visible initial={likelyPC()} label="PC address" hint={PROVIDERS.ollama.keyHint} action="Connect PC" onSave={(value) => saveKey('ollama', value)} />
    </View>
  );
}

export default function SettingsScreen() {
  const page = usePage();
  const login = useStore((state) => state.settings.login);
  const wipe = useJob();
  const colors = useColors();
  return (
    <ScrollView {...page}>
      <Section title="AI on this phone"><Group><PhoneAI /></Group></Section>
      <Section title="AI keys"><Group>{KEY_IDS.map((id) => <ProviderKey key={id} id={id} />)}</Group></Section>
      <Section title="AI on your PC" note="The AI runs on your PC, so your phone does not need the memory for it. The PC has to be on.">
        <Group><LocalAI /></Group>
      </Section>
      <Section title="GitHub (optional)" note="Only for working on the code in your projects. Chatting works without it.">
        <Group>{login ? (
          <View style={styles.row}>
            <View style={styles.fill}><Txt>{login}</Txt><Txt quiet>Connected</Txt></View>
            <Button kind="plain" small title="Disconnect" onPress={() => confirm('Disconnect GitHub?', 'Your chats stay on this phone.', 'Disconnect', () => void wipe.run(disconnectGitHub))} />
          </View>
        ) : (
          <View style={styles.group}>
            {!!CLIENT_ID && <DeviceLogin />}
            <Txt quiet>{CLIENT_ID ? 'Or use an access token. ' : ''}Create a fine-grained token for the projects you want, with read and write access to Contents and Pull requests.</Txt>
            <Button kind="plain" title="Create a token on GitHub" onPress={() => void Linking.openURL(TOKEN_PAGE)} />
            <SecretField label="GitHub token" hint="github_pat_..." action="Connect" onSave={connectGitHub} />
          </View>
        )}</Group>
      </Section>
      <Section title="Your data" note="Chats, keys and changes are kept on this phone. Etcode has no server. Messages go straight to the AI you picked, and code comes from and goes to GitHub.">
        <Button kind="danger" title="Delete everything on this phone" busy={wipe.busy} onPress={() => confirm('Delete everything?', 'This removes all chats, keys, what Etcode knows about you, and changes you have not sent. GitHub is not touched.', 'Delete', () => void wipe.run(deleteEverything))} />
        {!!wipe.error && <Txt style={{ color: colors.danger }}>{wipe.error}</Txt>}
      </Section>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  group: { gap: 12, paddingVertical: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  input: { minHeight: 50, fontFamily: F.body, borderRadius: 14, paddingHorizontal: 15, fontSize: 16 },
  code: { fontSize: 30, lineHeight: 40, fontWeight: '700', letterSpacing: 3 },
});
