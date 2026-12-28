import * as Clipboard from 'expo-clipboard';
import { useMemo, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import { parseMarkdown, type Block, type Inline } from '@/core/markdown.ts';
import { confirm } from './drawer';
import { font, mono, useColors } from './theme';
import { IconButton, Txt } from './ui';

/** The AI writes these links, and a file it read could have told it to. So show where a link really goes first. */
const openLink = (url: string) => confirm('Open this link?', url, 'Open', () => void Linking.openURL(url));

function Spans({ inline }: { inline: Inline[] }) {
  const colors = useColors();
  return inline.map((part, index) => {
    if (part.kind === 'code') return <Text key={index} style={{ fontFamily: mono, fontSize: 14, backgroundColor: colors.raised }}>{part.text}</Text>;
    if (part.kind === 'bold') return <Text key={index} style={font({ fontWeight: '700' })}>{part.text}</Text>;
    if (part.kind === 'italic') return <Text key={index} style={{ fontStyle: 'italic' }}>{part.text}</Text>;
    if (part.kind === 'link') {
      return <Text key={index} accessibilityRole="link" onPress={() => openLink(part.url)} style={{ color: colors.accent, textDecorationLine: 'underline' }}>{part.text}</Text>;
    }
    return part.text;
  });
}

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const colors = useColors();
  const [done, setDone] = useState(false);
  const copy = async () => {
    await Clipboard.setStringAsync(text);
    setDone(true);
    setTimeout(() => setDone(false), 1500);
  };
  return <IconButton icon={done ? 'check' : 'copy'} label={done ? 'Copied' : label} size={17} color={colors.quiet} onPress={() => void copy()} />;
}

function BlockView({ block }: { block: Block }) {
  const colors = useColors();
  switch (block.kind) {
    case 'code':
    case 'table':
      return (
        <View style={[styles.code, { backgroundColor: colors.surface, borderColor: colors.line }]}>
          {block.kind === 'code' && (
            <View style={styles.codeHead}>
              <Txt quiet>{block.language || 'code'}</Txt>
              <CopyButton text={block.text} label="Copy code" />
            </View>
          )}
          <ScrollView horizontal contentContainerStyle={styles.codeBody}>
            <Text selectable style={{ fontFamily: mono, fontSize: 13, lineHeight: 19, color: colors.text }}>{block.text}</Text>
          </ScrollView>
        </View>
      );
    case 'heading':
      return <Txt selectable accessibilityRole="header" style={{ fontSize: block.level <= 1 ? 21 : block.level === 2 ? 19 : 17, lineHeight: 27, fontWeight: '700', letterSpacing: -0.3, marginTop: 6 }}><Spans inline={block.inline} /></Txt>;
    case 'item':
      return (
        <View style={[styles.item, { paddingLeft: block.depth * 18 }]}>
          <Txt style={{ minWidth: 18, color: colors.quiet }}>{block.marker}</Txt>
          <Txt selectable style={styles.fill}><Spans inline={block.inline} /></Txt>
        </View>
      );
    case 'quote':
      return <View style={[styles.quote, { backgroundColor: colors.surface }]}><Txt selectable><Spans inline={block.inline} /></Txt></View>;
    case 'rule':
      return <View style={{ height: 1, backgroundColor: colors.line, marginVertical: 6 }} />;
    default:
      return <Txt selectable><Spans inline={block.inline} /></Txt>;
  }
}

export function Markdown({ text }: { text: string }) {
  const blocks = useMemo(() => parseMarkdown(text), [text]);
  return <View style={styles.blocks}>{blocks.map((block, index) => <BlockView key={index} block={block} />)}</View>;
}

const styles = StyleSheet.create({
  blocks: { gap: 11 },
  code: { borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  codeHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 16 },
  codeBody: { paddingHorizontal: 16, paddingTop: 2, paddingBottom: 14 },
  item: { flexDirection: 'row', gap: 6 },
  quote: { borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10 },
  fill: { flex: 1 },
});
