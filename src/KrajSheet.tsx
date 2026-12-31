// Završi dan: za svaku nezavršenu obavezu izabereš kad će, i odmah vidiš koliko te sutra čeka. Ništa se ne menja dok ne potvrdiš.
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { type CalEvent, dayKey, dayName, type Task } from './brief';
import { dayMonth } from './dates';
import { hours } from './fokus';
import { DROP, FULL, KEEP, leftovers, loadOf, type Pick, settle, targets } from './kraj';
import { Btn, f, Page } from './Page';
import { expand } from './repeat';
import { C, sheet } from './theme';
import { Card, Chip, Lime, s } from './ui';
import { plural, tr } from './i18n';

type Props = { open: boolean; close: () => void; now: Date; events: CalEvent[]; /** Sačuvane obaveze, bez primeraka ponavljanih. */ tasks: Task[]; plus: boolean; plans: () => void; diary?: () => void; save: (picks: Record<string, Pick>, count: number) => void };
export function KrajSheet({ open, close, now, events, tasks, plus, plans, diary, save }: Props) {
  const today = dayKey(now), days = targets(now), [picks, setPicks] = useState<Record<string, Pick>>({});
  useEffect(() => { if (open) setPicks({}); }, [open]);
  const list = useMemo(() => leftovers(tasks, now), [tasks, today]), pickOf = (t: Task) => picks[t.id] ?? days[0], all = Object.fromEntries(list.map(t => [t.id, pickOf(t)]));
  const done = useMemo(() => expand(tasks, now).filter(t => t.done && t.date === today).length, [tasks, today]);
  const load = loadOf(events, expand(settle(tasks, all), now), days[0]), moved = list.filter(t => pickOf(t) !== KEEP).length;
  const pick = (t: Task, p: Pick) => (plus || p === days[0] ? setPicks(v => ({ ...v, [t.id]: p })) : plans());
  const options: [Pick, string][] = [...days.map((k, i): [Pick, string] => [k, i ? dayName(k) : tr('Sutra')]), [KEEP, tr('Ostavi')], [DROP, tr('Obriši')]];
  return (
    <Page open={open} close={close} title={tr('Završi dan')}>
      <Text style={f.text}>{done ? tr`Završeno danas: ${done}. Bravo.` : tr('Sredi ono što je ostalo, pa sutra kreni ispočetka.')}</Text>
      {list.length > 0 ? <><Text style={f.h}>{tr('Šta sa ovim')}</Text>
        <Card>{list.map(t => <View key={t.id} style={x.row}><Text style={s.itemText}>{t.title}</Text>{t.date < today ? <Text style={s.sub}>{tr`Zakazano za ${dayMonth(t.date)}`}</Text> : !!t.time && <Text style={s.sub}>{t.time}</Text>}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={x.bleed} contentContainerStyle={x.chips} accessibilityLabel={t.title}>{options.map(([k, l]) => <Chip key={k} raised label={l} on={pickOf(t) === k} onPress={() => pick(t, k)} />)}</ScrollView></View>)}</Card></>
        : <Card><Text style={s.note}>{tr('Ništa nije ostalo. Dan je gotov.')}</Text></Card>}
      <Text style={f.h}>{tr('Sutra te čeka')}</Text>
      <Card><Text style={s.title}>{load.n ? `${plural(load.n, 'stavka', 'stavke', 'stavki')}, ${tr`oko ${hours(load.min)}`}` : tr('Slobodan dan.')}</Text>
        <Text style={[s.text, load.min > FULL && { color: C.red }]}>{load.min > FULL ? tr('To je mnogo za jedan dan. Prebaci nešto za kasnije.') : tr('Računa se sa kalendarom i onim što prebaciš na sutra.')}</Text></Card>
      {list.length > 0 && <View style={f.stack}><Lime wide label={moved ? tr`Potvrdi (${moved})` : tr('Gotovo')} onPress={() => { if (moved) save(all, moved); close(); }} /></View>}
      {!plus && list.length > 0 && <><Text style={f.note}>{tr('Besplatno sve ide na sutra. Uz Pro za svaku obavezu biraš dan, ostavljaš je ili brišeš.')}</Text><View style={f.row}><Btn label={tr('Pogledaj planove')} onPress={plans} /></View></>}
      {diary && <View style={f.row}><Btn label={tr('Upiši kakav je bio dan')} onPress={diary} /></View>}
    </Page>);
}
const x = sheet(() => ({ row: { paddingVertical: 12 }, bleed: { marginHorizontal: -18, marginTop: 10, flexGrow: 0 }, chips: { gap: 8, paddingHorizontal: 18 } }));
