// AI alati uz plan Pro i Business: plan nedelje, pisanje, sažimanje i prevod.
import * as Clipboard from 'expo-clipboard';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Share, Text, View } from 'react-native';
import { askTool, explain, type Tool, wakeAI } from './account';
import { aboutUser, mayShareDay } from './ai';
import { Btn, f, Field, Page } from './Page';
import { C } from './theme';
import { Card, Chip, Lime } from './ui';
import { tr } from './i18n';

export const TOOLS = [['nedelja', 'Isplaniraj nedelju'], ['napisi', 'Napiši'], ['sazmi', 'Sažmi'], ['prevedi', 'Prevedi']] as const;
export type ToolId = (typeof TOOLS)[number][0];
/** Sva dugmad u asistentu. „Cilj u plan” ima svoj prozor. */
export const CHIPS: readonly (readonly [ToolId | 'cilj', string])[] = [['cilj', 'Cilj u plan'], ...TOOLS];
export function ToolSheet({ tool, pick, close, week }: { tool: ToolId | null; pick: (t: ToolId) => void; close: () => void; /** Obaveze i vreme za sedam dana. */ week: () => string }) {
  const [text, setText] = useState(''), [said, setSaid] = useState(''), [busy, setBusy] = useState(false), [bad, setBad] = useState(''), [copied, setCopied] = useState(false), [shown, setShown] = useState<ToolId>('napisi'), job = useRef(0);
  useEffect(() => { if (tool) { setShown(tool); wakeAI(); } job.current++; setBusy(false); setSaid(''); setBad(''); setCopied(false); }, [tool]);
  const plan = shown === 'nedelja', hint = { nedelja: tr('Šta još treba da stane u nedelju? Može i prazno.'), napisi: tr('Na primer: poruka komšiji da u subotu imam goste'), sazmi: tr('Nalepi tekst'), prevedi: tr('Nalepi tekst') }[shown];
  const run = async () => {
    if (busy) return; if (!plan && !text.trim()) return setBad(tr('Upiši tekst.'));
    const id = ++job.current, mine = () => id === job.current; // odgovor za alat sa kog je korisnik otišao se ne prikazuje
    setBusy(true); setBad(''); setSaid(''); setCopied(false);
    // Tekst koji se sažima ili prevodi ne treba da se meša sa beleškama o korisniku.
    try { const all = await askTool(shown as Tool, plan ? `${week()}\n\nŽelje korisnika: ${text.trim() || 'nema'}` : text, plan || shown === 'napisi' ? aboutUser(!plan && mayShareDay()).slice(0, 6000) : '', t => { if (mine()) setSaid(s => s + t); }); if (mine()) setSaid(all); }
    catch (e) { if (mine()) { setSaid(''); setBad(explain(e)); } }
    if (mine()) setBusy(false);
  };
  return (
    <Page open={!!tool} close={close} title={tr('AI alati')}>
      <View style={f.row} accessibilityRole="tablist">{TOOLS.map(([k, l]) => <Chip key={k} label={tr(l)} on={shown === k} onPress={() => pick(k)} />)}</View>
      <Field label={plan ? tr('Tvoje želje') : shown === 'napisi' ? tr('Šta da napišem') : tr('Tekst')} tall value={text} onChangeText={setText} maxLength={12_000} placeholder={hint} />
      {plan && <Text style={f.note}>{tr('AI dobija tvoje obaveze, kalendar i vreme za narednih sedam dana.')}</Text>}
      <View style={f.row}><Lime wide label={{ nedelja: tr('Isplaniraj'), napisi: tr('Napiši'), sazmi: tr('Sažmi'), prevedi: tr('Prevedi') }[shown]} onPress={run} /></View>
      {busy && !said && <ActivityIndicator color={C.accent} style={{ marginTop: 16, alignSelf: 'flex-start' }} accessibilityLabel={tr('AI piše')} />}
      {!!bad && <Text style={f.bad} accessibilityLiveRegion="polite">{bad}</Text>}
      {!!said && <><Card><Text style={f.text} selectable>{said}</Text></Card>
        {!busy && <View style={f.row}><Btn label={copied ? tr('Kopirano') : tr('Kopiraj')} onPress={() => { Clipboard.setStringAsync(said).then(() => setCopied(true)).catch(() => {}); }} /><Btn label={tr('Podeli')} onPress={() => { Share.share({ message: said }).catch(() => {}); }} /></View>}
        <Text style={f.note}>{tr('AI može da pogreši. Važne stvari proveri.')}</Text></>}
    </Page>);
}
