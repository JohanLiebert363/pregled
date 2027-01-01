// Izvod iz banke: izabran fajl se pročita na telefonu, a pre upisa se vidi šta je novo i u koju grupu ide.
import { useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { backupSupported, openText } from './backupFile';
import { dayMonth } from './dates';
import { type Line, readStatement, sortOut, type Statement } from './izvod';
import { plural, tr } from './i18n';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { type Currency, CURRENCIES, money } from './racuni';
import { C, sheet } from './theme';
import { type Cat, CATS, type Spend } from './troskovi';
import { Card, Check, Chip, Heading, Lime, s } from './ui';

const FIRST = 12;
const catName = (c: Cat) => tr(CATS.find(q => q[0] === c)![1]);
export function IzvodSheet({ open, close, spends, home, now, add }: { open: boolean; close: () => void; spends: Spend[]; home: Currency; now: Date; add: (out: Omit<Spend, 'id'>[], inn: Line[]) => void }) {
  const [got, setGot] = useState<Statement | null>(null), [bad, setBad] = useState(''), [text, setText] = useState(''), [skip, setSkip] = useState<number[]>([]), [cats, setCats] = useState<Record<string, Cat>>({}), [pick, setPick] = useState<string | null>(null), [all, setAll] = useState(false), [withIn, setWithIn] = useState(false);
  const clean = () => { setSkip([]); setCats({}); setPick(null); setAll(false); setWithIn(false); };
  useEffect(() => { if (open) { setGot(null); setBad(''); setText(''); clean(); } }, [open]);
  const q = useMemo(() => got && sortOut(got, spends, now), [got, spends]);
  const read = (t: string) => { const v = readStatement(t, home); setGot(v); clean(); setBad(v ? '' : t.startsWith('PK') ? tr('To je Excel ili ZIP. U aplikaciji banke izaberi izvoz u CSV.') : t.startsWith('%PDF') ? tr('To je PDF, a iz njega se iznosi ne čitaju pouzdano. Izaberi izvoz u CSV.') : tr('U tom fajlu ne vidim kolone sa datumom i iznosom.')); };
  const choose = () => { setBad(''); openText().then(t => { if (t !== undefined) read(t); }, () => setBad(tr('Fajl nije otvoren. Pokušaj ponovo.'))); };
  // Grupa se menja za sve redove istog naziva, jer je to isto mesto.
  const rows = (q?.out ?? []).map((r, i) => ({ ...r, i, cat: cats[r.title] ?? r.cat })), on = rows.filter(r => !skip.includes(r.i)), sums = CURRENCIES.map(c => [c, on.filter(r => r.cur === c).reduce((a, r) => a + r.amount, 0)] as const).filter(r => r[1]), show = all ? rows : rows.slice(0, FIRST);
  const notes = [q?.twice && tr`Već upisano, preskače se: ${q.twice}`, got?.lost && tr`Redova koji nisu plaćanje: ${got.lost}`, q?.later && tr`Sa budućim datumom, preskače se: ${q.later}`, got?.blind && tr('U fajlu nema minusa, pa se sve računa kao trošak. Skini kvačicu sa onoga što je stiglo.')].filter(v => !!v) as string[], total = on.length + (withIn ? q!.in.length : 0);
  return (
    <Page open={open} close={close} title={tr('Izvod iz banke')}>
      <Text style={f.text}>{tr('U aplikaciji ili na sajtu banke izaberi izvod ili promet, pa izvoz u CSV. Fajl ostaje na telefonu i nigde se ne šalje.')}</Text>
      {backupSupported ? <View style={f.row}>{got ? <Btn label={tr('Izaberi drugi fajl')} onPress={choose} /> : <Lime label={tr('Izaberi fajl')} onPress={choose} />}</View>
        : <><Field label={tr('Nalepi sadržaj fajla')} tall value={text} onChangeText={setText} maxLength={400000} />{!!text.trim() && <View style={f.row}><Btn label={tr('Pročitaj')} onPress={() => read(text)} /></View>}</>}
      {!!bad && <Text style={f.bad} accessibilityLiveRegion="polite">{bad}</Text>}
      {q && <><Heading title={rows.length ? tr`Novo: ${plural(rows.length, 'trošak', 'troška', 'troškova')}` : tr('Sve je već upisano')} />
        {sums.length > 0 && <Text style={s.sub}>{sums.map(([c, n]) => money(n, c)).join(' + ')}</Text>}
        {rows.length > 0 && <View style={{ marginTop: 10 }}><Card>{show.map(r => { const sel = !skip.includes(r.i); return <View key={r.i}><View style={x.row}>
          <Pressable style={s.hit} onPress={() => setSkip(l => (sel ? [...l, r.i] : l.filter(n => n !== r.i)))} accessibilityRole="checkbox" accessibilityState={{ checked: sel }} accessibilityLabel={`${r.title}, ${money(r.amount, r.cur)}`}><Check on={sel} /></Pressable>
          <Pressable style={{ flex: 1, minHeight: 48, justifyContent: 'center', opacity: sel ? 1 : 0.5 }} onPress={() => setPick(pick === r.title ? null : r.title)} accessibilityRole="button" accessibilityState={{ expanded: pick === r.title }} accessibilityHint={tr('Menja grupu')}><Text style={s.itemText} numberOfLines={1}>{r.title}</Text><Text style={s.sub}>{`${dayMonth(r.date)}, ${catName(r.cat)}`}</Text></Pressable>
          <Text style={[s.itemText, !sel && { opacity: 0.5 }]}>{money(r.amount, r.cur)}</Text></View>
          {pick === r.title && rows.find(v => v.title === pick)?.i === r.i && <View style={x.wrap}>{CATS.map(([k, l]) => <Chip raised key={k} label={tr(l)} on={r.cat === k} onPress={() => { setCats(v => ({ ...v, [r.title]: k })); setPick(null); }} />)}</View>}</View>; })}</Card></View>}
        {show.length < rows.length && <View style={f.row}><Btn label={tr`Još ${rows.length - show.length}`} onPress={() => setAll(true)} /></View>}
        {rows.length > 0 && <Text style={f.note}>{tr('Dodir na naziv menja grupu za sve troškove tog naziva. Pregled je pamti i za ubuduće.')}</Text>}
        {q.in.length > 0 && <View style={x.wrap}><Chip label={tr`Upiši i prihode: ${q.in.length}`} on={withIn} onPress={() => setWithIn(v => !v)} /></View>}
        {notes.map(n => <Text key={n} style={[s.sub, { marginTop: 8 }]}>{n}</Text>)}
        {total > 0 && <View style={f.stack}><Lime wide label={tr`Upiši (${total})`} onPress={() => add(on.map(({ i: _, ...r }) => r), withIn ? q.in : [])} /></View>}</>}
    </Page>);
}
const x = sheet(() => ({ row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60, borderColor: C.line }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 10 } }));
