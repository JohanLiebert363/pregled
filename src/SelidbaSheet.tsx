// Prelazak iz druge aplikacije. Pre upisa se vidi koliko čega ima, a sve može da se vrati jednim dodirom.
import { useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { backupSupported, openText } from './backupFile';
import type { Task } from './brief';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { Btn, f, Field, Page } from './Page';
import { repeating, repeatLabel } from './repeat';
import { type Moved, readMoved, ready } from './selidba';
import { C, sheet } from './theme';
import { Card, Chip, Heading, Lime, s } from './ui';
import type { Zapis } from './zapisi';

const HOW: [string, string][] = [
  ['Todoist', 'Na računaru otvori projekat, pa u meniju sa tri tačke izaberi izvoz u CSV. Svaki projekat je poseban fajl.'],
  ['TickTick', 'Na računaru otvori podešavanja, pa nalog, i napravi rezervnu kopiju. Dobija se jedan CSV fajl.'],
  ['Google Tasks', 'Na takeout.google.com izaberi samo Tasks. Raspakuj preuzeti fajl i izaberi Tasks.json.'],
  ['Google Keep', 'Na takeout.google.com izaberi samo Keep. Svaka beleška je poseban JSON fajl.'],
  ['Trello', 'U meniju table izaberi štampanje i izvoz, pa JSON.'],
  ['Kalendar', 'Google, Apple i Outlook kalendar izvoze ICS fajl. Prošli događaji se ne prenose.'],
  ['Tabela', 'CSV sa kolonom Naziv ili Title. Kolone za datum, vreme i listu nisu obavezne.'],
];
export function SelidbaSheet({ open, close, tasks, notes, add }: { open: boolean; close: () => void; tasks: Task[]; notes: Zapis[]; add: (t: Omit<Task, 'id'>[], n: string[]) => void }) {
  const [got, setGot] = useState<Moved | null>(null), [bad, setBad] = useState(''), [how, setHow] = useState<string>(), [lists, setLists] = useState(true), [text, setText] = useState('');
  useEffect(() => { if (open) { setGot(null); setBad(''); setText(''); setLists(true); } }, [open]);
  const r = useMemo(() => got && ready(got, tasks, notes.map(n => n.text), new Date(), lists), [got, lists, tasks, notes]);
  const read = (t: string) => { const m = readMoved(t); setGot(m === 'zip' ? null : m); setBad(m === 'zip' ? tr('To je ZIP. Raspakuj ga u aplikaciji za fajlove, pa izaberi fajl iz njega.') : m ? '' : tr('Taj fajl ne prepoznajem. Pogledaj ispod kako se izvozi.')); };
  const pick = () => { setBad(''); openText().then(t => { if (t !== undefined) read(t); }, () => setBad(tr('Fajl nije otvoren. Pokušaj ponovo.'))); };
  const left: [number, string][] = got && r ? [[got.done, tr('Završeno, ne prenosi se')], [r.late, tr('Kasni, ide na danas')], [r.twice, tr('Već imaš')], [r.past, tr('Prošli događaji')], [r.lost, tr('Ponavljanje ili datum koji ne umem da pročitam')], [r.over, tr('Preko granice od 500')]].filter(q => q[0]) as [number, string][] : [];
  const any = !!r && r.tasks.length + r.notes.length > 0;
  return (
    <Page open={open} close={close} title={tr('Preseli se')}>
      <Text style={f.text}>{tr('Izvezi obaveze iz stare aplikacije u fajl, pa ga izaberi ovde. Fajl ostaje na telefonu.')}</Text>
      {backupSupported ? <View style={f.row}>{got ? <Btn label={tr('Izaberi drugi fajl')} onPress={pick} /> : <Lime label={tr('Izaberi fajl')} onPress={pick} />}</View>
        : <><Field label={tr('Nalepi sadržaj fajla')} tall value={text} onChangeText={setText} maxLength={400000} />{!!text.trim() && <View style={f.row}><Btn label={tr('Pročitaj')} onPress={() => read(text)} /></View>}</>}
      {!!bad && <Text style={f.bad} accessibilityLiveRegion="polite">{bad}</Text>}
      {got && r && <><Heading title={tr(got.from)} />
        {any ? <Card>
          {r.tasks.slice(0, 5).map((t, i) => <View key={i} style={s.item}><View style={{ flex: 1 }}><Text style={s.itemText} numberOfLines={2}>{t.title}</Text><Text style={s.sub}>{[repeating(t) ? repeatLabel(t) : dayMonth(t.date), t.time, t.steps?.length ? plural(t.steps.length, 'korak', 'koraka', 'koraka') : ''].filter(Boolean).join(', ')}</Text></View></View>)}
          {r.tasks.length > 5 && <Text style={[s.sub, { paddingVertical: 10 }]}>{tr`i još ${r.tasks.length - 5}`}</Text>}
          {r.notes.length > 0 && <View style={s.item}><View style={{ flex: 1 }}><Text style={s.itemText}>{plural(r.notes.length, 'beleška', 'beleške', 'beleški')}</Text><Text style={s.sub}>{tr('Obaveze bez datuma idu u beleške kao spisak.')}</Text></View></View>}
        </Card> : <Text style={f.text}>{tr('U ovom fajlu nema ničega novog.')}</Text>}
        {left.length > 0 && <View style={{ marginTop: 14, gap: 6 }}>{left.map(([n, l]) => <View key={l} style={{ flexDirection: 'row', gap: 12 }}><Text style={[s.sub, { flex: 1 }]}>{l}</Text><Text style={[s.sub, { color: C.text }]}>{n}</Text></View>)}</View>}
        {got.items.some(i => i.list) && <View style={[x.wrap, { marginTop: 14 }]}><Chip label={tr('Dodaj naziv liste kao oznaku')} on={lists} onPress={() => setLists(v => !v)} /></View>}
        {any && <View style={f.stack}><Lime wide label={tr`Prenesi (${r.tasks.length + r.notes.length})`} onPress={() => add(r.tasks, r.notes)} /></View>}</>}
      <Heading title={tr('Kako se izvozi')} />
      <View style={[x.wrap, { marginTop: 10 }]}>{HOW.map(([n]) => <Chip key={n} label={tr(n)} on={how === n} onPress={() => setHow(h => (h === n ? undefined : n))} />)}</View>
      {!!how && <Text style={[f.text, { marginTop: 12 }]}>{tr(HOW.find(h => h[0] === how)![1])}</Text>}
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 } }));
