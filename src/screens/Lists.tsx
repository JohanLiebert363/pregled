import { Share, Text, View } from 'react-native';
import { Pressable } from '../press';
import { dayMonth, inDays, parseSpecial, type Special, upcoming } from '../dates';
import { addItems, type Buy, splitItems } from '../shop';
import { C, F, sheet } from '../theme';
import { toastUndo } from '../toast';
import { AddBar, Card, Check, Lime, s } from '../ui';
import { tr } from '../i18n';

export function Shop({ list, set }: { list: Buy[]; set: (f: (l: Buy[]) => Buy[]) => void }) {
  const left = list.filter(b => !b.done), done = list.filter(b => b.done);
  const row = (b: Buy) => (
    <View key={b.id} style={s.item}><Text style={[s.itemText, { flex: 1 }, b.done && { color: C.soft, textDecorationLine: 'line-through' }]}>{b.title}</Text>
      <Pressable onPress={() => { set(l => l.filter(q => q.id !== b.id)); toastUndo(tr`Obrisano: ${b.title}`, () => set(l => [...l, b])); }} style={s.hit} accessibilityRole="button" accessibilityLabel={tr`Obriši: ${b.title}`}><Text style={s.sub}>{tr('Obriši')}</Text></Pressable>
      <Pressable onPress={() => set(l => l.map(q => (q.id === b.id ? { ...q, done: !q.done } : q)))} style={s.hit} accessibilityRole="checkbox" accessibilityState={{ checked: b.done }} accessibilityLabel={b.title}>
        <Check on={b.done} /></Pressable></View>);
  return (
    <View>
      <AddBar label={tr('Nova stavka')} hint={tr('Dodaj: mleko, hleb i jaja')} onAdd={t => { const items = splitItems(t); if (items.length) set(l => addItems(l, items, Date.now())); return items.length > 0; }} />
      <Card>{left.map(row)}{!left.length && <Text style={s.note}>{done.length ? tr('Sve je kupljeno.') : tr('Spisak je prazan.')}</Text>}</Card>
      {left.length > 0 && <View style={x.row}><Lime label={tr('Pošalji spisak')} onPress={() => { Share.share({ message: left.map(b => `• ${b.title}`).join('\n') }).catch(() => {}); }} /></View>}
      {done.length > 0 && <><Card>{done.map(row)}</Card>
        <Pressable onPress={() => { set(l => l.filter(b => !b.done)); toastUndo(tr('Kupljeno je obrisano.'), () => set(l => [...l, ...done])); }} accessibilityRole="button"><Text style={s.warn}>{tr('Obriši kupljeno')}</Text></Pressable></>}
    </View>);
}

export function Dates({ list, now, add, edit }: { list: Special[]; now: Date; add: (d: Omit<Special, 'id'>) => void; edit: (d: Special) => void }) {
  const rows = upcoming(list, now);
  const blank = (title = ''): Special => ({ id: '', title, md: `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`, yearly: true });
  return (
    <View>
      <AddBar label={tr('Novi datum')} hint={tr('Dodaj: rođendan Ane 12. marta')} onAdd={t => { const d = parseSpecial(t, now); if (d) add(d); else edit(blank(t.trim())); return true; }} />
      <Card>{rows.map(({ s: d, key, days, detail }) => (
        <Pressable key={d.id} style={x.date} onPress={() => edit(d)} accessibilityRole="button" accessibilityHint={tr('Otvara izmenu')}>
          <View style={{ flex: 1 }}><Text style={s.itemText}>{d.title}</Text><Text style={s.sub}>{[dayMonth(key), detail].filter(Boolean).join(', ')}</Text></View>
          <Text style={x.days}>{inDays(days)}</Text></Pressable>))}
        {!rows.length && <Text style={s.note}>{tr('Dodaj rođendan, godišnjicu ili dan koji čekaš, na primer „odbrojavaj do 15. jula more".')}</Text>}</Card>
    </View>);
}
const x = sheet(() => ({ row: { flexDirection: 'row', marginTop: 12 }, date: { flexDirection: 'row', alignItems: 'center', minHeight: 60, gap: 12 }, days: { color: C.accent, fontFamily: F.head, fontSize: 16 } }));
