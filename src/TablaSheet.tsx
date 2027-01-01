// Tabla sa tri kolone. Na telefonu se vidi jedna kolona, a kartica se pomera strelicom.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { tr } from './i18n';
import { Icon } from './icons';
import { Fill } from './motion';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { addCards, type Board, type Boards, clearDone, type Col, COLS, dropCard, inCol, MANY_DOING, moveCard, ready } from './tabla';
import { C, sheet } from './theme';
import { toastUndo } from './toast';
import { AddBar, Card, Chip, s } from './ui';

export function TablaSheet({ open, close, value, set, task }: { open: boolean; close: () => void; value: Boards; set: (f: (v: Boards) => Boards) => void; /** Kartica kao obaveza za danas. */ task: (title: string) => void }) {
  const [at, setAt] = useState<string>(), [col, setCol] = useState<Col>(0), [pick, setPick] = useState<string>(), b = value.list.find(q => q.id === at) ?? (value.list.length === 1 ? value.list[0] : undefined);
  useEffect(() => { if (!open) { setAt(undefined); setPick(undefined); setCol(0); } }, [open]);
  const make = (t: string) => { const title = t.trim().slice(0, 60); if (!title) return false; const id = `${Date.now()}`; set(v => ({ list: [...v.list, { id, title: title[0].toUpperCase() + title.slice(1), cards: [] }] })); setAt(id); setCol(0); return true; };
  const line = (q: Board) => [0, 1, 2].map(c => `${tr(COLS[c])} ${inCol(q, c as Col).length}`).join(', ');
  if (!b || at === 'sve') return (
    <Page open={open} close={close} title={tr('Tabla')}>
      <AddBar key="nova" label={tr('Nova tabla')} hint={tr('Dodaj: renoviranje kupatila')} tip={tr('Napiši naziv table, na primer: renoviranje kupatila.')} onAdd={make} />
      {value.list.map(q => <Card key={q.id}><Pressable onPress={() => { setAt(q.id); setCol(0); }} style={x.row} accessibilityRole="button"><View style={{ flex: 1 }}><Text style={s.title}>{q.title}</Text><Text style={s.sub}>{line(q)}</Text><View style={x.track}><Fill style={x.fill} part={ready(q)} /></View></View><Icon name="strelica" size={18} color={C.soft} /></Pressable></Card>)}
      {!value.list.length && <Card><Text style={s.text}>{tr('Za veći posao sa mnogo sitnih stvari. Svaka prelazi iz kolone Čeka u Radi se, pa u Gotovo.')}</Text></Card>}
    </Page>);
  const list = inCol(b, col), go = (id: string, c: Col) => { set(v => moveCard(v, b.id, id, c, Date.now())); setPick(undefined); };
  return (
    <Page open={open} close={close} title={b.title}>
      <View style={x.wrap} accessibilityRole="tablist">{COLS.map((n, c) => <Chip key={n} label={`${tr(n)} ${inCol(b, c as Col).length}`} on={c === col} onPress={() => { setCol(c as Col); setPick(undefined); }} />)}</View>
      <View style={{ marginTop: 14 }}><AddBar key={`${b.id}${col}`} label={tr('Nova kartica')} hint={tr('Dodaj: izaberi pločice')} onAdd={t => { if (!t.trim()) return false; set(v => addCards(v, b.id, t, col, Date.now())); return true; }} /></View>
      {col === 1 && list.length > MANY_DOING && <Text style={[f.note, { color: C.warn }]}>{tr('Mnogo toga je započeto. Lakše je kad se prvo nešto završi.')}</Text>}
      <Card>{list.map(q => <View key={q.id}><View style={x.row}>
        <Pressable onPress={() => setPick(p => (p === q.id ? undefined : q.id))} style={{ flex: 1, paddingVertical: 10 }} accessibilityRole="button" accessibilityState={{ expanded: pick === q.id }}><Text style={[s.itemText, col === 2 && { color: C.soft }]}>{q.t}</Text></Pressable>
        {col < 2 && <Pressable onPress={() => go(q.id, (col + 1) as Col)} style={s.hit} accessibilityRole="button" accessibilityLabel={tr`Premesti u: ${tr(COLS[col + 1])}`}><Icon name={col === 1 ? 'kvaka' : 'strelica'} size={20} color={C.accent} /></Pressable>}</View>
        {pick === q.id && <View style={[x.wrap, { marginBottom: 10 }]}>{COLS.map((n, c) => c !== col && <Btn key={n} inset label={tr(n)} onPress={() => go(q.id, c as Col)} />)}{col < 2 && <Btn inset label={tr('U obaveze')} onPress={() => { task(q.t); setPick(undefined); }} />}<Btn inset red label={tr('Obriši')} onPress={() => { set(v => dropCard(v, b.id, q.id)); toastUndo(tr`Obrisano: ${q.t}`, () => set(v => ({ list: v.list.map(w => (w.id === b.id ? { ...w, cards: [...w.cards, q] } : w)) }))); }} /></View>}</View>)}
        {!list.length && <Text style={s.sub}>{tr('Prazno')}</Text>}</Card>
      <View style={f.row}><Btn label={tr('Sve table')} onPress={() => setAt('sve')} />{col === 2 && list.length > 0 && <Btn label={tr('Skloni gotovo')} onPress={() => { const was = list; set(v => clearDone(v, b.id)); toastUndo(tr`Sklonjeno: ${was.length}`, () => set(v => ({ list: v.list.map(w => (w.id === b.id ? { ...w, cards: [...w.cards, ...was] } : w)) }))); }} />}
        <Btn red label={tr('Obriši tablu')} onPress={() => { set(v => ({ list: v.list.filter(q => q.id !== b.id) })); setAt('sve'); toastUndo(tr`Obrisano: ${b.title}`, () => set(v => ({ list: [...v.list, b] }))); }} /></View>
    </Page>);
}
const x = sheet(() => ({ wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 }, track: { height: 8, borderRadius: 4, backgroundColor: C.high, overflow: 'hidden', marginTop: 12 }, fill: { height: 8, borderRadius: 4, backgroundColor: C.lime } }));
