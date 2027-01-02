// Biljke: ko je žedan, jedan dodir za sve, i raspored koji zna da je zima.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { addPlant, byThirst, isWarm, KNOWN, type Plant, type Plants, real, STEPS, thirsty, toFeed, wait, water } from './biljke';
import { dayKey } from './brief';
import { dayMonth } from './dates';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Fill } from './motion';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { C, sheet } from './theme';
import { toast, toastUndo } from './toast';
import { AddBar, Card, Chip, Heading, Lime, s, Toggle } from './ui';

export function BiljkeSheet({ open, close, now, value, set }: { open: boolean; close: () => void; now: Date; value: Plants; set: (f: (v: Plants) => Plants) => void }) {
  const [pick, setPick] = useState<string | null>(null), today = dayKey(now), dry = thirsty(value, now), rows = byThirst(value, now); useEffect(() => { if (open) setPick(null); }, [open]);
  const pour = (l: Plant[]) => { const was = value; set(v => water(v, l.map(p => p.id), today)); toastUndo(l.length === 1 ? tr`Zaliveno: ${l[0].name}` : tr`Zaliveno biljaka: ${l.length}`, () => set(() => was)); };
  const add = (q: string) => { const id = `${Date.now()}`, r = addPlant(value, q, id); if (!r) { toast(tr('Spisak je pun. Obriši nešto staro.')); return false; } set(v => addPlant(v, q, id) ?? v); return true; }, patch = (id: string, p: Partial<Plant>) => set(v => ({ list: v.list.map(q => (q.id === id ? { ...q, ...p } : q)) }));
  const due = (n: number) => (n < 0 ? tr`kasni ${plural(-n, 'dan', 'dana', 'dana')}` : n === 0 ? tr('danas') : n === 1 ? tr('sutra') : tr`za ${plural(n, 'dan', 'dana', 'dana')}`);
  return (
    <Page open={open} close={close} title={tr('Biljke')}>
      <AddBar label={tr('Nova biljka')} hint={tr('Dodaj: fikus u dnevnoj')} onAdd={add} />
      {value.list.length > 0 && <Card key="danas"><Text style={s.sub}>{dry.length ? tr('Danas zalij') : tr('Danas niko nije žedan')}</Text><Text style={f.big}>{dry.length ? dry.map(p => p.name).join(', ') : tr`Sledeća: ${rows[0].p.name}, ${due(rows[0].left)}`}</Text>{dry.length > 1 && <View style={f.row}><Lime label={tr('Sve je zaliveno')} onPress={() => pour(dry)} /></View>}</Card>}
      {rows.map(({ p, left }) => { const on = pick === p.id, every = isWarm(today) ? p.warm : p.cold, last = p.log.at(-1), q = real(p, now), fed = toFeed(p, now); return <Card key={p.id}>
        <View style={x.top}><Pressable onPress={() => setPick(on ? null : p.id)} style={{ flex: 1, minHeight: 48, justifyContent: 'center' }} accessibilityRole="button" accessibilityState={{ expanded: on }}><Text style={s.title}>{p.name}</Text><Text style={[s.sub, left < 0 && { color: C.warn }]}>{[due(left), last && tr`zalivena ${dayMonth(last)}`, fed && tr('vreme je za prihranu')].filter(Boolean).join(', ')}</Text></Pressable>
          {left <= 0 ? <Lime label={tr('Zaliveno')} onPress={() => pour([p])} /> : last === today ? <Icon name="kvaka" size={22} color={C.good} /> : <Btn inset label={tr('Zaliveno')} onPress={() => pour([p])} />}</View>
        {!!last && <View style={x.track}><Fill style={[x.fill, left < 0 && { backgroundColor: C.warn }]} part={Math.max(0, Math.min(1, left / Math.max(1, every)))} /></View>}
        {left <= 0 && <View style={f.row}><Btn inset label={tr('Zemlja je još vlažna')} onPress={() => { const was = p.later; set(v => wait(v, p.id, now)); toastUndo(tr`${p.name}: pitam ponovo za dva dana.`, () => patch(p.id, { later: was })); }} />{fed && <Btn inset label={tr('Prihranjena')} onPress={() => patch(p.id, { fed: today })} />}</View>}
        {left > 0 && fed && <View style={f.row}><Btn inset label={tr('Prihranjena')} onPress={() => patch(p.id, { fed: today })} /></View>}
        {on && <>
          {([['warm', tr('Od aprila do septembra, na koliko')], ['cold', tr('Od oktobra do marta, na koliko')]] as const).map(([k, l]) => <View key={k}><Text style={f.label}>{l}</Text><View style={x.wrap}>{STEPS.map(n => <Chip key={n} raised label={plural(n, 'dan', 'dana', 'dana')} on={p[k] === n} onPress={() => patch(p.id, { [k]: n })} />)}</View></View>)}
          {q !== null && q !== every && <View style={{ marginTop: 14 }}><Text style={s.text}>{tr`Ti je zalivaš na ${plural(q, 'dan', 'dana', 'dana')}.`}</Text><View style={f.row}><Btn inset label={tr('Uzmi taj razmak')} onPress={() => patch(p.id, isWarm(today) ? { warm: q } : { cold: q })} /></View></View>}
          <View style={f.between}><Text style={f.text}>{tr('Prihrana jednom mesečno, od marta do septembra')}</Text><Toggle label={tr('Prihrana jednom mesečno, od marta do septembra')} value={!!p.feed} onChange={feed => patch(p.id, { feed: feed || undefined })} /></View>
          {p.log.length > 0 && <Text style={[s.sub, { marginTop: 12 }]}>{p.log.slice(-6).reverse().map(d => dayMonth(d)).join(', ')}</Text>}
          <View style={f.row}><Btn inset red label={tr('Obriši')} onPress={() => { setPick(null); set(v => ({ list: v.list.filter(w => w.id !== p.id) })); toastUndo(tr`Obrisano: ${p.name}`, () => set(v => ({ list: [...v.list, p] }))); }} /></View></>}</Card>; })}
      {!value.list.length && <Card key="prazno"><Text style={s.text}>{tr('Dodaj biljke koje imaš. Pregled kaže koja je žedna, a zimi pita ređe.')}</Text></Card>}
      <View key="poznate"><Heading title={tr('Česte biljke')} /><View style={[x.wrap, { marginTop: 10 }]}>{KNOWN.filter(([n]) => !value.list.some(p => p.name === tr(n))).map(([n, warm, cold]) => <Chip key={n} label={`+ ${tr(n)}`} on={false} onPress={() => { const id = `${Date.now()}`; set(v => { const r = addPlant(v, tr(n), id); return r ? { list: r.list.map(p => (p.id === id ? { ...p, warm, cold } : p)) } : v; }); }} />)}</View></View>
      <Text key="nota" style={f.note}>{tr('Razmaci su okvirni. Pre zalivanja stavi prst u zemlju: ako je vlažna, sačekaj. Podsetnik stiže ujutru, a spisak ostaje na telefonu.')}</Text>
    </Page>);
}
const x = sheet(() => ({ top: { flexDirection: 'row', alignItems: 'center', gap: 12 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, track: { height: 8, borderRadius: 4, backgroundColor: C.high, overflow: 'hidden', marginTop: 10 }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent } }));
