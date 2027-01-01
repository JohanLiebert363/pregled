// „Šta sad”: kažeš koliko imaš vremena, pa dobiješ do četiri stvari koje u njega staju.
import { useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import type { ProWin } from './alati';
import type { Task } from './brief';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { ROOMS } from './kucni';
import { type Idea, ideas, SPANS } from './sad';
import { C, sheet } from './theme';
import { Card, Chip, Lime, s } from './ui';

type Props = { open: boolean; close: () => void; now: Date; from: Parameters<typeof ideas>[0]; finish: (t: Task) => void; go: (w: ProWin) => void; habits: () => void; focus: (title: string, min: number) => void };
export function SadSheet({ open, close, now, from, finish, go, habits, focus }: Props) {
  const [min, setMin] = useState(15), [skip, setSkip] = useState<string[]>([]), list = useMemo(() => ideas(from, min, now, skip), [from, min, skip, now]);
  useEffect(() => { if (open) setSkip([]); }, [open]);
  const text = (i: Idea): { title: string; sub: string; icon: Parameters<typeof Icon>[0]['name'] } => i.kind === 'obaveza' ? { title: i.title, sub: i.late ? tr('čeka od ranije') : tr('za danas'), icon: 'kvaka' } : i.kind === 'posao' ? { title: i.title, sub: ROOMS.some(r => r[0] === i.room) ? tr(i.room) : i.room, icon: 'kuca' } : i.kind === 'navika' ? { title: i.title, sub: tr('Navika'), icon: 'biljka' } : i.kind === 'kartice' ? { title: tr('Ponovi kartice'), sub: plural(i.n, 'kartica', 'kartice', 'kartica'), icon: 'spil' } : i.kind === 'knjiga' ? { title: i.title, sub: tr`strana ${i.at}`, icon: 'knjiga' } : { title: tr('Par mirnih udaha'), sub: tr('Disanje'), icon: 'vetar' };
  const act = (i: Idea) => { if (i.kind === 'obaveza') finish(i.task); else if (i.kind === 'posao') go('kucni'); else if (i.kind === 'navika') habits(); else go(i.kind === 'kartice' ? 'kartice' : i.kind === 'knjiga' ? 'gledam' : 'disanje'); };
  return (
    <Page open={open} close={close} title={tr('Šta sad?')}>
      <Text key="koliko" style={f.text}>{tr('Koliko imaš vremena?')}</Text>
      <View key="vreme" style={x.wrap}>{SPANS.map(n => <Chip key={n} label={n === 60 ? tr('Sat vremena') : `${n} min`} on={min === n} onPress={() => { setMin(n); setSkip([]); }} />)}</View>
      {list.map((i, at) => { const t = text(i); return <Card key={i.id}><View style={x.row}><Icon name={t.icon} size={24} color={C.accent} /><View style={{ flex: 1 }}><Text style={s.title}>{t.title}</Text><Text style={s.sub}>{[t.sub, `${i.min} min`].join(', ')}</Text></View><Pressable onPress={() => setSkip(l => [...l, i.id])} hitSlop={10} accessibilityRole="button" accessibilityLabel={tr`Ne sad: ${t.title}`}><Icon name="zatvori" size={18} color={C.soft} /></Pressable></View>
        <View style={f.row}>{at === 0 ? <Lime label={tr('Kreni')} onPress={() => focus(t.title, i.min)} /> : <Btn inset label={tr('Kreni')} onPress={() => focus(t.title, i.min)} />}<Btn inset label={i.kind === 'obaveza' ? tr('Već je gotovo') : tr('Otvori')} onPress={() => act(i)} /></View></Card>; })}
      {!list.length && <Card key="prazno"><Text style={s.text}>{skip.length ? tr('To je sve za ovoliko vremena. Odmor se isto računa.') : tr('Ništa ne čeka. Ovo vreme je tvoje.')}</Text></Card>}
      {skip.length > 0 && <View key="vrati" style={f.row}><Btn label={tr('Prikaži opet')} onPress={() => setSkip([])} /></View>}
      <Text key="nota" style={f.note}>{tr('„Kreni” pokreće tajmer. Predlozi su iz tvojih obaveza, kuće, navika, kartica i knjiga.')}</Text>
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 }, row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 48 } }));
