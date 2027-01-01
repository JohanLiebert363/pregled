// Godina u brojevima: šta je sve stalo u jednu godinu.
import { useEffect, useMemo, useState } from 'react';
import { Share, Text, View } from 'react-native';
import { MONTHS } from './dates';
import { MOODS } from './dnevnik';
import { type All, yearOf, years } from './godina';
import { plural, tr } from './i18n';
import { Count, Fill } from './motion';
import { f, Page } from './Page';
import { money } from './racuni';
import { C, F, sheet } from './theme';
import { Card, Chip, Lime, s } from './ui';

const big = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '.'), dec = (n: number) => String(n).replace('.', ',');
export function GodinaSheet({ open, close, now, all }: { open: boolean; close: () => void; now: Date; all: All }) {
  const list = useMemo(() => years(all, now), [all]), [y, setY] = useState(now.getFullYear()), q = useMemo(() => yearOf(all, y), [all, y]), most = Math.max(1, ...q.months), best = q.months.indexOf(Math.max(...q.months));
  // U januaru je nova godina još prazna, pa se otvara prošla.
  useEffect(() => { if (open) setY(now.getMonth() === 0 && list.includes(now.getFullYear() - 1) ? now.getFullYear() - 1 : now.getFullYear()); }, [open]);
  const facts: [string, string][] = [
    ...(q.ticks ? [[big(q.ticks), tr('kvačica uz navike')]] : []), ...(q.km ? [[`${dec(q.km)} km`, tr('pretrčano')]] : []), ...(q.gym ? [[big(q.gym), tr('dana sa treningom')]] : []), ...(q.focus >= 60 ? [[big(Math.floor(q.focus / 60)), tr('sati fokusa')]] : []), ...(q.water ? [[big(q.water), tr('čaša vode')]] : []),
    ...(q.books ? [[big(q.books), tr('pročitanih knjiga')]] : []), ...(q.films ? [[big(q.films), tr('filmova i serija')]] : []), ...(q.cards ? [[big(q.cards), tr('odgovorenih kartica')]] : []), ...(q.active ? [[big(q.active), tr('dana kad je bar nešto upisano')]] : []),
  ] as [string, string][];
  // U poruku ne ulaze novac i raspoloženje, jer je ona za druge.
  const send = () => { Share.share({ message: [tr`Moja ${y}. u brojevima`, ...(q.done ? [`• ${plural(q.done, 'završena obaveza', 'završene obaveze', 'završenih obaveza')}`] : []), ...facts.map(([n, t]) => `• ${n} ${t}`)].join('\n') }).catch(() => {}); };
  const empty = !q.done && !facts.length && !q.days && !q.spent.length;
  return (
    <Page open={open} close={close} title={tr('Godina')}>
      {list.length > 1 && <View key="godine" style={x.wrap} accessibilityRole="tablist">{list.map(n => <Chip key={n} label={`${n}`} on={n === y} onPress={() => setY(n)} />)}</View>}
      {empty ? <Card key="prazno"><Text style={s.text}>{tr`Za ${y}. još nema ničega. Kvačice, trčanja, knjige i dnevnik se ovde saberu sami.`}</Text></Card> : <Card key={`obaveze${y}`}><Count style={x.big} n={q.done} say={big} /><Text style={s.title}>{tr('završenih obaveza')}</Text>
        {q.done > 0 && <><View style={x.chart} accessible accessibilityLabel={q.months.map((n, i) => `${tr(MONTHS[i])}: ${n}`).join(', ')}>{q.months.map((n, i) => <View key={i} style={x.col}><Fill style={[x.bar, i !== best && { backgroundColor: C.high }]} part={n / most} tall={80} /><Text style={x.tiny}>{tr(MONTHS[i])[0].toUpperCase()}</Text></View>)}</View><Text style={s.text}>{tr`Najviše je završeno u mesecu: ${tr(MONTHS[best])}, ${q.months[best]}.`}</Text></>}</Card>}
      {facts.length > 0 && <View key="brojke" style={x.facts}>{facts.map(([n, t]) => <View key={t} style={x.fact}><Text style={x.value} numberOfLines={1} adjustsFontSizeToFit>{n}</Text><Text style={s.sub}>{t}</Text></View>)}</View>}
      {(q.top || q.habit) && <Card key="najvise">{q.top && <><Text style={s.sub}>{tr('Najčešća obaveza')}</Text><Text style={s.title}>{q.top.t}</Text><Text style={s.sub}>{plural(q.top.n, 'put', 'puta', 'puta')}</Text></>}{q.habit && <View style={q.top && { marginTop: 14 }}><Text style={s.sub}>{tr('Najvernija navika')}</Text><Text style={s.title}>{q.habit.t}</Text><Text style={s.sub}>{plural(q.habit.n, 'dan', 'dana', 'dana')}</Text></View>}</Card>}
      {q.mood !== null && <Card key="volja"><Text style={s.sub}>{tr('Raspoloženje')}</Text><Text style={s.title}>{`${MOODS[Math.round(q.mood) - 1][1]} ${tr(MOODS[Math.round(q.mood) - 1][2])}`}</Text><Text style={s.sub}>{tr`Prosek ${q.mood.toFixed(1).replace('.', ',')} od 5, upisano ${plural(q.days, 'dan', 'dana', 'dana')}`}</Text></Card>}
      {(q.spent.length > 0 || q.kept.length > 0) && <Card key="novac">{q.spent.length > 0 && <><Text style={s.sub}>{tr('Potrošeno#novac')}</Text>{q.spent.map(m => <Text key={m.cur} style={s.title}>{money(m.n, m.cur)}</Text>)}</>}{q.kept.length > 0 && <View style={q.spent.length > 0 && { marginTop: 14 }}><Text style={s.sub}>{tr('Nije potrošeno, jer je želja prošla')}</Text>{q.kept.map(m => <Text key={m.cur} style={s.title}>{money(m.n, m.cur)}</Text>)}</View>}</Card>}
      {!empty && <View key="posalji" style={f.row}><Lime label={tr('Pošalji prijateljima')} onPress={send} /></View>}
      <Text key="nota" style={f.note}>{tr('U poruku ne ulaze novac i raspoloženje. Sve se računa na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, big: { color: C.accent, fontFamily: F.head, fontSize: 64, lineHeight: 72 }, chart: { flexDirection: 'row', alignItems: 'flex-end', minHeight: 110, marginTop: 14, marginBottom: 10 }, col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 6 }, bar: { width: 14, borderRadius: 5, backgroundColor: C.accent }, tiny: { color: C.soft, fontFamily: F.body, fontSize: 12 }, facts: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 }, fact: { flexGrow: 1, flexBasis: '45%', backgroundColor: C.raised, borderRadius: 26, padding: 16 }, value: { color: C.text, fontFamily: F.head, fontSize: 26, lineHeight: 34 } }));
