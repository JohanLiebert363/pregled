import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { changeKind, diffChange } from '@/core/diff.ts';
import type { Change } from '@/core/types.ts';
import { font, mono, useColors } from './theme';
import { Button, Txt } from './ui';

const FIRST = 60;
const MOST = 1500;

export function DiffHead({ change }: { change: Change }) {
  const colors = useColors();
  const { added, removed } = useMemo(() => {
    const lines = diffChange(change, 0);
    return { added: lines.filter((l) => l.kind === 'add').length, removed: lines.filter((l) => l.kind === 'del').length };
  }, [change]);
  const kind = { create: 'New file', delete: 'Delete file', edit: '' }[changeKind(change)];
  return (
    <View style={styles.head}>
      <View style={styles.fill}>
        <Text style={{ fontFamily: mono, fontSize: 13.5, lineHeight: 19, color: colors.text }}>{change.path}</Text>
        {!!kind && <Txt quiet style={kind === 'Delete file' && { color: colors.danger }}>{kind}</Txt>}
      </View>
      <Text accessibilityLabel={`${added} lines added, ${removed} removed`} style={font(styles.stats)}>
        <Text style={{ color: colors.add }}>+{added}</Text> <Text style={{ color: colors.del }}>−{removed}</Text>
      </Text>
    </View>
  );
}

export function DiffLines({ change }: { change: Change }) {
  const colors = useColors();
  const [all, setAll] = useState(false);
  const lines = useMemo(() => diffChange(change), [change]);
  const shown = lines.slice(0, all ? MOST : FIRST);
  return (
    <View>
      <ScrollView horizontal style={{ backgroundColor: colors.background }} contentContainerStyle={styles.lines}>
        <View style={styles.fill}>
          {shown.map((line, index) => {
            const look = {
              add: { mark: '+', color: colors.add, back: colors.addBack },
              del: { mark: '-', color: colors.del, back: colors.delBack },
              same: { mark: ' ', color: colors.text, back: undefined },
              gap: { mark: ' ', color: colors.quiet, back: undefined },
            }[line.kind];
            return (
              <Text key={index} style={[styles.line, { color: look.color, backgroundColor: look.back }]}>
                {line.kind === 'gap' ? `  ··· ${line.text}` : `${look.mark} ${line.text}`}
              </Text>
            );
          })}
        </View>
      </ScrollView>
      {!all && lines.length > FIRST && <Button kind="plain" title={`Show all ${lines.length} lines`} onPress={() => setAll(true)} style={styles.more} />}
      {all && lines.length > MOST && <Txt quiet style={styles.more}>Only the first {MOST} of {lines.length} lines are shown.</Txt>}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 13 },
  stats: { fontSize: 14, fontWeight: '600', fontVariant: ['tabular-nums'] },
  lines: { minWidth: '100%', paddingVertical: 6 },
  line: { fontFamily: mono, fontSize: 12.5, lineHeight: 19, paddingHorizontal: 16 },
  more: { margin: 10 },
});
