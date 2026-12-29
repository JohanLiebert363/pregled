// Lista, tabla ili račun sa fotografije, i tekst iz menija Podeli. Pre upisa se sve vidi i može da se izbaci.
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { AppError } from './etcode/core/types';
import { explain, type Found, readPhoto, useAccount } from './account';
import { type Task, dayKey, dayName, parseTask } from './brief';
import { dayMonth } from './dates';
import { readPlan } from './dogovor';
import { Btn, f, Field, Page } from './Page';
import { whenText } from './poruke';
import { Pressable } from './press';
import { type Bill, CURRENCIES, type Currency, money, nextDue } from './racuni';
import { C } from './theme';
import { Card, Check, Lime, s } from './ui';
import { cleanText } from './unos';
import { tr } from './i18n';

type Piece = { id: number; on: boolean; kind: Found['vrsta']; title: string; date?: string; time?: string; amount?: number; cur: Currency };
export type Source = { n: number; /** Fotografija ili tekst iz druge aplikacije. */ uri?: string; text?: string; failed?: boolean };
type Out = { tasks: Omit<Task, 'id'>[]; bills: Omit<Bill, 'id'>[]; shop: string[] };

const fromPhoto = (l: Found[]): Piece[] => l.map((v, id) => ({ id, on: true, kind: v.vrsta, title: cleanText(v.naslov), date: v.datum || undefined, time: v.vreme || undefined, amount: v.iznos ?? undefined, cur: CURRENCIES.find(c => c === v.valuta) ?? 'RSD' }));
/** Svaki red je jedna obaveza, a rečenica sa dogovorom se čita kao i poruka. */
export function fromText(text: string, now = new Date()): Piece[] {
  const lines = cleanText(text, true).split('\n').map(l => l.replace(/^\s*(?:[-*•▪☐✓]|\d{1,2}[.)])\s+/, '').trim()).filter(l => /\p{L}/u.test(l) && !/^https?:\/\/\S+$/.test(l)).slice(0, 30);
  return lines.flatMap((l, id): Piece[] => {
    const p = readPlan({ app: '', from: '', text: l, at: now.getTime() }, now) ?? parseTask(l.slice(0, 200), now, dayKey(now));
    return p ? [{ id, on: true, kind: 'obaveza', title: p.title.slice(0, 120), date: p.date, time: p.time, cur: 'RSD' }] : [];
  });
}
/** Manja slika stigne brže, a slova se i dalje čitaju. EXIF sa mestom slikanja se pritom gubi. */
async function shrink(uri: string): Promise<string> {
  const ctx = ImageManipulator.ImageManipulator.manipulate(uri), first = await ctx.renderAsync(), big = Math.max(first.width, first.height), wide = first.width >= first.height;
  const image = big > 1400 ? await ImageManipulator.ImageManipulator.manipulate(first).resize(wide ? { width: 1400 } : { height: 1400 }).renderAsync() : first;
  for (const compress of [0.7, 0.45, 0.25]) { const r = await image.saveAsync({ format: ImageManipulator.SaveFormat.JPEG, compress, base64: true }), data = (r.base64 ?? '').replace(/^data:[^,]+,/, '').replace(/\s/g, ''); if (data && data.length < 1_350_000) return data; }
  throw new AppError(tr('Slika je prevelika. Probaj da slikaš bliže.'));
}

export function UvozSheet({ open, source, close, add, account }: { open: boolean; source: Source | null; close: () => void; add: (o: Out) => void; account: () => void }) {
  const inside = useAccount().stage === 'prijavljen', [list, setList] = useState<Piece[] | null>(null), [busy, setBusy] = useState(false), [bad, setBad] = useState(''), [text, setText] = useState(''), job = useRef(0), now = new Date();
  const read = async (uri: string) => {
    if (!inside) return setBad(tr('Za čitanje slike treba nalog. Prijavi se, pa pokušaj ponovo.'));
    const id = ++job.current; setBusy(true); setBad(''); setList(null);
    try { const got = fromPhoto(await readPhoto(await shrink(uri), `${dayName(dayKey(now))}, ${dayKey(now)}`)); if (id === job.current) { setList(got); if (!got.length) setBad(tr('Na slici nisam našao ništa za upis. Slikaj bliže i pri boljem svetlu.')); } }
    catch (e) { if (id === job.current) setBad(explain(e)); }
    if (id === job.current) setBusy(false);
  };
  const pick = async (camera: boolean) => {
    setBad('');
    try {
      if (camera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) return setBad(tr('Dozvoli kameru za Pregled u podešavanjima telefona, ili izaberi sliku iz galerije.'));
      const r = camera ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 }) : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
      if (!r.canceled && r.assets[0]) await read(r.assets[0].uri);
    } catch { setBad(tr('Slika nije otvorena. Pokušaj ponovo.')); }
  };
  const readText = (t: string) => { const got = fromText(t); setList(got); setBad(got.length ? '' : tr('U tekstu nema ničega za upis.')); };
  useEffect(() => {
    if (!open) { job.current++; setBusy(false); return; }
    setList(null); setBad(source?.failed ? tr('Podeljeno nije pročitano. Pokušaj ponovo.') : ''); setText(source?.text ?? '');
    if (source?.uri) void read(source.uri); else if (source?.text) readText(source.text);
  }, [open, source?.n]);
  const patch = (id: number, p: Partial<Piece>) => setList(l => l && l.map(q => (q.id === id ? { ...q, ...p } : q)));
  const chosen = list?.filter(p => p.on) ?? [];
  const save = () => {
    const today = dayKey(now);
    add({
      tasks: chosen.filter(p => p.kind === 'obaveza').map(p => ({ title: p.title, date: p.date && p.date >= today ? p.date : today, time: p.time, done: false, ...(p.time ? { remind: [60] } : {}) })),
      bills: chosen.filter(p => p.kind === 'racun').map(p => { const day = p.date ? +p.date.slice(8) : now.getDate(); return { title: p.title.slice(0, 60), amount: p.amount, cur: p.cur, day, due: p.date ?? nextDue(day, now), every: 'jednom' as const }; }),
      shop: chosen.filter(p => p.kind === 'kupovina').map(p => p.title),
    });
    close();
  };
  const NEXT: Record<Piece['kind'], [Piece['kind'], string]> = { obaveza: ['kupovina', tr('Obaveza')], kupovina: ['racun', tr('Kupovina')], racun: ['obaveza', tr('Račun')] };
  return (
    <Page open={open} close={close} title={tr('Sa slike ili teksta')}>
      <Text style={f.text}>{tr('Slikaj listu, tablu, poziv ili račun, a Pregled od toga napravi obaveze.')}</Text>
      <View style={f.row}><Lime label={tr('Slikaj')} onPress={() => { if (!busy) void pick(true); }} /><Btn label={tr('Iz galerije')} onPress={() => { if (!busy) void pick(false); }} /></View>
      <Text style={f.note}>{tr('Slika ide preko našeg servera do Google Gemini-ja da se pročita. Server je ne čuva.')}</Text>
      {!source?.uri && <><Field label={tr('Ili nalepi tekst')} tall value={text} onChangeText={setText} maxLength={8000} placeholder={tr('Svaki red postaje jedna obaveza')} />{!!text.trim() && <View style={f.row}><Btn label={tr('Pročitaj tekst')} onPress={() => readText(text)} /></View>}</>}
      {busy && <View style={[f.row, { marginTop: 24 }]}><ActivityIndicator color={C.accent} /><Text style={f.note}>{tr('Čitam sliku.')}</Text></View>}
      {!!bad && <Text style={f.bad} accessibilityLiveRegion="polite">{bad}</Text>}
      {!!bad && !inside && <View style={f.row}><Btn label={tr('Prijavi se')} onPress={account} /></View>}
      {!!list?.length && <><Text style={f.h}>{tr('Šta da upišem')}</Text>
        <Card>{list.map(p => (
          <View key={p.id} style={[s.item, { gap: 8, minHeight: 64 }]}>
            <View style={{ flex: 1, opacity: p.on ? 1 : 0.45 }}><Text style={s.itemText}>{p.title}</Text>{!!(p.date || p.time || p.amount) && <Text style={s.sub}>{[p.kind === 'racun' ? (p.date ? dayMonth(p.date) : '') : p.date ? whenText({ date: p.date, time: p.time }) : p.time, p.amount ? money(p.amount, p.cur) : ''].filter(Boolean).join(', ')}</Text>}</View>
            <Pressable onPress={() => patch(p.id, { kind: NEXT[p.kind][0] })} style={s.hit} accessibilityRole="button" accessibilityHint={tr('Menja vrstu')}><Text style={s.link}>{NEXT[p.kind][1]}</Text></Pressable>
            <Pressable onPress={() => patch(p.id, { on: !p.on })} style={s.hit} accessibilityRole="checkbox" accessibilityState={{ checked: p.on }} accessibilityLabel={p.title}><Check on={p.on} /></Pressable>
          </View>))}</Card>
        {chosen.length > 0 && <View style={f.stack}><Lime wide label={tr`Upiši (${chosen.length})`} onPress={save} /></View>}</>}
    </Page>);
}
