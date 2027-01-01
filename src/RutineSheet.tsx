// Rutine: pravljenje i vođenje korak po korak.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { dayKey, hhmm } from './brief';
import { face } from './tajmeri';
import { tap } from './etcode/components/haptics';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Fill } from './motion';
import { askNotify, stepEnd } from './notify';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { drop, endsAt, go, inRow, leftNow, MOST_STEPS, moveStep, next, parseRoutine, parseStep, pause, READY_MADE, type Routine, type Routines, runOf, save, start, total } from './rutine';
import { Clock } from './TaskSheet';
import { C, F, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Chip, Heading, Lime, s } from './ui';

/** Zvuk za kraj koraka, i kad je aplikacija zatvorena. Na pauzi i na kraju se sklanja. */
export const ringStep = async (v: Routines, name: (t: string) => string = t => t) => { const q = runOf(v), after = q && q.r.steps[q.run.i + 1]; if (!q || q.run.end === undefined || q.run.end <= Date.now() || !(await askNotify().catch(() => false))) return stepEnd(null); return stepEnd({ at: q.run.end, title: after ? tr`Sledeće: ${name(after.t)}` : tr`Kraj: ${q.r.name}`, body: tr`Gotovo: ${q.step.t}.` }); };
export function RutineSheet({ open, close, now, value, set }: { open: boolean; close: () => void; now: Date; value: Routines; set: (f: (v: Routines) => Routines) => void }) {
  const [edit, setEdit] = useState<Routine | null>(null), [at, setAt] = useState(Date.now()), live = runOf(value), today = dayKey(now), moving = live?.run.end !== undefined;
  useEffect(() => { if (!open) return; setAt(Date.now()); if (!moving) return; const t = setInterval(() => setAt(Date.now()), 500); return () => clearInterval(t); }, [open, moving]); useEffect(() => { if (!open) setEdit(null); }, [open]);
  const act = (fn: (v: Routines) => Routines) => { const v = fn(value); set(() => v); setAt(Date.now()); void tap(); void ringStep(v); return v; };
  const on = (skip: boolean) => { const r = live!.r, v = act(q => next(q, Date.now(), skip)); if (!v.now) { const n = inRow(v, r.id, now); toast(v.days[r.id]?.includes(today) ? (n > 1 ? tr`Gotovo. ${r.name}: ${plural(n, 'dan', 'dana', 'dana')} zaredom.` : tr`Gotovo: ${r.name}.`) : tr('Preskočeno. Sutra je nova prilika.')); } };
  if (edit) { const up = (p: Partial<Routine>) => setEdit({ ...edit, ...p }), old = value.list.some(r => r.id === edit.id); return (
    <Page open={open} close={() => setEdit(null)} form title={old ? edit.name : tr('Nova rutina')}>
      <Field key="naziv" label={tr('Naziv')} value={edit.name} onChangeText={name => up({ name })} maxLength={40} placeholder={tr('Na primer: jutro')} />
      <View key="novi" style={{ marginTop: 20 }}><AddBar label={tr('Nov korak')} hint={tr('Dodaj: istezanje 5')} tip={tr`Najviše ${MOST_STEPS} koraka, od 1 do 180 minuta.`} onAdd={t => { const q = parseStep(t); if (!q || edit.steps.length >= MOST_STEPS) return false; up({ steps: [...edit.steps, q] }); return true; }} /></View>
      {edit.steps.length > 0 && <Card key="koraci">{edit.steps.map((q, i) => <View key={i} style={x.row}><View style={{ flex: 1 }}><Text style={s.itemText}>{q.t}</Text><Text style={s.sub}>{`${q.min} min`}</Text></View>{i > 0 && <Pressable onPress={() => setEdit(moveStep(edit, i, -1))} style={s.hit} accessibilityRole="button" accessibilityLabel={tr`Pomeri gore: ${q.t}`}><View style={{ transform: [{ rotate: '-90deg' }] }}><Icon name="strelica" size={18} color={C.soft} /></View></Pressable>}<Pressable onPress={() => up({ steps: edit.steps.filter((_, j) => j !== i) })} style={s.hit} accessibilityRole="button" accessibilityLabel={`${tr('Obriši')}: ${q.t}`}><Icon name="zatvori" size={16} color={C.soft} /></Pressable></View>)}<Text style={[s.sub, { marginTop: 6 }]}>{tr`Ukupno ${total(edit)} min`}</Text></Card>}
      <View key="kad"><Text style={f.label}>{tr('Podsetnik svaki dan')}</Text><View style={x.wrap}>{edit.at ? <><View style={x.clock}><Clock value={edit.at} set={v => up({ at: v })} /></View><Btn red label={tr('Skloni')} onPress={() => up({ at: undefined })} /></> : <Chip label={tr('Dodaj vreme')} on={false} onPress={() => { void askNotify().catch(() => {}); up({ at: '07:00' }); }} />}</View></View>
      <View key="sacuvaj" style={{ marginTop: 24 }}><Lime wide label={tr('Sačuvaj')} onPress={() => { if (!edit.name.trim()) return toast(tr('Upiši naziv.')); if (!edit.steps.length) return toast(tr('Dodaj bar jedan korak.')); const { at: when, ...r } = edit; set(v => save(v, { ...r, name: edit.name.trim(), ...(when && { at: when }) })); setEdit(null); }} /></View>
      {old && <View key="brisi" style={f.row}><Btn red label={tr('Obriši')} onPress={() => { const was = value; set(v => drop(v, edit.id)); if (value.now?.id === edit.id) void stepEnd(null); setEdit(null); toastUndo(tr`Obrisano: ${edit.name}`, () => set(() => was)); }} /></View>}
    </Page>); }
  if (live) { const { r, run, step } = live, left = leftNow(run, at), late = left < 0, after = r.steps[run.i + 1]; return (
    <Page open={open} close={close} title={r.name}>
      <Card key="korak"><Text style={s.sub}>{tr`Korak ${run.i + 1} od ${r.steps.length}`}</Text><Text style={x.step}>{step.t}</Text><Text style={[x.big, late && { color: '#FFC22E' }]}>{late ? `+${face(-left)}` : face(left)}</Text>
        <View style={x.track}><Fill style={x.fill} part={Math.max(0, Math.min(1, left / (step.min * 60e3)))} /></View><Text style={[s.sub, { marginTop: 10 }]}>{[after ? tr`Posle: ${after.t}` : tr('Ovo je poslednji korak'), tr`kraj oko ${hhmm(endsAt(r, run, at))}`].join(', ')}</Text>
        <View style={{ marginTop: 18 }}><Lime wide label={after ? tr('Gotovo, dalje') : tr('Završi rutinu')} onPress={() => on(false)} /></View>
        <View style={f.row}><Btn inset label={moving ? tr('Pauza') : tr('Nastavi')} onPress={() => act(v => (moving ? pause(v, Date.now()) : go(v, Date.now())))} /><Btn inset label={tr('Preskoči')} onPress={() => on(true)} /><Btn inset red label={tr('Prekini')} onPress={() => act(v => ({ ...v, now: null }))} /></View></Card>
      <Card key="svi">{r.steps.map((q, i) => <View key={i} style={x.row}><View style={[x.dot, i < run.i && { backgroundColor: C.accent }, i === run.i && { borderColor: C.accent }]} /><Text style={[s.itemText, { flex: 1 }, i < run.i && { color: C.soft }]}>{q.t}</Text><Text style={s.sub}>{`${q.min} min`}</Text></View>)}</Card>
    </Page>); }
  const ready = READY_MADE.filter(t => !value.list.some(r => r.name === tr(t.name)));
  return (
    <Page open={open} close={close} title={tr('Rutine')}>
      <AddBar key="dodaj" label={tr('Nova rutina')} hint={tr('Dodaj: jutro: voda 1, tuš 10')} onAdd={t => { const r = parseRoutine(t); if (!r) return false; const full = { ...r, id: `${Date.now()}` }; if (r.steps.length) set(v => save(v, full)); else setEdit(full); return true; }} />
      {value.list.map(r => { const n = inRow(value, r.id, now), done = value.days[r.id]?.includes(today); return <Card key={r.id}><Pressable onPress={() => setEdit(r)} style={x.row} accessibilityRole="button" accessibilityLabel={tr`Izmeni: ${r.name}`}><View style={{ flex: 1 }}><Text style={s.title}>{r.name}</Text><Text style={s.sub}>{[plural(r.steps.length, 'korak', 'koraka', 'koraka'), `${total(r)} min`, r.at, n > 0 && tr`${plural(n, 'dan', 'dana', 'dana')} zaredom`].filter(Boolean).join(', ')}</Text></View><Icon name="strelica" size={18} color={C.soft} /></Pressable>
        <View style={f.row}><Lime label={done ? tr('Kreni opet') : tr('Kreni')} onPress={() => act(v => start(v, r.id, Date.now()))} />{done && <Text style={s.sub}>{tr('Danas je gotovo')}</Text>}</View></Card>; })}
      {!value.list.length && <Card key="prazno"><Text style={s.text}>{tr('Rutina te vodi korak po korak, sa odbrojavanjem i zvukom kad je vreme za sledeći. Počni od gotove ili napravi svoju.')}</Text></Card>}
      {ready.length > 0 && <View key="gotove"><Heading title={tr('Gotove rutine')} /><Card>{ready.map(t => <Pressable key={t.name} onPress={() => setEdit({ id: `${Date.now()}`, name: tr(t.name), steps: t.steps.map(([q, min]) => ({ t: tr(q), min })) })} style={x.row} accessibilityRole="button"><View style={{ flex: 1 }}><Text style={s.itemText}>{tr(t.name)}</Text><Text style={s.sub}>{t.steps.map(q => tr(q[0])).join(', ')}</Text></View><Icon name="plus" size={18} color={C.accent} /></Pressable>)}</Card></View>}
      <Text key="nota" style={f.note}>{tr('Ostaje na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingVertical: 6 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }, clock: { width: 120, flexDirection: 'row' }, step: { color: C.text, fontFamily: F.head, fontSize: 30, lineHeight: 38, marginTop: 4 }, big: { color: C.accent, fontFamily: F.head, fontSize: 56, lineHeight: 66 }, track: { height: 8, borderRadius: 4, backgroundColor: C.high, overflow: 'hidden', marginTop: 8 }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent }, dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: C.line } }));
