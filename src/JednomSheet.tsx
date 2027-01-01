// Jednog dana: ideje i planovi bez datuma, dok im se ne nađe dan.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { addDays, dayKey } from './brief';
import { tr } from './i18n';
import { Mesec } from './Mesec';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Chip, s } from './ui';
import { addSomeday, dropSomeday, type Someday } from './vise';

export function JednomSheet({ open, close, now, value, set, plan }: { open: boolean; close: () => void; now: Date; value: Someday; set: (f: (v: Someday) => Someday) => void; /** Postaje obaveza za taj dan. */ plan: (id: string, day: string) => void }) {
  const [pick, setPick] = useState<string | null>(null), [cal, setCal] = useState(false), today = dayKey(now), put = (id: string, d: string) => { plan(id, d); setPick(null); setCal(false); };
  useEffect(() => { if (open) { setPick(null); setCal(false); } }, [open]);
  return (
    <Page open={open} close={close} title={tr('Jednog dana')}>
      <View key="upis"><AddBar label={tr('Šta bi jednog dana')} hint={tr('Na primer: naučiti gitaru')} onAdd={q => { if (!q.trim()) return false; if (addSomeday(value, q, Date.now()) === value) { toast(tr('To već postoji.')); return false; } set(v => addSomeday(v, q, Date.now())); return true; }} /></View>
      {value.list.length > 0 ? <Card key="lista">{value.list.map(q => { const on = pick === q.id; return <View key={q.id}><Pressable onPress={() => { setPick(on ? null : q.id); setCal(false); }} style={x.row} accessibilityRole="button" accessibilityState={{ expanded: on }}><Text style={[s.itemText, { flex: 1 }]}>{q.t}</Text></Pressable>
        {on && <View style={{ marginBottom: 14, gap: 10 }}><View style={x.wrap}><Chip raised label={tr('Danas')} on={false} onPress={() => put(q.id, today)} /><Chip raised label={tr('Sutra')} on={false} onPress={() => put(q.id, dayKey(addDays(now, 1)))} /><Chip raised label={tr('Drugi dan')} on={cal} onPress={() => setCal(c => !c)} /></View>
          {cal && <Mesec value="" now={now} pick={d => put(q.id, d)} />}<View style={x.wrap}><Btn inset red label={tr('Obriši')} onPress={() => { const was = value.list; set(v => dropSomeday(v, [q.id])); setPick(null); toastUndo(tr`Obrisano: ${q.t}`, () => set(v => ({ list: [...v.list, q].sort((a, b) => was.findIndex(w => w.id === a.id) - was.findIndex(w => w.id === b.id)) }))); }} /></View></View>}</View>; })}</Card>
        : <Card key="prazno"><Text style={s.text}>{tr('Ovde idu stvari koje hoćeš, ali ne znaš kad. Ne podsećaju i ne kasne. Kad dođe vreme, daj im dan.')}</Text></Card>}
      <Text key="nota" style={f.note}>{tr('I asistentu možeš da kažeš: jednog dana naučiti gitaru.')}</Text>
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 6 } }));
