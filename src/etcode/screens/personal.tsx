import { Platform, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';

import { F } from '../../theme';
import { useColors } from '@/components/theme';
import { Group, IconButton, Section, Txt, usePage } from '@/components/ui';
import { MAX_ABOUT } from '@/core/personal.ts';
import { PROVIDERS } from '@/core/providers/index.ts';
import { forget, updateSettings, useStore } from '@/state/store';

export default function PersonalScreen() {
  const page = usePage();
  const colors = useColors();
  const settings = useStore((state) => state.settings);
  const person = useStore((state) => state.person);
  const inPhone = settings.provider === 'phone';
  const to = inPhone ? 'the AI on this phone' : settings.provider === 'ollama' ? 'your PC' : PROVIDERS[settings.provider].label;
  const field = [styles.input, { color: colors.text, backgroundColor: colors.surface }];
  return (
    <ScrollView {...page}>
      <Section title="Your name">
        <TextInput accessibilityLabel="Your name" value={settings.name} onChangeText={(name) => updateSettings({ name })} placeholder={person.name || 'What should Etcode call you?'} placeholderTextColor={colors.quiet} maxLength={40} style={field} />
      </Section>
      <Section title="About you" note="For example what you do, what you are learning, and how you like answers.">
        <TextInput accessibilityLabel="About you" multiline value={settings.about} onChangeText={(about) => updateSettings({ about })} placeholder="I am learning Python. Keep answers short and in Serbian." placeholderTextColor={colors.quiet} maxLength={MAX_ABOUT} style={[field, styles.tall]} />
      </Section>
      <Section title="Your day" note={`When this is on, today's and tomorrow's weather, calendar and to-dos go to ${to} with your messages. Then you can ask things like "plan my evening".`}>
        <Group>
          <View style={styles.row}>
            <Txt style={styles.fill}>Let Etcode know my day</Txt>
            <Switch accessibilityLabel="Let Etcode know my day" value={settings.day} onValueChange={(day) => updateSettings({ day })} trackColor={{ true: colors.accent, false: colors.raised }} {...(Platform.OS === 'ios' ? { ios_backgroundColor: colors.raised } : { thumbColor: colors.text })} {...(Platform.OS === 'web' ? { activeThumbColor: colors.text } : {})} />
          </View>
        </Group>
      </Section>
      <Section title="What it remembers" note={'Start a message with "remember" or "zapamti" to add something.'}>
        <Group>
          {settings.memory.length ? settings.memory.map((item) => (
            <View key={item} style={styles.row}>
              <Txt style={styles.fill}>{item}</Txt>
              <IconButton icon="trash" label={`Forget: ${item}`} size={17} color={colors.quiet} onPress={() => forget(item)} />
            </View>
          )) : <Txt quiet>Nothing yet.</Txt>}
        </Group>
      </Section>
      <Txt quiet style={styles.end}>{`All of this is kept on this phone. Your name, the text about you and what it remembers go to ${to} when you chat. Changes count from your next new chat.`}</Txt>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  input: { minHeight: 50, fontFamily: F.body, borderRadius: 14, paddingHorizontal: 15, paddingVertical: 13, fontSize: 16 },
  tall: { minHeight: 120, lineHeight: 22, textAlignVertical: 'top' },
  end: { fontSize: 13, lineHeight: 19, paddingHorizontal: 4 },
});
