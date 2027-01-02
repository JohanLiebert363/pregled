import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Linking, ScrollView, Text, View } from 'react-native';
import { TextInput } from './TextInput';
import { backTo } from './Page';
import { Modal } from './Modal';
import { Pressable } from './press';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { addDays, dayKey, dayName, pad, shortDay, type Task, weekdayName } from './brief';
import { dayMonth } from './dates';
import { Icon } from './icons';
import { pointsOf, USUAL, WORTH } from './poeni';
import { firstDay, follow, lives, MAX_N, MAX_POSLE, nthLabel, nths, posleLabel, type Rep, repeating, repeatLabel, WEEK } from './repeat';
import { Mesec } from './Mesec';
import { C, F, sheet } from './theme';
import { Chip, Lime } from './ui';
import { low, tr } from './i18n';
import { Trip } from './Trip';
import { cleanInfo, linksIn, MOST_INFO } from './detalji';
import { toast } from './toast';
import { cleanSteps, MOST_STEPS, STEP_LEN, stepsFor } from './koraci';

const REMIND: [number, string][] = [[15, '15 min ranije'], [60, 'Sat ranije'], [120, 'Dva sata ranije'], [1440, 'Dan ranije']];
/** Sat koji se i upisuje, na primer 9, 930, 9:30 ili 18.45. Nedovršeno ili pogrešno ostaje na starom vremenu. */
export function Clock({ value, set }: { value: string; set: (t: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const read = (v: string) => { const m = /^\s*([01]?\d|2[0-3])(?:[:., ]?([0-5]\d))?\s*h?\s*$/.exec(v); return m && `${pad(+m[1])}:${m[2] ?? '00'}`; };
  // Upisano važi odmah, da se ne izgubi ako se dodirne Sačuvaj dok je polje još otvoreno.
  return <TextInput style={x.clock} value={draft ?? value} onFocus={() => setDraft(value)} onBlur={() => setDraft(null)} onChangeText={v => { setDraft(v); const at = read(v); if (at) set(at); }} selectTextOnFocus maxLength={5} keyboardType="numbers-and-punctuation" returnKeyType="done" accessibilityLabel={tr('Vreme#sat')} />;
}
/** Izmena obaveze: naziv, dan, vreme i ponavljanje. */
export function TaskSheet({ task, date, close, save, remove, only, skip, nag, copy }: { /** Ista takva obaveza, kao nova. */ copy: (t: Task) => void; /** Bez plana Pro, „dok ne završim” otvara planove. */ nag?: () => void; task: Task | null; /** Dan na koji je dodirnuto, kad se obaveza ponavlja. */ date?: string; close: () => void; save: (t: Task) => void; remove: (t: Task) => void; only: (t: Task, date: string) => void; skip: (t: Task, date: string) => void }) {
  const inset = useSafeAreaInsets();
  const [t, setT] = useState<Task | null>(task);
  const [one, setOne] = useState(false), [cal, setCal] = useState(false), [late, setLate] = useState(false), [end, setEnd] = useState(false), [korak, setKorak] = useState('');
  useEffect(() => { if (task) { setT(task); setOne(false); setCal(false); setLate(false); setEnd(false); setKorak(''); } }, [task]);
  if (!t) return null;
  const now = new Date(), every = t.every ?? [], after = one ? 0 : t.posle ?? 0, mode = one ? '' : t.rep?.u ?? (every.length ? 'n' : ''), n = t.rep?.n ?? 1, both = !!task && repeating(task) && !!date, patch = (p: Partial<Task>) => setT({ ...t, ...p, ...(p.date && !('rep' in p) && { rep: follow(t.rep, p.date) }) });
  const days = Array.from({ length: 8 }, (_, i) => dayKey(addDays(now, i)));
  if (!days.includes(t.date)) days.unshift(t.date); // daleki ili prošli dan
  const min = t.time ? +t.time.slice(0, 2) * 60 + +t.time.slice(3) : 0;
  const step = (by: number) => { const m = (min + by + 1440) % 1440; patch({ time: `${pad(Math.floor(m / 60))}:${pad(m % 60)}`, slozeno: undefined }); };
  const btn = (label: string, text: string, by: number) => <Pressable style={x.step} onPress={() => step(by)} accessibilityRole="button" accessibilityLabel={label}><Text style={x.stepText}>{text}</Text></Pressable>;
  const day = (d: number) => { const on = every.includes(d); return (
    <Pressable key={d} onPress={() => patch({ every: on && every.length > 1 ? every.filter(e => e !== d) : on ? every : [...every, d] })} style={[x.dayBtn, on && { backgroundColor: C.lime }]} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={weekdayName(d)}>
      <Text style={[x.dayText, on && { color: C.ink }]}>{weekdayName(d)[0]}</Text></Pressable>); };
  const turn = (u: Rep['u'] | '') => patch(u === '' ? { posle: undefined, every: undefined, rep: undefined } : u === 'n' ? { posle: undefined, every: every.length ? every : [new Date(`${t.date}T12:00:00`).getDay()], rep: undefined } : { posle: undefined, every: undefined, rep: { u, n: u === 'd' ? 2 : 1 } });
  const count = (by: number) => { const u = mode as Rep['u'], next = Math.min(MAX_N[u], Math.max(u === 'd' ? 2 : 1, n + by)); patch({ rep: { ...t.rep, u, n: next } }); };
  /** Do dve nedelje dan po dan, pa po nedelju. */
  const afterBy = (by: number) => patch({ posle: Math.min(MAX_POSLE, Math.max(1, after + by * (after + Math.min(by, 0) >= 14 ? 7 : 1))) });
  const pickOne = (v: boolean) => { if (v === one || !task || !date) return; setOne(v); setCal(false); setT({ ...t, date: v ? date : task.date }); };
  const addStep = () => { if (!korak.trim()) return; patch({ steps: cleanSteps([...(t.steps ?? []), { t: korak }]) }); setKorak(''); };
  const done = () => {
    const title = t.title.trim(), info = cleanInfo(t.info); if (!title || !task) return;
    const steps = cleanSteps([...(t.steps ?? []), { t: korak }]); // i korak koji je ostao u polju
    if (one && date) { only({ ...t, title, info, steps }, date); close(); return; }
    const rep = t.rep && !(t.rep.u === 'n' && t.rep.n === 1) ? t.rep : undefined, was = JSON.stringify([task.every, task.rep, task.date]), same = was === JSON.stringify([t.every, rep, t.date]);
    // Isto pravilo zadržava svoj početak, da se „svaka druga nedelja” ne pomeri kad se menja samo naziv.
    const first = same || mode !== 'n' ? t.date : firstDay(every, t.time, now);
    if (mode && !lives({ ...t, rep, date: first, ...(same ? {} : { skip: undefined }) }, dayKey(now))) { toast(tr('Do tog dana nema nijednog ponavljanja. Pomeri kraj.')); return; }
    save(mode ? { ...t, rok: undefined, title, info, steps, rep, done: false, date: first, ...(same ? {} : { skip: undefined }) } : { ...t, title, info, steps: repeating(task) ? stepsFor(steps, date ?? '') : steps, every: undefined, rep: undefined, kraj: undefined, skip: undefined, doneOn: undefined });
    close();
  };
  const links = linksIn(t.info ?? '');
  return (
    <Modal visible={!!task} transparent animationType="slide" onRequestClose={backTo(close)}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <Pressable still style={x.back} onPress={close} accessibilityLabel={tr('Zatvori')} />
        <View style={[x.sheet, { paddingBottom: inset.bottom + 18 }]}><ScrollView keyboardShouldPersistTaps="handled" bounces={false}>
          <View style={x.top}><Text style={x.title} accessibilityRole="header">{tr('Izmeni obavezu')}</Text>
            <Pressable onPress={() => { if (one && date) skip(t, date); else remove(t); close(); }} style={x.del} accessibilityRole="button"><Text style={x.delText}>{tr('Obriši')}</Text></Pressable></View>
          <TextInput style={x.input} value={t.title} onChangeText={title => patch({ title })} placeholder={tr('Naziv')} placeholderTextColor={C.soft} accessibilityLabel={tr('Naziv obaveze')} maxLength={120} />

          <TextInput style={[x.input, x.info, { minHeight: Math.min(170, 28 + 22 * (t.info ?? '').split('\n').length) }]} value={t.info ?? ''} onChangeText={info => patch({ info })} placeholder={tr('Detalji: adresa, broj, šta poneti')} placeholderTextColor={C.soft} accessibilityLabel={tr('Detalji')} maxLength={MOST_INFO} multiline />
          {links.length > 0 && <View style={[x.wrap, { marginTop: 10 }]}>{links.map(l => <Chip key={l.url} raised label={l.kind === 'broj' ? tr`Pozovi ${l.text}` : l.kind === 'mejl' ? tr`Piši na ${l.text}` : tr`Otvori ${l.text}`} on={false} onPress={() => { Linking.openURL(l.url).catch(() => toast(tr('Nema aplikacije koja ovo otvara.'))); }} />)}</View>}

          {both && <View style={[x.wrap, { marginTop: 12 }]} accessibilityRole="tablist"><Chip raised label={tr('Sva ponavljanja')} on={!one} onPress={() => pickOne(false)} /><Chip raised label={tr`Samo ${low(shortDay(date!))} ${dayMonth(date!)}`} on={one} onPress={() => pickOne(true)} /></View>}

          {mode !== 'n' && <><Text style={x.label}>{mode ? tr('Počinje') : tr('Dan')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} keyboardShouldPersistTaps="handled">
              {days.map(k => <Chip key={k} raised label={k === dayKey(now) ? tr('Danas') : k === dayKey(addDays(now, 1)) ? tr('Sutra') : k > dayKey(addDays(now, 6)) || k < dayKey(now) ? `${shortDay(k)} ${dayMonth(k)}` : dayName(k)} on={t.date === k} onPress={() => patch({ date: k })} />)}<Chip raised label={tr('Drugi dan')} on={cal} onPress={() => setCal(!cal)} /></ScrollView>
            {cal && <Mesec value={t.date} now={now} pick={k => { patch({ date: k }); setCal(false); }} />}</>}

          <Text style={x.label}>{tr('Vreme#sat')}</Text>
          {t.time ? <View style={x.time}>{btn(tr('Sat ranije'), '−1h', -60)}{btn(tr('Pet minuta ranije'), '−5', -5)}<Clock key={t.id} value={t.time} set={time => patch({ time, slozeno: undefined })} />{btn(tr('Pet minuta kasnije'), '+5', 5)}{btn(tr('Sat kasnije'), '+1h', 60)}
            <Pressable onPress={() => patch({ time: undefined, uporno: undefined })} style={x.clear} accessibilityRole="button" accessibilityLabel={tr('Bez vremena')}><Icon name="minus" color={C.soft} /></Pressable></View>
            : <View style={{ flexDirection: 'row' }}><Chip raised label={tr('Dodaj vreme')} on={false} onPress={() => patch({ time: `${pad(Math.min(23, now.getHours() + 1))}:00` })} /></View>}

          {!!t.time && <><Text style={x.label}>{tr('Podseti me')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} keyboardShouldPersistTaps="handled">
              <Chip raised label={tr('U zakazano vreme')} on onPress={() => {}} />
              {REMIND.map(([m, l]) => { const on = !!t.remind?.includes(m); return <Chip key={m} raised label={tr(l)} on={on} onPress={() => patch({ remind: on ? t.remind!.filter(q => q !== m) : [...(t.remind ?? []), m] })} />; })}</ScrollView>
            <View style={[x.wrap, { marginTop: 8 }]}><Chip raised label={nag && !t.uporno ? tr('Dok ne završim, uz Pro') : tr('Dok ne završim')} on={!!t.uporno} onPress={() => { if (nag && !t.uporno) { close(); nag(); } else patch({ uporno: t.uporno ? undefined : true }); }} /></View>
            {t.uporno && <Text style={[x.note, { marginBottom: 0 }]}>{tr('Podseća ponovo posle 10 i 30 minuta, pa posle 1, 2 i 4 sata, dok ne štikliraš.')}</Text>}</>}

          {!mode && !one && <><Text style={x.label}>{tr('Krajnji rok')}</Text>
            <View style={x.wrap}>{t.rok ? <><Chip raised label={dayMonth(t.rok)} on onPress={() => setLate(!late)} /><Chip raised label={tr('Bez roka#obaveza')} on={false} onPress={() => { patch({ rok: undefined }); setLate(false); }} /></> : <Chip raised label={tr('Dodaj rok')} on={late} onPress={() => setLate(!late)} />}</View>
            {late && <Mesec value={t.rok ?? t.date} now={now} pick={k => { patch({ rok: k }); setLate(false); }} />}
            {!!t.rok && t.rok < t.date && <Text style={[x.note, { color: C.warn, marginBottom: 0 }]}>{tr('Rok je pre dana kad je zakazano.')}</Text>}</>}
          <Text style={x.label}>{tr('Koliko traje')}</Text>
          <View style={x.wrap}>{[...new Set([15, 30, 45, 60, 90, 120, ...(t.len ? [t.len] : [])])].sort((a, b) => a - b).map(m => <Chip key={m} raised label={m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`} on={t.len === m} onPress={() => patch({ len: t.len === m ? undefined : m })} />)}</View>

          <Text style={x.label}>{tr('Koraci#obaveza')}</Text>
          {t.steps?.map((q, i) => <View key={i} style={x.korak}><TextInput style={[x.input, { flex: 1 }]} value={q.t} onChangeText={v => patch({ steps: t.steps!.map((w, n) => (n === i ? { ...w, t: v } : w)) })} maxLength={STEP_LEN} accessibilityLabel={tr`Korak ${i + 1}`} />
            <Pressable onPress={() => patch({ steps: t.steps!.filter((_, n) => n !== i) })} style={x.clear} accessibilityRole="button" accessibilityLabel={tr`Obriši: ${q.t}`}><Icon name="minus" color={C.soft} /></Pressable></View>)}
          {(t.steps?.length ?? 0) < MOST_STEPS && <View style={x.korak}><TextInput style={[x.input, { flex: 1 }]} value={korak} onChangeText={setKorak} onSubmitEditing={addStep} submitBehavior="submit" returnKeyType="done" placeholder={tr('Na primer: spakuj punjač')} placeholderTextColor={C.soft} maxLength={STEP_LEN} accessibilityLabel={tr('Novi korak')} />
            <Pressable onPress={addStep} style={x.clear} accessibilityRole="button" accessibilityLabel={tr('Dodaj korak')}><Icon name="plus" color={C.accent} /></Pressable></View>}

          <Text style={x.label}>{tr('Poeni')}</Text>
          <View style={x.wrap} accessibilityRole="tablist">{[...new Set([...WORTH, pointsOf(t)])].sort((a, b) => a - b).map(n => <Chip key={n} raised label={`${n}`} on={pointsOf(t) === n} onPress={() => patch({ poeni: n === USUAL ? undefined : n })} />)}</View>

          <Trip t={t} patch={patch} />

          {!one && <><Text style={x.label}>{tr('Ponavljanje')}</Text>
            <View style={x.wrap} accessibilityRole="tablist">{([['', 'Ne ponavlja se'], ['n', 'Nedeljno'], ['m', 'Svakog meseca'], ['d', 'Na više dana']] as const).map(([u, l]) => <Chip key={u} raised label={tr(l)} on={!after && mode === u} onPress={() => { if (after || mode !== u) turn(u); }} />)}<Chip raised label={tr('Posle završetka')} on={!!after} onPress={() => { if (!after) patch({ every: undefined, rep: undefined, posle: 7 }); }} /></View>
            {!!after && <><View style={[x.time, { marginTop: 12 }]}><Pressable style={x.step} onPress={() => afterBy(-1)} accessibilityRole="button" accessibilityLabel={tr('Češće')}><Text style={x.stepText}>−</Text></Pressable><Text style={x.rule}>{posleLabel(after)}</Text><Pressable style={x.step} onPress={() => afterBy(1)} accessibilityRole="button" accessibilityLabel={tr('Ređe')}><Text style={x.stepText}>+</Text></Pressable></View>
              <Text style={[x.note, { marginBottom: 0 }]}>{tr('Broji se od dana kad štikliraš, pa kašnjenje ne pravi gužvu.')}</Text></>}
            {mode === 'n' && <View style={[x.week, { marginTop: 12 }]}>{WEEK.map(day)}</View>}
            {mode === 'm' && <View style={[x.wrap, { marginTop: 10 }]}><Chip raised label={tr`${+t.date.slice(8)}. u mesecu`} on={!t.rep?.last && !t.rep?.nth} onPress={() => patch({ rep: { u: 'm', n } })} />{nths(t.date).map(q => <Chip key={q} raised label={nthLabel(q, t.date)} on={t.rep?.nth === q} onPress={() => patch({ rep: { u: 'm', n, nth: q } })} />)}<Chip raised label={tr('Poslednji dan')} on={!!t.rep?.last} onPress={() => patch({ rep: { u: 'm', n, last: true } })} /></View>}
            {!!mode && <View style={[x.time, { marginTop: 12 }]}><Pressable style={x.step} onPress={() => count(-1)} accessibilityRole="button" accessibilityLabel={tr('Češće')}><Text style={x.stepText}>−</Text></Pressable><Text style={x.rule}>{repeatLabel(t)}</Text><Pressable style={x.step} onPress={() => count(1)} accessibilityRole="button" accessibilityLabel={tr('Ređe')}><Text style={x.stepText}>+</Text></Pressable></View>}
            {!!mode && <><Text style={x.label}>{tr('Do kog dana')}</Text>
              <View style={x.wrap}><Chip raised label={tr('Bez kraja')} on={!t.kraj && !end} onPress={() => { patch({ kraj: undefined }); setEnd(false); }} /><Chip raised label={t.kraj ? dayMonth(t.kraj) : tr('Izaberi dan')} on={!!t.kraj || end} onPress={() => setEnd(!end)} /></View>
              {end && <Mesec value={t.kraj ?? t.date} now={now} pick={k => { patch({ kraj: k }); setEnd(false); }} />}</>}</>}
          <Text style={x.note}>{one ? tr('Ostala ponavljanja ostaju kako jesu.') : both ? tr('Izmena važi za sva ponavljanja.') : ''}</Text>
          <Lime wide label={tr('Sačuvaj')} onPress={done} />
          <Pressable onPress={() => { copy(t); close(); }} style={[x.del, { alignItems: 'center', marginTop: 8 }]} accessibilityRole="button"><Text style={[x.delText, { color: C.accent }]}>{tr('Napravi kopiju')}</Text></Pressable>
        </ScrollView></View>
      </KeyboardAvoidingView></Modal>);
}
const x = sheet(() => ({
  back: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' }, sheet: { backgroundColor: C.raised, borderTopLeftRadius: 34, borderTopRightRadius: 34, padding: 22, flexShrink: 1 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }, title: { color: C.text, fontFamily: F.head, fontSize: 24 },
  del: { height: 44, justifyContent: 'center' }, delText: { color: C.red, fontFamily: F.strong, fontSize: 16 },
  input: { backgroundColor: C.high, color: C.text, fontFamily: F.body, fontSize: 17, borderRadius: 24, paddingHorizontal: 18, height: 50 },
  info: { height: undefined, minHeight: 50, maxHeight: 170, marginTop: 10, paddingTop: 13, paddingBottom: 13, textAlignVertical: 'top' },
  korak: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, rule: { flex: 1, textAlign: 'center', color: C.text, fontFamily: F.strong, fontSize: 16 },
  label: { color: C.text, fontFamily: F.strong, fontSize: 15, marginTop: 20, marginBottom: 10 },
  time: { flexDirection: 'row', alignItems: 'center', gap: 6 }, clock: { flex: 1, minWidth: 0, height: 44, paddingVertical: 0, paddingHorizontal: 4, borderRadius: 22, backgroundColor: C.high, textAlign: 'center', color: C.accent, fontFamily: F.head, fontSize: 24 },
  step: { height: 44, minWidth: 44, paddingHorizontal: 8, borderRadius: 22, backgroundColor: C.high, alignItems: 'center', justifyContent: 'center' }, stepText: { color: C.text, fontFamily: F.strong, fontSize: 15 }, clear: { width: 36, height: 44, alignItems: 'center', justifyContent: 'center' },
  week: { flexDirection: 'row', justifyContent: 'space-between' }, dayBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.high, alignItems: 'center', justifyContent: 'center' }, dayText: { color: C.text, fontFamily: F.strong, fontSize: 16 },
  note: { color: C.soft, fontFamily: F.body, fontSize: 14, marginTop: 10, marginBottom: 20 },
}));
