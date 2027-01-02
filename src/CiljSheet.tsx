// „Cilj u plan": AI podeli cilj na korake sa datumom, a korisnik izabere koje da upiše.
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { explain, splitGoal, type Step, useAccount, wakeAI } from './account';
import { aboutUser } from './ai';
import { addDays, dayKey, notPast, type Task } from './brief';
import { Btn, f, Field, Page } from './Page';
import { whenText } from './poruke';
import { Pressable } from './press';
import { C } from './theme';
import { Card, Check, Chip, Lime, s } from './ui';
import { cleanText } from './unos';
import { tr } from './i18n';

const TERMS = [[7, 'Nedelju dana'], [14, 'Dve nedelje'], [30, 'Mesec dana'], [90, 'Tri meseca']] as const;
type Piece = Step & { id: number; on: boolean };
export function CiljSheet({ open, close, busyDays, plus, plans, account, add }: { open: boolean; close: () => void; /** Broj obaveza po danu, bez naziva. */ busyDays: () => string; plus: boolean; plans: () => void; account: () => void; add: (l: Omit<Task, 'id'>[]) => void }) {
  const inside = useAccount().stage === 'prijavljen', [goal, setGoal] = useState(''), [days, setDays] = useState<number>(30), [list, setList] = useState<Piece[]>([]), [busy, setBusy] = useState(false), [bad, setBad] = useState(''), job = useRef(0);
  useEffect(() => { job.current++; setBusy(false); setBad(''); if (open) { setList([]); if (plus) wakeAI(); } }, [open]);
  const run = async () => {
    if (busy) return; if (!plus) return plans(); if (!inside) return account();
    const said = cleanText(goal); if (!said) return setBad(tr('Upiši cilj.'));
    const id = ++job.current, mine = () => id === job.current, now = new Date(), today = dayKey(now), until = dayKey(addDays(now, days)); setBusy(true); setBad(''); setList([]);
    try {
      const got = await splitGoal({ tekst: said, danas: today, rok: until, zauzeto: busyDays(), o_meni: aboutUser(false).slice(0, 6000) });
      if (mine()) { setList(got.map((g, i) => ({ ...g, naslov: cleanText(g.naslov).slice(0, 120), datum: g.datum > until ? until : notPast(g.datum, g.vreme || undefined, now), id: i, on: true }))); if (!got.length) setBad(tr('AI nije mogao da podeli ovo na korake. Napiši cilj malo konkretnije.')); }
    } catch (e) { if (mine()) setBad(explain(e)); }
    if (mine()) setBusy(false);
  };
  const chosen = list.filter(p => p.on), note = cleanText(goal).slice(0, 60);
  const save = () => { add(chosen.map(p => ({ title: p.naslov, date: p.datum, ...(p.vreme && { time: p.vreme }), len: p.minuta, done: false, note }))); setGoal(''); close(); };
  return (
    <Page open={open} close={close} title={tr('Cilj u plan')}>
      <Text style={f.text}>{tr('Napiši šta hoćeš da postigneš. AI to podeli na male korake sa datumom, a ti izabereš koje da upišeš.')}</Text>
      <Field label={tr('Tvoj cilj')} tall value={goal} onChangeText={setGoal} maxLength={600} placeholder={tr('Na primer: da spremim ispit iz matematike, ili da istrčim 5 km')} />
      <Text style={f.label}>{tr('Koliko vremena imaš')}</Text><View style={[f.row, { marginTop: 0 }]} accessibilityRole="tablist">{TERMS.map(([n, l]) => <Chip key={n} label={tr(l)} on={days === n} onPress={() => setDays(n)} />)}</View>
      <View style={f.stack}><Lime wide label={!plus ? tr('Napravi plan, uz Pro') : !inside ? tr('Prijavi se') : tr('Napravi plan')} onPress={() => { void run(); }} /></View>
      {busy && <View style={[f.row, { marginTop: 24 }]}><ActivityIndicator color={C.accent} /><Text style={f.note}>{tr('Delim cilj na korake.')}</Text></View>}
      {!!bad && <Text style={f.bad} accessibilityLiveRegion="polite">{bad}</Text>}
      {list.length > 0 && <><Text style={f.h}>{tr('Koraci#cilj')}</Text>
        <Card>{list.map(p => <Pressable key={p.id} onPress={() => setList(l => l.map(q => (q.id === p.id ? { ...q, on: !q.on } : q)))} style={[s.item, { gap: 8, minHeight: 64 }]} accessibilityRole="checkbox" accessibilityState={{ checked: p.on }} accessibilityLabel={p.naslov}>
          <View style={{ flex: 1, opacity: p.on ? 1 : 0.45 }}><Text style={s.itemText}>{p.naslov}</Text><Text style={s.sub}>{`${whenText({ date: p.datum, time: p.vreme || undefined })}, ${tr`${p.minuta} min`}`}</Text></View><View style={s.hit}><Check on={p.on} /></View></Pressable>)}</Card>
        {chosen.length > 0 && <View style={f.stack}><Lime wide label={tr`Upiši (${chosen.length})`} onPress={save} /></View>}
        <View style={f.row}><Btn label={tr('Napravi drugačiji')} onPress={() => { void run(); }} /></View>
        <Text style={f.note}>{tr('AI može da pogreši. Važne stvari proveri.')}</Text></>}
      <Text style={f.note}>{tr('AI dobija cilj, rok, ono što si mu rekao o sebi i samo broj tvojih obaveza po danu.')}</Text>
    </Page>);
}
