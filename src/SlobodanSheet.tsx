// „Kad mogu”: slobodni termini se pošalju porukom, bez prepisivanja iz kalendara.
import { useEffect, useMemo, useState } from 'react';
import { Share, Text, View } from 'react-native';
import { type CalEvent, dayName, type Task } from './brief';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { f, Page } from './Page';
import { type Free, freeSlots, FROMS, LENS, message, NO_FREE, SLOBODAN, slotKey, slotText, TOS } from './slobodan';
import { useStored } from './store';
import { sheet } from './theme';
import { toast } from './toast';
import { Card, Chip, Lime, s } from './ui';

export function SlobodanSheet({ open, close, now, events, tasks }: { open: boolean; close: () => void; now: Date; events: CalEvent[]; tasks: Task[] }) {
  const [v, setV] = useStored<Free>(SLOBODAN, NO_FREE), [off, setOff] = useState<string[]>([]), put = (p: Partial<Free>) => { setOff([]); setV(q => ({ ...q, ...p })); };
  useEffect(() => { if (open) setOff([]); }, [open]);
  const slots = useMemo(() => (open ? freeSlots(events, tasks, v, now) : []), [open, events, tasks, v, Math.floor(now.getTime() / 9e5)]), days = [...new Set(slots.map(q => q.day))], on = slots.filter(q => !off.includes(slotKey(q)));
  const send = () => { if (!on.length) return toast(tr('Ostavi bar jedan termin.')); Share.share({ message: message(on, v) }).catch(() => {}); };
  const pick = <T extends string | number>(name: string, l: readonly T[], now: T, label: (q: T) => string, go: (q: T) => void) => <><Text style={f.label}>{name}</Text><View style={x.wrap}>{l.map(q => <Chip key={`${q}`} label={label(q)} on={now === q} onPress={() => go(q)} />)}</View></>;
  return (
    <Page open={open} close={close} title={tr('Kad mogu')} foot={<Lime wide label={tr('Pošalji termine')} onPress={send} />}>
      <Text key="opis" style={f.note}>{tr('Dodirni termin koji ne želiš da ponudiš. Druga strana vidi samo sate, a ne i šta imaš zakazano.')}</Text>
      {days.map(d => <Card key={d}><Text style={s.title}>{`${dayName(d)}, ${dayMonth(d)}`}</Text><View style={[x.wrap, { marginTop: 10 }]}>{slots.filter(q => q.day === d).map(q => { const k = slotKey(q), yes = !off.includes(k); return <Chip key={k} raised label={slotText(q)} on={yes} onPress={() => setOff(l => (yes ? [...l, k] : l.filter(a => a !== k)))} />; })}</View></Card>)}
      {!slots.length && <Card key="nema"><Text style={s.text}>{tr('Nema slobodnog termina sa ovim pravilima. Skrati trajanje ili proširi sate.')}</Text></Card>}
      <View key="pravila">{pick(tr('Koliko traje'), LENS, v.len, m => (m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`), len => put({ len }))}
        {pick(tr('Od'), FROMS.filter(q => q < v.to), v.from, q => q, from => put({ from }))}{pick(tr('Do'), TOS.filter(q => q > v.from), v.to, q => q, to => put({ to }))}
        {pick(tr('Koliko dana'), [3, 7, 14] as const, v.days, n => plural(n, 'dan', 'dana', 'dana'), days => put({ days }))}
        <Text style={f.label}>{tr('Koji dani')}</Text><View style={x.wrap}><Chip label={tr('Radni dani')} on={v.work} onPress={() => put({ work: true })} /><Chip label={tr('I vikend')} on={!v.work} onPress={() => put({ work: false })} /></View></View>
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 } }));
