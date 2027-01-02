// Štednja na koverte: dodirni broj kad odvojiš toliko.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { dayKey } from './brief';
import { tr } from './i18n';
import { Fill } from './motion';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { type Currency, CURRENCIES, money, readAmount } from './racuni';
import { draw, fill, goalOf, savedOf, type Saver, type Savers, SIZES, stepFor, worth } from './stednja';
import { C, F, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { Card, Chip, Lime, s } from './ui';

export function StednjaSheet({ open, close, value, set, cur, party }: { open: boolean; close: () => void; value: Savers; set: (f: (v: Savers) => Savers) => void; cur: Currency; party: () => void }) {
  const [at, setAt] = useState<string | null>(null), [form, setForm] = useState<{ title: string; goal: string; n: number; grow: boolean; cur: Currency } | null>(null), [drawn, setDrawn] = useState<number | null>(null), one = value.list.find(q => q.id === at);
  useEffect(() => { if (open) { setAt(null); setForm(null); setDrawn(null); } }, [open]);
  const tap = (q: Saver, i: number) => { const last = !q.done[i] && Object.keys(q.done).length === q.n - 1; set(v => fill(v, q.id, i, dayKey(new Date()))); setDrawn(null); if (last) party(); };
  if (form) { const goal = readAmount(form.goal), step = goal ? stepFor(goal, form.n, form.grow) : null, make = () => {
    const title = form.title.trim(); if (!title) return toast(tr('Upiši za šta štediš.')); if (!step) return toast(tr('Upiši koliko želiš da skupiš.')); const id = `${Date.now()}`; set(v => ({ list: [...v.list, { id, title: title[0].toUpperCase() + title.slice(1), n: form.n, step, grow: form.grow, cur: form.cur, done: {} }].slice(-30) })); setForm(null); setAt(id); };
    return (
    <Page open={open} close={() => setForm(null)} form title={tr('Nova štednja')}>
      <Field key="sta" label={tr('Za šta štediš')} value={form.title} onChangeText={title => setForm(v => v && { ...v, title })} maxLength={60} placeholder={tr('Na primer: more')} />
      <Field key="cilj" label={tr('Koliko želiš da skupiš')} value={form.goal} onChangeText={q => setForm(v => v && { ...v, goal: q })} keyboardType="decimal-pad" maxLength={12} placeholder="1000" />
      <View key="valuta" style={[x.wrap, { marginTop: 12 }]}>{CURRENCIES.map(c => <Chip key={c} label={c} on={form.cur === c} onPress={() => setForm(v => v && { ...v, cur: c })} />)}</View>
      <View key="koliko"><Text style={f.label}>{tr('Broj koverti')}</Text><View style={x.wrap}>{SIZES.map(n => <Chip key={n} label={n === 52 ? tr('52, po jedna nedeljno') : `${n}`} on={form.n === n} onPress={() => setForm(v => v && { ...v, n })} />)}</View></View>
      <View key="kako"><Text style={f.label}>{tr('Iznosi')}</Text><View style={x.wrap}>{([[true, tr('Od malih do velikih')], [false, tr('Svi isti')]] as const).map(([g, l]) => <Chip key={l} label={l} on={form.grow === g} onPress={() => setForm(v => v && { ...v, grow: g })} />)}</View></View>
      {step !== null && <Text key="racun" style={f.note}>{form.grow ? tr`Koverte idu od ${money(worth({ step, grow: true }, 1), form.cur)} do ${money(worth({ step, grow: true }, form.n), form.cur)}, ukupno ${money(goalOf({ step, grow: true, n: form.n }), form.cur)}.` : tr`Svaka koverta je ${money(step, form.cur)}, ukupno ${money(goalOf({ step, grow: false, n: form.n }), form.cur)}.`}</Text>}
      <View key="cuvaj" style={{ marginTop: 24 }}><Lime wide label={tr('Napravi koverte')} onPress={make} /></View>
    </Page>); }
  if (one) { const saved = savedOf(one), goal = goalOf(one), count = Object.keys(one.done).length, small = one.n > 30; return (
    <Page open={open} close={() => setAt(null)} title={one.title}>
      <Card key="zbir"><Text style={s.sub}>{tr`od ${money(goal, one.cur)}`}</Text><Text style={f.big}>{money(saved, one.cur)}</Text><View style={x.track}><Fill style={x.fill} part={saved / goal} /></View><Text style={[s.sub, { marginTop: 8 }]}>{count === one.n ? tr('Sve koverte su pune. Svaka čast!') : tr`Koverte: ${count} od ${one.n}`}</Text></Card>
      {count < one.n && <Card key="izvuci"><Text style={s.text}>{drawn ? tr`Broj ${drawn}: odvoji ${money(worth(one, drawn), one.cur)}.` : tr('Ne znaš koju? Neka odluči slučaj.')}</Text><View style={f.row}><Lime label={drawn ? tr('Odvojeno') : tr('Izvuci kovertu')} onPress={() => (drawn ? tap(one, drawn) : setDrawn(draw(one)))} />{!!drawn && <Btn inset label={tr('Druga')} onPress={() => setDrawn(draw(one))} />}</View></Card>}
      <View key="mreza" style={x.grid}>{Array.from({ length: one.n }, (_, k) => k + 1).map(i => { const on = !!one.done[i]; return <Pressable key={i} onPress={() => tap(one, i)} style={[x.cell, small && x.small, on && { backgroundColor: C.lime }, drawn === i && { borderWidth: 2, borderColor: C.accent }]} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={`${i}, ${money(worth(one, i), one.cur)}`}><Text style={[x.num, small && { fontSize: 12 }, on && { color: C.ink }]} numberOfLines={1} adjustsFontSizeToFit>{one.grow ? `${worth(one, i)}`.replace('.', ',') : i}</Text></Pressable>; })}</View>
      <View key="brisi" style={f.row}><Btn red label={tr('Obriši štednju')} onPress={() => { const was = value; set(v => ({ list: v.list.filter(q => q.id !== one.id) })); setAt(null); toastUndo(tr`Obrisano: ${one.title}`, () => set(() => was)); }} /></View>
      <Text key="nota" style={f.note}>{tr('Dodirni broj kad odvojiš toliko, a još jednom da vratiš. Novac ostaje kod tebe, ovde je samo evidencija.')}</Text>
    </Page>); }
  return (
    <Page open={open} close={close} title={tr('Štednja')}>
      {value.list.map(q => { const saved = savedOf(q), goal = goalOf(q); return <Card key={q.id}><Pressable onPress={() => { setAt(q.id); setDrawn(null); }} accessibilityRole="button" style={{ minHeight: 56 }}><Text style={s.title}>{q.title}</Text><Text style={s.sub}>{tr`${money(saved, q.cur)} od ${money(goal, q.cur)}`}</Text><View style={x.track}><Fill style={x.fill} part={saved / goal} /></View></Pressable></Card>; })}
      {!value.list.length && <Card key="prazno"><Text style={s.text}>{tr('Veliki iznos se podeli na koverte sa malim brojevima. Svaki put popuniš onu koju možeš, i na kraju je sve tu.')}</Text></Card>}
      <View key="nova" style={f.row}><Lime label={tr('Nova štednja')} onPress={() => setForm({ title: '', goal: '', n: 52, grow: true, cur })} /></View>
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, track: { height: 8, borderRadius: 4, backgroundColor: C.high, overflow: 'hidden', marginTop: 10 }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent }, grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 18 }, cell: { width: '18.4%', height: 48, borderRadius: 14, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 }, small: { width: '12.4%', height: 42, borderRadius: 12 }, num: { color: C.text, fontFamily: F.strong, fontSize: 15 } }));
