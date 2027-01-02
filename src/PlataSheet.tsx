// Do plate: jedan broj za danas, i od čega je nastao.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { dayKey } from './brief';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { Fill } from './motion';
import { Btn, f, Field, Page } from './Page';
import { left, type Pay, round } from './plata';
import { type Bill, CURRENCIES, money, readAmount } from './racuni';
import { C, F, sheet } from './theme';
import { toast } from './toast';
import type { Spend } from './troskovi';
import { AddBar, Card, Chip, Heading, Lime, s } from './ui';

const text = (n?: number) => (n ? `${n}`.replace('.', ',') : '');
export function PlataSheet({ open, close, now, value, set, spends, bills, home, go }: { open: boolean; close: () => void; now: Date; value: Pay; set: (f: (v: Pay) => Pay) => void; spends: Spend[]; bills: Bill[]; /** Valuta pre prvog upisa. */ home: Pay['cur']; go: (what: 'racuni' | 'troskovi') => void }) {
  const p = value.day ? value : { ...value, cur: home }, q = left(p, spends, bills, now), [edit, setEdit] = useState<{ sum: string; day: string; keep: string; cur: Pay['cur'] }>(), m = (n: number) => money(round(n, p.cur), p.cur);
  useEffect(() => { if (!open) setEdit(undefined); }, [open]);
  const form = edit ?? (q ? undefined : { sum: text(p.sum), day: text(p.day), keep: text(p.keep), cur: p.cur });
  if (form) { const up = (v: Partial<typeof form>) => setEdit({ ...form, ...v }), save = () => { const sum = readAmount(form.sum), day = +form.day, keep = readAmount(form.keep); if (!sum) return toast(tr('Upiši kolika je plata.')); if (!(day >= 1 && day <= 31)) return toast(tr('Upiši dan od 1 do 31.')); if (keep && keep >= sum) return toast(tr('Na stranu ide manje od cele plate.')); set(v => ({ ...v, sum, day, keep, cur: form.cur, now: v.cur === form.cur ? v.now : undefined })); setEdit(undefined); };
    return (
      <Page key="uredi" open={open} close={() => (q ? setEdit(undefined) : close())} form title={tr('Do plate')}>
        {!q && <Card key="opis"><Text style={s.text}>{tr('Upiši platu i dan kad stiže. Svaki dan vidiš koliko možeš da potrošiš, a da računi budu plaćeni.')}</Text></Card>}
        <Field key="plata" label={tr('Plata ili drugi prihod')} value={form.sum} onChangeText={sum => up({ sum })} keyboardType="decimal-pad" maxLength={14} placeholder="90000" />
        <View key="valuta" style={[x.wrap, { marginTop: 10 }]}>{CURRENCIES.map(c => <Chip key={c} label={c} on={form.cur === c} onPress={() => up({ cur: c })} />)}</View>
        <Field key="dan" label={tr('Dan u mesecu kad stiže')} value={form.day} onChangeText={day => up({ day: day.replace(/\D/g, '') })} keyboardType="number-pad" maxLength={2} placeholder="10" />
        <Field key="strana" label={tr('Odmah na stranu, za štednju')} value={form.keep} onChangeText={keep => up({ keep })} keyboardType="decimal-pad" maxLength={14} placeholder={tr('Ne mora')} />
        <View key="cuvaj" style={{ marginTop: 24 }}><Lime wide label={tr('Sačuvaj')} onPress={save} /></View>
        <Text key="nota" style={f.note}>{tr('Ostaje na telefonu. Ne ide na server ni AI-ju.')}</Text>
      </Page>); }
  const bad = q!.left < 0, over = !bad && q!.today < 0;
  return (
    <Page key="pregled" open={open} close={close} title={tr('Do plate')}>
      <Card key="danas"><Text style={s.sub}>{bad ? tr('Do plate nedostaje') : over ? tr('Danas je otišlo više za') : tr('Danas još možeš')}</Text><Text style={[x.big, bad ? { color: C.red } : over && { color: C.warn }]} adjustsFontSizeToFit numberOfLines={1}>{m(Math.abs(bad ? q!.left : q!.today))}</Text>
        {!bad && <View style={x.track}><Fill style={[x.fill, over && { backgroundColor: C.warn }]} part={q!.perDay ? Math.max(0, Math.min(1, q!.today / q!.perDay)) : 0} /></View>}
        <Text style={[s.text, { marginTop: 10 }]}>{tr`Plata stiže ${dayMonth(q!.next)}, za ${plural(q!.days, 'dan', 'dana', 'dana')}.`}{bad ? '' : ` ${tr`U proseku ${m(q!.perDay)} na dan.`}`}</Text></Card>
      <View key="racun"><Heading title={tr('Kako je izračunato')} /><Card>
        <Row a={value.now && q!.base === value.now.n && !q!.keep ? tr`Imaš od ${dayMonth(value.now.d)}` : tr('Plata')} b={m(q!.base)} />
        {q!.keep > 0 && <Row a={tr('Na stranu')} b={`- ${m(q!.keep)}`} />}
        {q!.spent > 0 && <Row a={tr('Potrošeno#novac')} b={`- ${m(q!.spent)}`} />}
        {q!.bills.map((b, i) => <Row key={`${b.title}${i}`} a={b.title} sub={b.due < dayKey(now) ? tr`kasni, rok je bio ${dayMonth(b.due)}` : tr`do ${dayMonth(b.due)}`} b={`- ${m(b.sum)}`} />)}
        <View style={x.line} /><Row a={tr('Ostaje do plate')} b={m(q!.left)} strong /></Card>
        {q!.others && <Text style={f.note}>{tr`Računa se samo ono što je u ${p.cur}. Ostale valute nisu uračunate.`}</Text>}</View>
      <View key="sada"><Heading title={tr('Koliko sada imaš')} /><View style={{ marginTop: 10 }}><AddBar label={tr('Koliko sada imaš')} hint={tr('Upiši: 35000')} tip={tr('Upiši samo iznos, na primer: 35000.')} onAdd={t => { const n = readAmount(t); if (!n) return false; const at = new Date(); set(v => ({ ...v, now: { n, d: dayKey(at), at: at.getTime() } })); toast(tr('Računa se od ovog iznosa do sledeće plate.')); return true; }} /></View><Text style={f.note}>{tr('Kad se iznos ne slaže sa novčanikom, upiši koliko stvarno imaš.')}</Text></View>
      <View key="dugmad" style={f.row}><Btn label={tr('Izmeni')} onPress={() => setEdit({ sum: text(p.sum), day: text(p.day), keep: text(p.keep), cur: p.cur })} /><Btn label={tr('Troškovi')} onPress={() => go('troskovi')} /><Btn label={tr('Računi')} onPress={() => go('racuni')} /></View>
    </Page>);
}
const Row = ({ a, b, sub, strong }: { a: string; b: string; sub?: string; strong?: boolean }) => <View style={x.row}><View style={{ flex: 1 }}><Text style={strong ? s.title : s.itemText}>{a}</Text>{sub && <Text style={s.sub}>{sub}</Text>}</View><Text style={strong ? s.title : s.itemText}>{b}</Text></View>;
const x = sheet(() => ({ big: { color: C.text, fontFamily: F.head, fontSize: 40, lineHeight: 52, marginTop: 2 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingVertical: 4 }, line: { height: 1, backgroundColor: C.line, marginVertical: 6 }, track: { height: 8, borderRadius: 4, backgroundColor: C.high, overflow: 'hidden', marginTop: 8 }, fill: { height: 8, borderRadius: 4, backgroundColor: C.lime } }));
