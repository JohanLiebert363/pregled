// Kartica u pregledu i strana Zdravlje: koraci, san i poslednjih sedam dana.
import { type ReactNode, useState } from 'react';
import { Switch, Text, View } from 'react-native';
import { shortDay } from './brief';
import { tr } from './i18n';
import { Icon } from './icons';
import { f, Page } from './Page';
import { Pressable } from './press';
import type { Settings } from './store';
import { healthSettings, installHealth } from './telefon';
import { C, F, sheet } from './theme';
import { Card, Heading, Lime, s } from './ui';
import type { HealthApi } from './useHealth';
import { count, duration, GOAL, goalText, type Health, PHASES, sleepText, stepsText, usualSleep, usualSteps } from './zdravlje';

const PHASE = { dubok: 'Dubok san', rem: 'REM faza', lagan: 'Lagan san', budan: 'Budno vreme' } as const;

const Bar = ({ part, label }: { part: number; label: string }) => (
  <View style={x.track} accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: Math.round(Math.min(1, part) * 100) }}><View style={[x.fill, { width: `${Math.min(1, part) * 100}%` }]} /></View>);
const Line = ({ icon, title, text, children }: { icon: 'koraci' | 'san'; title: string; text: string; children?: ReactNode }) => (
  <View style={x.line}><View style={x.dot}><Icon name={icon} color={C.ink} size={24} /></View><View style={{ flex: 1 }}><Text style={s.title}>{title}</Text>{children}<Text style={s.text}>{text}</Text></View></View>);

function Now({ h, goal }: { h: Health; goal: number }) {
  const t = h.days[h.days.length - 1];
  return (<>
    {h.can.steps && <Line icon="koraci" title={t.steps === null ? tr('Još nema koraka') : stepsText(t.steps)} text={t.steps === null ? tr`Cilj je ${count(goal)}.` : goalText(t.steps, goal)}>
      {t.steps !== null && <Bar part={t.steps / goal} label={tr('Koraci do cilja')} />}</Line>}
    {h.can.sleep && <Line icon="san" title={t.sleep ? tr`${duration(t.sleep.min)} sna` : tr('Nema podatka o snu')} text={t.sleep ? sleepText(t.sleep, usualSleep(h)) : tr('Pojavi se kad ga upiše sat ili Samsung Health.')} />}</>);
}

/** Bez dozvole nudi povezivanje, a „Ne sada” isključuje karticu. */
export function HealthCard({ api, goal, open, hide }: { api: HealthApi; goal: number; open: () => void; hide: () => void }) {
  if (api.state === 'nema') return null;
  if (!api.on) return (
    <Card><Line icon="koraci" title={tr('Dodaj korake i san')} text={tr('Iz Samsung Health-a, sata ili samog telefona. Podaci ostaju na telefonu.')} />
      <View style={x.buttons}><Lime label={tr('Poveži')} onPress={open} /><Pressable onPress={hide} style={x.no} accessibilityRole="button"><Text style={s.link}>{tr('Ne sada')}</Text></Pressable></View></Card>);
  return (
    <View><Heading title={tr('Zdravlje')} link={tr('Sedam dana')} onLink={open} />
      <Card>{api.data ? <Now h={api.data} goal={goal} /> : <><Text style={s.text}>{api.failed ? tr('Koraci i san nisu pročitani. Povuci nadole da pokušaš ponovo.') : tr('Dozvola za korake i san nije uključena.')}</Text>
        {!api.failed && <View style={x.buttons}><Lime label={tr('Poveži')} onPress={open} /></View>}</>}</Card></View>);
}

/** Stubići za sedam dana. Dodir na stubić ispisuje njegovu vrednost iznad. */
function Week({ days, value, say, goal, note }: { days: string[]; value: (number | null)[]; say: (n: number) => string; goal?: number; note: string }) {
  const [at, pick] = useState(days.length - 1), top = Math.max(goal ?? 0, ...value.map(v => v ?? 0), 1), now = value[at], H = 120;
  return (
    <Card><Text style={x.big}>{now === null ? tr('Nema podatka') : say(now)}</Text><Text style={s.text}>{at === days.length - 1 ? tr('Danas') : at === days.length - 2 ? tr('Juče') : shortDay(days[at])}</Text>
      <View style={x.plot}>{goal !== undefined && <View style={[x.goal, { bottom: 30 + (goal / top) * H }]} />}
        {days.map((d, i) => <Pressable key={d} style={x.col} onPress={() => pick(i)} accessibilityRole="button" accessibilityState={{ selected: i === at }} accessibilityLabel={`${shortDay(d)}: ${value[i] === null ? tr('Nema podatka') : say(value[i])}`}>
          <View style={[x.bar, { height: value[i] ? Math.max(4, (value[i] / top) * H) : 2 }, i === at ? { backgroundColor: C.accent } : !value[i] && { backgroundColor: C.line }]} /><Text style={[x.day, i === at && { color: C.text }]}>{shortDay(d)}</Text></Pressable>)}</View>
      <Text style={s.text}>{note}</Text></Card>);
}

export function HealthSheet({ open, close, api, value, set }: { open: boolean; close: () => void; api: HealthApi; value: Settings; set: (f: (s: Settings) => Settings) => void }) {
  const h = api.data, goal = value.steps, days = h?.days.map(d => d.key) ?? [], night = h?.days[h.days.length - 1].sleep, steps = h && usualSteps(h), sleep = h && usualSleep(h);
  const step = (by: number) => set(v => ({ ...v, steps: Math.min(GOAL.max, Math.max(GOAL.min, v.steps + by)) }));
  const help = <><Text style={f.h}>{tr('Kako stižu podaci')}</Text>
    <Text style={f.note}>{tr('Koraci i san dolaze iz Health Connect-a, dela Androida preko kog aplikacije dele zdravstvene podatke. Pregled ih samo čita.')}</Text>
    <Text style={f.note}>{tr('Za Samsung Health: otvori ga, pa Podešavanja, Health Connect, i dozvoli mu da upisuje korake i san. San postoji samo ako ga meri sat, prsten ili telefon.')}</Text>
    {api.state === 'ima' && <View style={f.row}><Pressable style={f.btn} accessibilityRole="button" onPress={healthSettings}><Text style={f.btnText}>{tr('Otvori Health Connect')}</Text></Pressable></View>}</>;
  return (
    <Page open={open} close={close} title={tr('Zdravlje')}>
      {!h && <><Text style={f.text}>{tr('Pregled može da pokaže tvoje korake i san, za danas i za poslednjih sedam dana.')}</Text>
        <Text style={f.note}>{tr('Čita samo korake i san, i samo dok je aplikacija otvorena. Podaci ostaju na telefonu: ne idu na server ni AI-ju na internetu.')}</Text>
        {api.state === 'instaliraj' ? <><Text style={f.note}>{tr('Na ovom telefonu prvo treba instalirati ili ažurirati Health Connect iz Play prodavnice.')}</Text><View style={f.row}><Lime label={tr('Instaliraj Health Connect')} onPress={installHealth} /></View></>
          : api.state === 'ima' ? <View style={f.row}><Lime label={tr('Poveži korake i san')} onPress={() => { void api.connect(); }} /></View> : <Text style={f.note}>{tr('Ovaj telefon nema Health Connect. Potreban je Android 9 ili noviji.')}</Text>}
        {api.blocked && <Text style={f.bad}>{tr('Nije dozvoljeno. Ako se prozor više ne pojavljuje, otvori Health Connect, pa dozvole za aplikacije, i uključi Pregled.')}</Text>}
        {api.failed && <Text style={f.bad}>{tr('Koraci i san nisu pročitani. Zatvori aplikaciju i pokušaj ponovo.')}</Text>}</>}
      {h && <>
        <Card><Now h={h} goal={goal} /></Card>
        {h.can.steps && <><Heading title={tr('Koraci')} /><Week days={days} value={h.days.map(d => d.steps)} say={stepsText} goal={goal} note={steps === null ? tr('Linija je dnevni cilj.') : tr`Prosek je ${count(steps!)} dnevno. Linija je dnevni cilj.`} />
          <View style={[f.between, { marginTop: 10 }]}><Text style={f.text}>{tr('Dnevni cilj')}</Text><View style={x.goalRow}>
            <Pressable style={x.step} accessibilityRole="button" accessibilityLabel={tr('Manji cilj')} onPress={() => step(-GOAL.step)}><Icon name="minus" color={C.accent} /></Pressable><Text style={x.goalText}>{count(goal)}</Text>
            <Pressable style={x.step} accessibilityRole="button" accessibilityLabel={tr('Veći cilj')} onPress={() => step(GOAL.step)}><Icon name="plus" color={C.accent} /></Pressable></View></View></>}
        {h.can.sleep && <><Heading title={tr('San')} /><Week days={days} value={h.days.map(d => d.sleep?.min ?? null)} say={duration} note={sleep === null ? tr('Noć se računa u dan buđenja.') : tr`Prosek je ${duration(sleep!)}. Noć se računa u dan buđenja.`} />
          {night && PHASES.some(p => night.phases[p]) && <Card><Text style={s.title}>{tr('Prošla noć')}</Text>{PHASES.filter(p => night.phases[p]).map(p => <View key={p} style={x.phase}><Text style={s.itemText}>{tr(PHASE[p])}</Text><Text style={s.itemText}>{duration(night.phases[p]!)}</Text></View>)}</Card>}</>}
        {(!h.can.steps || !h.can.sleep) && <><Text style={f.note}>{h.can.steps ? tr('San nije dozvoljen.') : tr('Koraci nisu dozvoljeni.')}</Text><View style={f.row}><Pressable style={f.btn} accessibilityRole="button" onPress={() => { void api.connect(); }}><Text style={f.btnText}>{tr('Dozvoli i to')}</Text></Pressable></View></>}
        <View style={[f.between, { marginTop: 22 }]}><Text style={f.text}>{tr('Kartica u pregledu')}</Text><Switch accessibilityLabel={tr('Kartica u pregledu')} value={value.cards.zdravlje} onValueChange={zdravlje => set(v => ({ ...v, cards: { ...v.cards, zdravlje } }))} trackColor={{ true: C.lime, false: C.line }} thumbColor={value.cards.zdravlje ? C.text : C.soft} /></View>
      </>}
      {help}
      {api.on && <><Text style={f.note}>{tr('Kad prekineš vezu, Pregled odmah prestaje da čita korake i san.')}</Text><View style={f.row}><Pressable style={f.btn} accessibilityRole="button" onPress={() => { void api.disconnect(); }}><Text style={[f.btnText, { color: C.red }]}>{tr('Prekini vezu')}</Text></Pressable></View></>}
      <Text style={f.note}>{tr('Ovo nije medicinski uređaj ni zdravstveni savet.')}</Text>
    </Page>);
}

const x = sheet(() => ({
  line: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 7 }, dot: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center' },
  track: { height: 8, borderRadius: 4, backgroundColor: C.high, marginTop: 7, marginBottom: 4, overflow: 'hidden' }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent },
  buttons: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }, no: { height: 46, paddingHorizontal: 12, justifyContent: 'center' },
  big: { color: C.text, fontFamily: F.head, fontSize: 28, lineHeight: 34 }, plot: { flexDirection: 'row', height: 150, marginTop: 14, marginBottom: 6 }, goal: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: C.soft },
  col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' }, bar: { width: 22, borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: C.soft }, day: { height: 30, lineHeight: 30, color: C.soft, fontFamily: F.body, fontSize: 14 },
  goalRow: { flexDirection: 'row', alignItems: 'center', gap: 6 }, step: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' }, goalText: { minWidth: 70, textAlign: 'center', color: C.text, fontFamily: F.head, fontSize: 18 },
  phase: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 7 },
}));
