// Mejl u aplikaciji: spisak sažetih mejlova, veza sa sandučetom i kartica u Pregledu. Koriste ga planovi Pro i Business.
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useAccount } from './account';
import { dayKey, hhmm } from './brief';
import { dayMonth } from './dates';
import { Btn, f, Page } from './Page';
import { BoxSheet, MailSheet, myMail } from './PosaoSheets';
import { checkMail, disconnectBox, type Inbox, type MailItem, markRead, useInbox } from './posta';
import { Pressable } from './press';
import { useStored } from './store';
import { mailSupported } from './telefon';
import { C, F, sheet } from './theme';
import { Card, Heading, Lime, s } from './ui';
import { tr } from './i18n';

const when = (t: number, now: Date) => (!t ? '' : dayKey(new Date(t)) === dayKey(now) ? hhmm(t) : dayMonth(dayKey(new Date(t))));
export const MailRow = ({ m, now, name, open }: { m: MailItem; now: Date; name?: string; open: (m: MailItem) => void }) => (
  <Pressable onPress={() => { markRead(m.id); open(m); }} style={x.row} accessibilityRole="button"><View style={[x.dot, !m.read && { backgroundColor: C.accent }]} /><View style={{ flex: 1 }}>
    <Text style={[s.itemText, !m.read && { fontFamily: F.strong }]} numberOfLines={1}>{name ?? m.name}</Text><Text style={x.note} numberOfLines={3}>{m.note || m.subject}</Text>{!!m.todo && <Text style={x.why}>{m.todo}</Text>}</View><Text style={s.sub}>{when(m.at, now)}</Text></Pressable>);

export function MailList({ now, name, open, work }: { now: Date; name?: (from: string) => string | undefined; open: (m: MailItem) => void; /** Sanduče firme. */ work?: boolean }) {
  const box = useInbox(), own = myMail(useAccount()), [adding, setAdding] = useState<string | null>(null), last = useRef(''), [cut, setCut] = useState(false);
  if (adding !== null) last.current = adding;
  return <>
    {!box.email ? <Card><Text style={s.title}>{work ? tr('Poveži poslovni mejl') : tr('Poveži svoj mejl')}</Text><Text style={s.text}>{mailSupported ? tr('AI sam čita nove mejlove i javi ti ko šta traži i do kada.') : tr('Pošta radi samo u instaliranoj aplikaciji na Androidu.')}</Text>{mailSupported && !!own && <Text style={[s.itemText, { marginTop: 10 }]}>{own}</Text>}{mailSupported && <View style={f.row}>{own ? <><Lime label={tr('Poveži ovaj nalog')} onPress={() => setAdding(own)} /><Btn inset label={tr('Drugi mejl')} onPress={() => setAdding('')} /></> : <Lime label={tr('Poveži poštu')} onPress={() => setAdding('')} />}</View>}</Card> : <>
      <Heading title={box.email} link={box.busy ? undefined : tr('Osveži')} onLink={() => { void checkMail(); }} />
      {!!box.error && <Text style={s.warn}>{box.error}</Text>}{box.busy && <ActivityIndicator color={C.accent} style={{ marginTop: 14, alignSelf: 'flex-start' }} accessibilityLabel={tr('Čitam poštu')} />}
      <Card>{box.items.map(m => <MailRow key={m.id} m={m} now={now} name={name?.(m.from)} open={open} />)}{!box.items.length && !box.busy && <Text style={s.note}>{tr('Nema novih mejlova.')}</Text>}</Card>
      {cut ? <><Text style={f.note}>{tr('Lozinka i sažeci se brišu sa telefona. Mejlovi u sandučetu ostaju.')}</Text><View style={f.row}><Btn red label={tr('Prekini vezu')} onPress={() => { setCut(false); void disconnectBox(); }} /><Btn label={tr('Odustani')} onPress={() => setCut(false)} /></View></>
        : <Pressable style={f.link} accessibilityRole="button" onPress={() => setCut(true)}><Text style={f.btnText}>{tr('Prekini vezu sa poštom')}</Text></Pressable>}</>}
    <BoxSheet open={adding !== null} start={last.current} close={() => setAdding(null)} work={work} /></>;
}

export function PostaSheet({ open, close, now, reply }: { open: boolean; close: () => void; now: Date; /** AI piše odgovor, uz plan Business. */ reply: boolean }) {
  const [mail, setMail] = useState<MailItem | null>(null);
  useEffect(() => { if (open) void checkMail(); else setMail(null); }, [open]);
  return <Page open={open} close={close} title={tr('Mejl')}><MailList now={now} open={setMail} /><MailSheet mail={mail} close={() => setMail(null)} reply={reply} /></Page>;
}

/** U Pregledu za plan Pro: važni nepročitani mejlovi, ili jednom ponuda da se mejl poveže. */
export function MailCard({ box, now, open }: { box: Inbox; now: Date; open: () => void }) {
  const [hidden, setHidden, ready] = useStored('posta-ponuda', false), hot = box.items.filter(m => m.hot && !m.read);
  if (box.email) return hot.length ? <View><Heading title={tr('Važna pošta')} link={tr('Sva pošta')} onLink={open} /><Card>{hot.slice(0, 3).map(m => <MailRow key={m.id} m={m} now={now} open={open} />)}</Card></View> : null;
  if (!ready || hidden || !mailSupported) return null;
  return <Card><Text style={s.title}>{tr('Poveži svoj mejl')}</Text><Text style={s.text}>{tr('AI sam čita nove mejlove i javi ti ko šta traži i do kada.')}</Text>
    <View style={f.row}><Lime label={tr('Poveži poštu')} onPress={open} /><Btn inset label={tr('Ne sada')} onPress={() => setHidden(true)} /></View></Card>;
}
const x = sheet(() => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingVertical: 8 }, why: { color: C.accent, fontFamily: F.strong, fontSize: 14, marginTop: 2 }, note: { color: C.soft, fontFamily: F.body, fontSize: 15, lineHeight: 20, marginTop: 1 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: 'transparent' },
}));
