// Radno vreme: jedno dugme za dolazak i odlazak, pauza, mesec i izveštaj.
import { useEffect, useState } from 'react';
import { Share, Text, View } from 'react-native';
import { dayKey, dayName, hhmm } from './brief';
import { dayMonth, MONTHS } from './dates';
import { lang, plural, tr } from './i18n';
import { Btn, f, Field, Page } from './Page';
import { Pressable } from './press';
import { type Currency, CURRENCIES, money, readAmount } from './racuni';
import { add, arrive, leave, line, long, minutes, monthOf, overlaps, parseTurn, report, rest, running, type Turn, type Work } from './radno';
import { C, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Chip, Heading, Lime, s } from './ui';

export function RadnoSheet({ open, close, value, set, cur }: { open: boolean; close: () => void; value: Work; set: (f: (v: Work) => Work) => void; cur: Currency }) {
  const [at, setAt] = useState(Date.now()), [ago, setAgo] = useState(0), [pick, setPick] = useState<string | null>(null), live = running(value), now = new Date(at), m = monthOf(value, now, ago), today = dayKey(now), mine = value.cur ?? cur;
  useEffect(() => { if (!open) return; setAt(Date.now()); setAgo(0); setPick(null); const t = setInterval(() => setAt(Date.now()), 15e3); return () => clearInterval(t); }, [open]);
  const go = (f2: (v: Work, at: number) => Work) => { const n = Date.now(); setAt(n); set(v => f2(v, n)); }, name = tr(MONTHS[+m.key.slice(5) - 1]), title = `${name[0].toUpperCase()}${name.slice(1)} ${m.key.slice(0, 4)}${lang().startsWith('sr') ? '.' : ''}`;
  const enter = (q: string) => { const t = parseTurn(q, new Date()); if (!t) { toast(tr('Upiši od kad do kad, na primer: juče 8-16 pauza 30.')); return false; } if (overlaps(value, t, Date.now())) { toast(tr('To vreme se preklapa sa onim što je već upisano.')); return false; } set(v => add(v, t, `${Date.now()}`)); return true; };
  const drop = (t: Turn) => { set(v => ({ ...v, list: v.list.filter(q => q.id !== t.id) })); toastUndo(tr`Obrisano: ${line(t, at)}`, () => set(v => add(v, t, t.id))); };
  return (
    <Page open={open} close={close} title={tr('Radno vreme')}>
      <Card key="sada"><Text style={s.sub}>{live ? (live.rest ? tr`Pauza od ${hhmm(live.rest)}` : tr`Na poslu od ${hhmm(live.from)}`) : tr('Nisi na poslu')}</Text><Text style={f.big} accessibilityLiveRegion="polite">{long(live ? minutes(live, at) : m.list.filter(t => dayKey(new Date(t.from)) === today).reduce((a, t) => a + minutes(t, at), 0))}</Text>
        <View style={f.row}>{live ? <><Lime label={tr('Kraj posla')} onPress={() => go(leave)} /><Btn inset label={live.rest ? tr('Nazad na posao') : tr('Pauza')} onPress={() => go(rest)} /></> : <Lime label={tr('Dolazak na posao')} onPress={() => go(arrive)} />}</View></Card>
      <View key="upis" style={{ marginTop: 14 }}><AddBar label={tr('Upiši dan')} hint={tr('juče 8-16 pauza 30')} onAdd={enter} /></View>
      <View key="mesec"><Heading title={title} /><View style={[x.wrap, { marginTop: 10 }]}><Chip label={tr('Prethodni mesec')} on={false} onPress={() => setAgo(a => Math.min(24, a + 1))} />{ago > 0 && <Chip label={tr('Ovaj mesec')} on={false} onPress={() => setAgo(0)} />}</View>
        <Card><Text style={s.title}>{[long(m.min), plural(m.days, 'radni dan', 'radna dana', 'radnih dana')].join(', ')}</Text>{m.days > 0 && <Text style={[s.text, { color: m.over < 0 ? C.warn : C.good }]}>{m.over < 0 ? tr`Manje od norme: ${long(-m.over)}` : tr`Preko norme: ${long(m.over)}`}</Text>}{m.sum !== null && <Text style={[s.title, { marginTop: 6 }]}>{money(Math.round(m.sum * 100) / 100, mine)}</Text>}
          {m.list.slice(0, 40).map(t => { const k = dayKey(new Date(t.from)), on = pick === t.id; return <View key={t.id}><Pressable onPress={() => setPick(on ? null : t.id)} style={x.row} accessibilityRole="button" accessibilityState={{ expanded: on }}><View style={{ flex: 1 }}><Text style={s.itemText}>{`${dayName(k)}, ${dayMonth(k)}`}</Text><Text style={s.sub}>{[line(t, at), t.pause ? tr`pauza ${t.pause} min` : ''].filter(Boolean).join(', ')}</Text></View></Pressable>{on && <View style={[f.row, { marginTop: 0, marginBottom: 8 }]}><Btn inset red label={tr('Obriši')} onPress={() => drop(t)} /></View>}</View>; })}
          {!m.list.length && <Text style={s.text}>{tr('Ovog meseca još nema ničega.')}</Text>}</Card>
        {m.list.length > 0 && <View style={f.row}><Btn label={tr('Pošalji izveštaj')} onPress={() => { Share.share({ message: report({ ...value, cur: mine }, m, `${tr('Radno vreme')}, ${title}`, at) }).catch(() => {}); }} /></View>}</View>
      <View key="norma"><Text style={f.label}>{tr('Norma na dan')}</Text><View style={x.wrap}>{[4, 6, 7, 7.5, 8, 10, 12].map(n => <Chip key={n} label={`${String(n).replace('.', ',')} h`} on={value.norm === n} onPress={() => set(v => ({ ...v, norm: n }))} />)}</View></View>
      <Field key="satnica" label={tr('Satnica, ako hoćeš')} defaultValue={value.rate ? String(value.rate).replace('.', ',') : ''} keyboardType="decimal-pad" maxLength={9} placeholder="12" onChangeText={q => { const n = q.trim() ? readAmount(q) : undefined; set(({ rate: _, ...v }) => ({ ...v, ...(n && { rate: n, cur: v.cur ?? cur }) })); }} />
      {!!value.rate && <View key="valuta" style={[x.wrap, { marginTop: 12 }]}>{CURRENCIES.map(c => <Chip key={c} label={c} on={mine === c} onPress={() => set(v => ({ ...v, cur: c }))} />)}</View>}
      <Text key="nota" style={f.note}>{tr('Ostaje na telefonu. Zarada je bruto računica: sati puta satnica.')}</Text>
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, row: { flexDirection: 'row', alignItems: 'center', minHeight: 56, gap: 12 } }));
