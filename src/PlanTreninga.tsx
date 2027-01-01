// Plan u treningu: izbor plana, šta je danas na redu, pravljenje svog plana i odbrojavanje odmora.
import { type ReactNode, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { dayKey } from './brief';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Fill } from './motion';
import { restEnd } from './notify';
import { Btn, f, Field } from './Page';
import { Pressable } from './press';
import { dropPlan, type GymPlan, lastDay, MOST_PLANS, MOST_STEPS, planState, putPlan, READY, RESTS, restOf, type Step } from './teretana';
import { C, F, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { allMoves, type Log, nameOf } from './trening';
import { Card, Check, Chip, Heading, Lime, s } from './ui';

type SetLog = (f: (l: Log) => Log) => void;
const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
const Num = ({ label, n, set, max }: { label: string; n: number; set: (n: number) => void; max: number }) => <View style={x.num}><Pressable style={x.btn} onPress={() => set(Math.max(1, n - 1))} accessibilityRole="button" accessibilityLabel={`${label} −1`}><Icon name="minus" size={16} /></Pressable><Text style={x.n}>{n}</Text><Pressable style={x.btn} onPress={() => set(Math.min(max, n + 1))} accessibilityRole="button" accessibilityLabel={`${label} +1`}><Icon name="plus" size={16} /></Pressable></View>;
function Edit({ plan, log, save, close }: { plan: GymPlan; log: Log; save: (p: GymPlan) => void; close: () => void }) {
  const [name, setName] = useState(plan.name), [steps, setSteps] = useState<Step[]>(plan.steps), moves = allMoves(log), patch = (id: string, p: Partial<Step>) => setSteps(l => l.map(q => (q.id === id ? { ...q, ...p } : q)));
  const shift = (i: number) => setSteps(l => { const q = [...l]; [q[i - 1], q[i]] = [q[i], q[i - 1]]; return q; });
  return <Card><Field label={tr('Naziv plana')} value={name} onChangeText={setName} maxLength={40} placeholder={tr('Na primer: ponedeljak, noge')} style={[f.input, { backgroundColor: C.high }]} />
    {steps.length > 0 && <Text style={f.label}>{tr('Serije i ponavljanja')}</Text>}
    {steps.map((q, i) => { const m = moves.find(y => y.id === q.id); return m && <View key={q.id} style={x.edit}><View style={x.head}><Text style={[s.itemText, { flex: 1 }]}>{nameOf(m)}</Text>{i > 0 && <Pressable style={s.hit} onPress={() => shift(i)} accessibilityRole="button" accessibilityLabel={tr`${nameOf(m)}, pomeri gore`}><Icon name="gore" size={18} color={C.soft} /></Pressable>}<Pressable style={s.hit} onPress={() => setSteps(l => l.filter(y => y.id !== q.id))} accessibilityRole="button" accessibilityLabel={tr`Skloni ${nameOf(m)}`}><Icon name="zatvori" size={16} color={C.soft} /></Pressable></View><View style={x.pair}><Num label={tr`${nameOf(m)}, serije`} n={q.s} max={12} set={v => patch(q.id, { s: v })} /><Text style={s.sub}>×</Text><Num label={tr`${nameOf(m)}, ponavljanja`} n={q.n} max={100} set={v => patch(q.id, { n: v })} /></View></View>; })}
    {steps.length < MOST_STEPS && <><Text style={f.label}>{tr('Dodaj vežbu')}</Text><View style={x.wrap}>{moves.filter(m => !steps.some(q => q.id === m.id)).map(m => <Chip raised key={m.id} label={nameOf(m)} on={false} onPress={() => setSteps(l => [...l, { id: m.id, s: 3, n: 10 }])} />)}</View></>}
    <View style={f.row}><Lime label={tr('Sačuvaj')} onPress={() => { if (!steps.length) toast(tr('Dodaj bar jednu vežbu.')); else { save({ ...plan, name: name.trim() || tr('Moj plan'), steps }); close(); } }} /><Btn inset label={tr('Odustani')} onPress={close} /></View></Card>;
}
export function PlanTreninga({ log, set, now, at, pick, plan, setId, children }: { log: Log; set: SetLog; now: Date; /** Otvorena vežba. */ at: string | null; pick: (id: string) => void; plan: GymPlan | null; setId: (id: string | null) => void; /** Otvorena vežba iz plana. */ children?: ReactNode }) {
  const day = dayKey(now), list = log.plans ?? [], [edit, setEdit] = useState<GymPlan | null>(null), [more, setMore] = useState(false), moves = allMoves(log);
  const blank = (): GymPlan => ({ id: `p${Date.now()}`, name: '', steps: [] }), ready = READY.filter(r => !list.some(p => p.name === tr(r.name))), take = (r: (typeof READY)[number]) => { const p = { id: `p${Date.now()}`, name: tr(r.name), steps: r.steps }; set(l => putPlan(l, p)); setId(p.id); setMore(false); };
  const st = plan && planState(plan, log, day), last = plan && lastDay(plan, log);
  return <View><Heading title={tr('Plan treninga')} />
    {(list.length > 1 || (list.length > 0 && list.length < MOST_PLANS)) && <View style={x.wrap}>{list.map(p => <Chip key={p.id} label={p.name} on={plan?.id === p.id && !more} onPress={() => { setId(p.id); setEdit(null); setMore(false); }} />)}{list.length < MOST_PLANS && <Chip label={tr('Još planova')} icon={<Icon name="plus" size={16} color={C.accent} />} on={more} onPress={() => { setMore(!more); setEdit(null); }} />}</View>}
    <View style={{ height: 10 }} />
    {edit ? <Edit key={edit.id} plan={edit} log={log} save={p => { set(l => putPlan(l, p)); setId(p.id); setMore(false); }} close={() => setEdit(null)} />
      : !plan || more ? <Card key="izbor"><Text style={s.title}>{tr('Izaberi gotov ili napravi svoj')}</Text><Text style={s.sub}>{tr('Pregled onda vodi redom kroz vežbe i pamti dokle se stiglo.')}</Text><View style={[x.wrap, { marginTop: 14 }]}>{ready.map(r => <Chip raised key={r.name} label={tr(r.name)} on={false} onPress={() => take(r)} />)}<Chip raised label={tr('Svoj plan')} icon={<Icon name="plus" size={16} color={C.accent} />} on={false} onPress={() => setEdit(blank())} /></View></Card>
      : st && <Card key={plan.id}><View style={x.head}><View style={{ flex: 1 }}><Text style={s.title}>{plan.name}</Text><Text style={s.sub}>{st.done === st.all ? tr('Gotovo za danas') : st.done ? tr`Serija ${st.done} od ${st.all}` : last ? tr`Poslednji put ${dayMonth(last)}` : `${plural(st.rows.length, 'vežba', 'vežbe', 'vežbi')}, ${plural(st.all, 'serija', 'serije', 'serija')}`}</Text></View></View>
        <View style={x.track}><Fill part={st.all ? st.done / st.all : 0} style={x.fill} /></View>
        {st.rows.map(q => { const m = moves.find(y => y.id === q.id)!; return <Pressable key={q.id} style={[x.row, at === q.id && x.on]} onPress={() => pick(q.id)} accessibilityRole="button" accessibilityState={{ selected: at === q.id }}><View style={{ flex: 1 }}><Text style={s.itemText}>{nameOf(m)}</Text><Text style={s.sub}>{`${q.s} × ${q.n}`}</Text></View>{q.done >= q.s ? <Check on /> : <Text style={s.sub}>{`${q.done}/${q.s}`}</Text>}</Pressable>; })}
        <View style={f.row}><Btn inset label={tr('Izmeni')} onPress={() => setEdit(plan)} /><Btn inset red label={tr('Obriši')} onPress={() => { set(l => dropPlan(l, plan.id)); setId(null); toastUndo(tr`Obrisano: ${plan.name}`, () => set(l => putPlan(l, plan))); }} /></View></Card>}
    {!edit && !more && children}
    <Text style={f.label}>{tr('Odmor između serija')}</Text><View style={x.wrap}>{RESTS.map(r => <Chip key={r} label={r ? clock(r) : tr('Bez#odmor')} on={restOf(log) === r} onPress={() => set(l => ({ ...l, rest: r }))} />)}</View>
  </View>;
}
/** Traka pri dnu dok traje odmor. Kraj javlja i obaveštenje, ako telefon ode u džep. */
export function Odmor({ end, set, next }: { end: number; set: (end: number | null) => void; next?: string }) {
  const [, tick] = useState(0), left = Math.max(0, Math.ceil((end - Date.now()) / 1000)), over = left === 0;
  useEffect(() => { const t = setInterval(() => tick(n => n + 1), 300); return () => clearInterval(t); }, []);
  useEffect(() => { if (Date.now() >= end) return; void restEnd({ at: end, title: tr('Odmor je gotov'), body: next ? tr`Sledi: ${next}` : tr('Vreme je za sledeću seriju.') }).catch(() => {}); }, [end]);
  return <><View style={{ flex: 1 }} accessibilityLiveRegion={over ? 'assertive' : 'none'}><Text style={s.sub}>{over ? tr('Odmor je gotov') : tr('Odmor')}</Text><Text style={x.left}>{over ? tr('Kreni') : clock(left)}</Text></View>
    {!over && <Btn label="+30 s" onPress={() => set(end + 30e3)} />}<Btn label={over ? tr('U redu') : tr('Preskoči')} onPress={() => { void restEnd(null).catch(() => {}); set(null); }} /></>;
}
const x = sheet(() => ({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }, head: { flexDirection: 'row', alignItems: 'center', gap: 6 }, pair: { flexDirection: 'row', alignItems: 'center', gap: 12 }, edit: { paddingVertical: 8 }, num: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 24, backgroundColor: C.high, padding: 4 }, btn: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' }, n: { color: C.text, fontFamily: F.head, fontSize: 18 },
  track: { height: 8, borderRadius: 4, backgroundColor: C.line, overflow: 'hidden', marginVertical: 14 }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent }, row: { flexDirection: 'row', alignItems: 'center', minHeight: 60, gap: 12, borderRadius: 20, paddingHorizontal: 12, marginHorizontal: -12 }, on: { backgroundColor: C.high }, left: { color: C.text, fontFamily: F.head, fontSize: 30, lineHeight: 38 },
}));
