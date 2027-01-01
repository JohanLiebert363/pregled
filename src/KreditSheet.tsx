// Kredit: rata, kamata i šta se uštedi kad se plati malo više svakog meseca.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { MONTHS } from './dates';
import { lang, tr } from './i18n';
import { lastMonth, type Loan, type Loans, monthly, MOST, owed, paid, readRate, run } from './kredit';
import { Fill } from './motion';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { type Currency, CURRENCIES, money, readAmount } from './racuni';
import { C, F, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { Card, Chip, Lime, s } from './ui';

const when = (key: string) => `${tr(MONTHS[+key.slice(5) - 1])} ${key.slice(0, 4)}${lang().startsWith('sr') ? '.' : ''}`, keyOf = (now: Date, k: number) => { const d = new Date(now.getFullYear(), now.getMonth() + k, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
/** „1 godina i 3 meseca” bez padeža koje je teško prevesti. */
const long = (n: number) => [n >= 12 && tr`${Math.floor(n / 12)} god`, n % 12 > 0 && tr`${n % 12} mes`].filter(Boolean).join(' ') || tr`${0} mes`;
type Form = { id?: string; title: string; sum: string; rate: string; years: string; cur: Currency; ago: number };
const num = (n: number) => `${n}`.replace('.', ',');

export function KreditSheet({ open, close, value, set, cur, now }: { open: boolean; close: () => void; value: Loans; set: (f: (v: Loans) => Loans) => void; cur: Currency; now: Date }) {
  const [at, setAt] = useState<string | null>(null), [form, setForm] = useState<Form | null>(null), [extra, setExtra] = useState(0), one = value.list.find(q => q.id === at);
  useEffect(() => { if (open) { setAt(null); setForm(null); setExtra(0); } }, [open]);
  if (form) { const put = (p: Partial<Form>) => setForm(v => v && { ...v, ...p }), sum = readAmount(form.sum), rate = readRate(form.rate), years = Number(form.years.replace(',', '.')), n = Math.round(years * 12), good = !!sum && rate !== null && n >= 1 && n <= 480, t = good ? { sum, rate, n } : null;
    const save = () => { if (!sum) return toast(tr('Upiši koliko se pozajmljuje.')); if (rate === null) return toast(tr('Upiši godišnju kamatu, na primer 6,5.')); if (!t) return toast(tr('Upiši rok od 1 meseca do 40 godina.')); const id = form.id ?? `${Date.now()}`, q: Loan = { id, title: form.title.trim() || tr('Kredit'), ...t, cur: form.cur, from: keyOf(now, 1 - form.ago) }; set(v => ({ list: form.id ? v.list.map(z => (z.id === id ? q : z)) : [...v.list, q].slice(-MOST) })); setForm(null); setExtra(0); setAt(id); };
    return (
    <Page open={open} close={() => setForm(null)} form title={form.id ? tr('Izmeni kredit') : tr('Novi kredit')}>
      <Field key="sta" label={tr('Naziv')} value={form.title} onChangeText={title => put({ title })} maxLength={60} placeholder={tr('Na primer: auto')} />
      <Field key="iznos" label={tr('Koliko se pozajmljuje')} value={form.sum} onChangeText={q => put({ sum: q })} keyboardType="decimal-pad" maxLength={14} placeholder="10000" />
      <View key="valuta" style={[x.wrap, { marginTop: 12 }]}>{CURRENCIES.map(c => <Chip key={c} label={c} on={form.cur === c} onPress={() => put({ cur: c })} />)}</View>
      <Field key="kamata" label={tr('Kamata godišnje, u procentima')} value={form.rate} onChangeText={q => put({ rate: q })} keyboardType="decimal-pad" maxLength={7} placeholder="6,5" />
      <Field key="rok" label={tr('Rok u godinama')} value={form.years} onChangeText={q => put({ years: q })} keyboardType="decimal-pad" maxLength={5} placeholder="5" />
      <Field key="placeno" label={tr('Koliko rata je već plaćeno')} value={form.ago ? `${form.ago}` : ''} onChangeText={q => put({ ago: Math.min(480, Number(q.replace(/\D/g, '')) || 0) })} keyboardType="number-pad" maxLength={3} placeholder="0" />
      {t && <Card key="racun"><Text style={s.sub}>{tr('Mesečna rata')}</Text><Text style={f.big}>{money(monthly(t), form.cur)}</Text><Text style={[s.sub, { marginTop: 6 }]}>{tr`Kamata za ceo rok: ${money(run(t).interest, form.cur)}`}</Text></Card>}
      <View key="cuvaj" style={{ marginTop: 24 }}><Lime wide label={tr('Sačuvaj')} onPress={save} /></View>
    </Page>); }
  if (one) { const k = paid(one, now), rest = owed(one, now), pay = monthly(one), all = run(one), left = { sum: rest, rate: one.rate, n: one.n - k }, plain = left.n > 0 ? run(left) : null, steps = [0.1, 0.25, 0.5].map(p => nice(pay * p)), quick = plain && extra ? run({ ...left, n: left.n }, extra + pay - monthly(left)) : null; return (
    <Page open={open} close={() => setAt(null)} title={one.title}>
      <Card key="ostalo"><Text style={s.sub}>{plain ? tr('Još duguješ') : tr('Otplaćeno')}</Text><Text style={f.big}>{money(rest, one.cur)}</Text><View style={x.track}><Fill style={x.fill} part={k / one.n} /></View><Text style={[s.sub, { marginTop: 8 }]}>{tr`Plaćeno rata: ${k} od ${one.n}`}</Text></Card>
      <Card key="brojke">{([[tr('Mesečna rata'), money(pay, one.cur)], [tr('Kamata za ceo rok'), money(all.interest, one.cur)], [tr('Ukupno vraćaš'), money(one.sum + all.interest, one.cur)], [tr('Poslednja rata'), when(lastMonth(one, one.n))]] as const).map(([l, v]) => <View key={l} style={x.row}><Text style={[s.sub, { flex: 1 }]}>{l}</Text><Text style={x.num}>{v}</Text></View>)}</Card>
      {plain && <Card key="vise"><Text style={s.title}>{tr('Ako svakog meseca platiš više')}</Text><View style={[x.wrap, { marginTop: 12 }]}>{steps.map(q => <Chip raised key={q} label={`+ ${money(q, one.cur)}`} on={extra === q} onPress={() => setExtra(extra === q ? 0 : q)} />)}</View>
        {quick ? <><Text style={[s.text, { marginTop: 14 }]}>{tr`Gotovo si ranije za: ${long(plain.months - quick.months)}`}</Text><Text style={[s.text, { color: C.good }]}>{tr`Manje kamate: ${money(Math.max(0, plain.interest - quick.interest), one.cur)}`}</Text><Text style={[s.sub, { marginTop: 6 }]}>{tr`Poslednja rata bi bila: ${when(lastMonth(one, k + quick.months))}`}</Text></> : <Text style={[s.sub, { marginTop: 12 }]}>{tr('Dodirni iznos i vidi koliko vremena i kamate se uštedi.')}</Text>}</Card>}
      <View key="radnje" style={f.row}><Btn label={tr('Izmeni')} onPress={() => setForm({ id: one.id, title: one.title, sum: num(one.sum), rate: num(one.rate), years: num(Math.round(one.n / 12 * 100) / 100), cur: one.cur, ago: k })} /><Btn red label={tr('Obriši')} onPress={() => { const was = value; set(v => ({ list: v.list.filter(q => q.id !== one.id) })); setAt(null); toastUndo(tr`Obrisano: ${one.title}`, () => set(() => was)); }} /></View>
      <Text key="nota" style={f.note}>{tr('Računica je za jednake rate i istu kamatu do kraja. Banka dodaje troškove i može da naplati raniju otplatu, pa pitaj pre nego što platiš više.')}</Text>
    </Page>); }
  const blank: Form = { title: '', sum: '', rate: '', years: '', cur, ago: 0 };
  return (
    <Page open={open} close={close} title={tr('Kredit')}>
      {value.list.map(q => { const k = paid(q, now); return <Card key={q.id}><Pressable onPress={() => { setAt(q.id); setExtra(0); }} accessibilityRole="button" style={{ minHeight: 56 }}><Text style={s.title}>{q.title}</Text><Text style={s.sub}>{tr`${money(monthly(q), q.cur)} mesečno, još ${money(owed(q, now), q.cur)}`}</Text><View style={x.track}><Fill style={x.fill} part={k / q.n} /></View></Pressable></Card>; })}
      {!value.list.length && <Card key="prazno"><Text style={s.text}>{tr('Upiši iznos, kamatu i rok. Vidiš ratu, koliko kamate ukupno platiš i koliko se uštedi ako daš malo više svakog meseca.')}</Text></Card>}
      <View key="nov" style={f.row}><Lime label={tr('Novi kredit')} onPress={() => setForm(blank)} /></View>
      <Text key="nota" style={f.note}>{tr('Ostaje na telefonu. Pregled ne daje i ne posreduje kredite.')}</Text>
    </Page>);
}
/** Lep broj blizu `n`: 1, 2 ili 5 sa nulama. */
function nice(n: number): number { const p = 10 ** Math.floor(Math.log10(Math.max(1, n))), m = n / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 7 }, num: { color: C.text, fontFamily: F.strong, fontSize: 16, lineHeight: 22 }, track: { height: 8, borderRadius: 4, backgroundColor: C.high, overflow: 'hidden', marginTop: 10 }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent } }));
