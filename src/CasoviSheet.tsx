// Raspored časova: po danima, sa A i B nedeljom i raspustom.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { addDays, dayKey, hhmm, weekdayName } from './brief';
import { dayMonth } from './dates';
import { tr } from './i18n';
import { Icon } from './icons';
import { Mesec } from './Mesec';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { WEEK } from './repeat';
import { lessonsOn, parseLesson, type School, weekNo } from './smene';
import { C, F, sheet } from './theme';
import { AddBar, Card, Chip, s, Toggle } from './ui';

export function CasoviSheet({ open, close, now, value, set }: { open: boolean; close: () => void; now: Date; value: School; set: (f: (v: School) => School) => void }) {
  const today = dayKey(now), [day, setDay] = useState(now.getDay()), [cal, setCal] = useState(false), clock = hhmm(now.getTime()), rest = !!value.off && today <= value.off, left = rest ? [] : lessonsOn(value, today).filter(l => l.to > clock), next = left[0], twin = value.list.some(l => l.week !== undefined), ab = weekNo(value, today) ? 'B' : 'A';
  useEffect(() => { if (open) setDay(now.getDay()); }, [open]);
  const list = value.list.filter(l => l.day === day).sort((a, b) => a.from.localeCompare(b.from)), days = WEEK.filter(d => (d !== 0 && d !== 6) || d === day || value.list.some(l => l.day === d));
  return (
    <Page open={open} close={close} title={tr('Raspored časova')}>
      <AddBar label={tr('Nov čas')} hint={tr('Dodaj: pon 8:00-8:45 matematika, 12')} tip={tr('Napiši dan, vreme i predmet, na primer: pon 8:00-8:45 matematika, kabinet 12.')} onAdd={q => { const l = parseLesson(q, day); if (!l) return false; set(v => ({ ...v, list: [...v.list, { ...l, id: `${Date.now()}` }].slice(-200) })); setDay(l.day); return true; }} />
      {value.list.length > 0 && <Card key="sada"><Text style={s.sub}>{rest ? tr('Raspust') : next && next.from <= clock ? tr('Sada') : tr('Sledeći danas')}</Text><Text style={x.big}>{rest ? tr`Do ${dayMonth(value.off!)}` : next ? next.title : tr('Nema više časova')}</Text>{next && <Text style={s.text}>{[`${next.from}–${next.to}`, next.room].filter(Boolean).join(', ')}</Text>}{twin && !rest && <Text style={[s.sub, { marginTop: 6 }]}>{tr`Ove nedelje je ${ab} raspored.`}</Text>}</Card>}
      <View key="dani" style={x.wrap} accessibilityRole="tablist">{days.map(d => <Chip key={d} label={weekdayName(d).slice(0, 3)} on={d === day} onPress={() => setDay(d)} />)}</View>
      <Card key={`dan${day}`}>{list.map(l => <View key={l.id} style={x.row}><View style={x.times}><Text style={x.time}>{l.from}</Text><Text style={s.sub}>{l.to}</Text></View><View style={{ flex: 1 }}><Text style={s.itemText}>{l.title}</Text>{!!l.room && <Text style={s.sub}>{l.room}</Text>}</View><Pressable onPress={() => set(v => ({ ...v, list: v.list.map(q => (q.id !== l.id ? q : { ...q, week: q.week === undefined ? 0 : q.week === 0 ? 1 : undefined })) }))} style={x.ab} accessibilityRole="button" accessibilityLabel={l.week === undefined ? tr('Svake nedelje') : tr`Nedelja ${l.week ? 'B' : 'A'}`}><Text style={[x.abText, l.week !== undefined && { color: C.accent }]}>{l.week === undefined ? 'A+B' : l.week ? 'B' : 'A'}</Text></Pressable><Pressable onPress={() => set(v => ({ ...v, list: v.list.filter(q => q.id !== l.id) }))} style={s.hit} accessibilityRole="button" accessibilityLabel={`${tr('Obriši')}: ${l.title}`}><Icon name="zatvori" size={16} color={C.soft} /></Pressable></View>)}{!list.length && <Text style={s.note}>{tr('Za ovaj dan nema časova. Ovde možeš da pišeš i samo: 9:50 fizika.')}</Text>}</Card>
      {value.list.length > 0 && <Card key="prikaz"><View style={x.line}><Text style={[s.itemText, { flex: 1 }]}>{tr('Pokaži među obavezama')}</Text><Toggle label={tr('Pokaži među obavezama')} value={value.show} onChange={v => set(q => ({ ...q, show: v }))} /></View>{twin && <View style={x.line}><Text style={[s.itemText, { flex: 1 }]}>{tr`Ova nedelja je ${ab}`}</Text><Btn inset label={tr('Zameni')} onPress={() => set(v => ({ ...v, flip: !v.flip }))} /></View>}
        <View style={x.line}><Text style={[s.itemText, { flex: 1 }]}>{value.off && rest ? tr`Raspust do ${dayMonth(value.off)}` : tr('Raspust')}</Text><Btn inset label={rest ? tr('Prekini') : cal ? tr('Odustani') : tr('Izaberi dan')} onPress={() => { if (rest) set(v => ({ ...v, off: undefined })); else setCal(!cal); }} /></View>{cal && !rest && <Mesec value={dayKey(addDays(now, 14))} now={now} pick={k => { set(v => ({ ...v, off: k })); setCal(false); }} />}</Card>}
      <Text key="nota" style={f.note}>{tr('Slovo desno znači da je čas samo svake druge nedelje. Dodirni ga da promeniš.')}</Text>
    </Page>);
}
const x = sheet(() => ({ big: { color: C.text, fontFamily: F.head, fontSize: 28, lineHeight: 36 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64 }, times: { width: 52 }, time: { color: C.accent, fontFamily: F.head, fontSize: 16 }, ab: { minWidth: 48, height: 44, alignItems: 'center', justifyContent: 'center' }, abText: { color: C.soft, fontFamily: F.head, fontSize: 14 }, line: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 } }));
