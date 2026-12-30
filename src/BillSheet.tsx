// Izmena računa ili pretplate.
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { type Bill, CURRENCIES, type Every, nextDue, readAmount } from './racuni';
import { Btn, f, Field, Page } from './Page';
import { Chip, Lime } from './ui';
import { ScrollView, View } from 'react-native';
import { tr } from './i18n';

const EVERY: [Every, string][] = [['mesec', 'Svakog meseca'], ['godina', 'Svake godine'], ['jednom', 'Jednom']];
export function BillSheet({ value, close, save, remove }: { value: Bill | null; close: () => void; save: (b: Bill) => void; remove: (b: Bill) => void }) {
  const [b, setB] = useState<Bill | null>(value), [sum, setSum] = useState(''), [day, setDay] = useState(''), [bad, setBad] = useState('');
  useEffect(() => { if (value) { setB(value); setSum(value.amount ? `${value.amount}`.replace('.', ',') : ''); setDay(`${value.day}`); setBad(''); } }, [value]);
  if (!b) return null;
  const patch = (p: Partial<Bill>) => setB({ ...b, ...p });
  const done = () => {
    const title = b.title.trim(), amount = sum.trim() ? readAmount(sum) : undefined, d = +day;
    if (!title) return setBad(tr('Upiši naziv.')); if (sum.trim() && !amount) return setBad(tr('Iznos nije ispravan.')); if (!(Number.isInteger(d) && d >= 1 && d <= 31)) return setBad(tr('Dan je od 1 do 31.'));
    save({ ...b, title, amount, day: d, due: d === value?.day && b.due ? b.due : b.every === 'mesec' ? nextDue(d, new Date()) : `${b.due.slice(0, 8)}${`${Math.min(d, new Date(+b.due.slice(0, 4), +b.due.slice(5, 7), 0).getDate())}`.padStart(2, '0')}` }); close();
  };
  return (
    <Page form open={!!value} close={close} title={value?.id ? tr('Izmeni račun') : tr('Novi račun')}>
      <Field label={tr('Naziv')} value={b.title} onChangeText={title => patch({ title })} maxLength={60} placeholder={tr('Na primer: Struja')} />
      <Field label={tr('Iznos')} value={sum} onChangeText={setSum} keyboardType="decimal-pad" maxLength={14} placeholder={tr('Ne mora')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }} contentContainerStyle={{ gap: 8 }} keyboardShouldPersistTaps="handled">{CURRENCIES.map(c => <Chip key={c} label={c} on={b.cur === c} onPress={() => patch({ cur: c })} />)}</ScrollView>
      <Field label={tr('Dan u mesecu')} value={day} onChangeText={setDay} keyboardType="number-pad" maxLength={2} />
      <View style={f.row} accessibilityRole="tablist">{EVERY.map(([k, l]) => <Chip key={k} label={tr(l)} on={b.every === k} onPress={() => patch({ every: k })} />)}</View>
      <Text style={f.note}>{tr('Podsetnik stiže dan ranije i na dan roka, u 10:00.')}</Text>
      {!!bad && <Text style={f.bad}>{bad}</Text>}
      <View style={f.stack}><Lime wide label={tr('Sačuvaj')} onPress={done} />{!!value?.id && <Btn wide red label={tr('Obriši')} onPress={() => { remove(b); close(); }} />}</View>
    </Page>);
}
