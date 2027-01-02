// Dve kratke igre: račun na vreme, u talasima, i pamćenje brojeva.
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { type Best, digits, SECONDS, showFor, sum, type Sum, waveOf, worthOf } from './igre';
import { plural, tr } from './i18n';
import { Count, Fill } from './motion';
import { Btn, f, Page } from './Page';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { TextInput } from './TextInput';
import { Card, Lime, s } from './ui';

type SetBest = (f: (b: Best) => Best) => void;
const TONES = ['#8E7BFF', '#FF9A62', '#5BD0A0', '#FFC22E'];
function Racun({ best, set, out }: { best: number; set: SetBest; out: () => void }) {
  const [end] = useState(() => Date.now() + SECONDS * 1000), [left, setLeft] = useState(SECONDS), [right, setRight] = useState(0), [score, setScore] = useState(0), [q, setQ] = useState<Sum>(() => sum(1)), [bad, setBad] = useState<number | null>(null), since = useRef(Date.now()), was = useRef(best), over = left <= 0, wave = waveOf(right);
  useEffect(() => { const t = setInterval(() => setLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000))), 200); return () => clearInterval(t); }, []);
  useEffect(() => { if (over && score > was.current) set(b => ({ ...b, racun: Math.max(b.racun, score) })); }, [over]);
  const tap = (n: number) => { if (over || bad !== null) return; if (n === q.answer) { const r = right + 1; setScore(v => v + worthOf(Date.now() - since.current, wave)); setRight(r); setQ(sum(waveOf(r))); since.current = Date.now(); } else { setBad(n); setTimeout(() => { setBad(null); setQ(sum(wave)); since.current = Date.now(); }, 700); } };
  if (over) return <Card><Text style={s.title}>{score > was.current ? tr('Nov rekord!') : tr('Vreme je isteklo')}</Text><Count style={x.score} n={score} /><Text style={s.text}>{tr`Tačnih: ${right}, talas ${wave}. Najbolje: ${Math.max(score, was.current)}`}</Text><View style={f.row}><Lime label={tr('Gotovo')} onPress={out} /></View></Card>;
  return <Card><View style={x.head}><Text style={x.small}>{tr`Talas ${wave}`}</Text><Text style={x.small}>{left} s</Text><Text style={x.small}>{score}</Text></View><View style={x.track}><Fill style={x.fill} part={left / SECONDS} /></View>
    <Text style={x.sum} accessibilityLiveRegion="polite">{q.text}</Text>
    <View style={x.grid}>{q.options.map((o, i) => <Pressable key={`${q.text}${o}`} onPress={() => tap(o)} style={[x.option, { backgroundColor: bad !== null && o === q.answer ? TONES[2] : bad === o ? '#E5533D' : TONES[i] }]} accessibilityRole="button"><Text style={x.optionText}>{o}</Text></Pressable>)}</View></Card>;
}
function Brojevi({ best, set, out }: { best: number; set: SetBest; out: () => void }) {
  const [n, setN] = useState(4), [what, setWhat] = useState(() => digits(4)), [seen, setSeen] = useState(true), [said, setSaid] = useState(''), [end, setEnd] = useState(false), was = useRef(best);
  useEffect(() => { if (!seen || end) return; const t = setTimeout(() => setSeen(false), showFor(n)); return () => clearTimeout(t); }, [seen, what, end]);
  const check = () => { if (!said) return; if (said !== what) return setEnd(true); set(b => ({ ...b, brojevi: Math.max(b.brojevi, n) })); setN(n + 1); setWhat(digits(n + 1)); setSaid(''); setSeen(true); };
  if (end) return <Card><Text style={s.title}>{n - 1 > was.current && n > 4 ? tr('Nov rekord!') : tr('Ovaj put nije')}</Text><Text style={s.text}>{tr`Broj je bio ${what}, a upisano je ${said}.`}</Text><Text style={x.score}>{n > 4 ? n - 1 : 0}</Text><Text style={s.text}>{tr`cifara zapamćeno. Najbolje: ${Math.max(was.current, n > 4 ? n - 1 : 0)}`}</Text><View style={f.row}><Lime label={tr('Gotovo')} onPress={out} /></View></Card>;
  return <Card><View style={x.head}><Text style={x.small}>{plural(n, 'cifra', 'cifre', 'cifara')}</Text></View>{seen ? <><Text style={x.sum} adjustsFontSizeToFit numberOfLines={1}>{what}</Text><Text style={[s.text, { textAlign: 'center' }]}>{tr('Zapamti broj')}</Text></> : <><TextInput autoFocus style={x.input} value={said} onChangeText={t => setSaid(t.replace(/\D/g, ''))} keyboardType="number-pad" maxLength={20} returnKeyType="done" onSubmitEditing={check} accessibilityLabel={tr('Koji je bio broj?')} placeholder={tr('Koji je bio broj?')} placeholderTextColor={C.soft} /><Lime wide label={tr('Proveri')} onPress={check} /></>}</Card>;
}
export function IgreSheet({ open, close, best, set }: { open: boolean; close: () => void; best: Best; set: SetBest }) {
  const [game, setGame] = useState<'racun' | 'brojevi' | null>(null), leave = () => setGame(null); useEffect(() => { if (!open) setGame(null); }, [open]);
  return (
    <Page open={open} close={close} title={tr('Igre za glavu')}>
      {game === 'racun' ? <Racun key="racun" best={best.racun} set={set} out={leave} /> : game === 'brojevi' ? <Brojevi key="brojevi" best={best.brojevi} set={set} out={leave} /> : <View key="izbor">
        <Card><Text style={x.name}>{tr('Brzi račun')}</Text><Text style={s.text}>{tr('Minut vremena i četiri ponuđena odgovora. Brži odgovor vredi više, a svaki peti diže talas.')}</Text><View style={f.row}><Lime label={tr('Igraj')} onPress={() => setGame('racun')} />{best.racun > 0 && <Text style={s.sub}>{tr`Najbolje: ${best.racun}`}</Text>}</View></Card>
        <Card><Text style={x.name}>{tr('Zapamti broj')}</Text><Text style={s.text}>{tr('Broj se pokaže na trenutak, pa ga upišeš. Svaki put je za cifru duži.')}</Text><View style={f.row}><Lime label={tr('Igraj#broj')} onPress={() => setGame('brojevi')} />{best.brojevi > 0 && <Text style={s.sub}>{tr`Najbolje: ${best.brojevi}`}</Text>}</View></Card>
        <Text style={f.note}>{tr('Pauza od minut dva, bez interneta i bez reklama.')}</Text></View>}
      {game && <View key="izlaz" style={f.row}><Btn label={tr('Prekini')} onPress={leave} /></View>}
    </Page>);
}
const x = sheet(() => ({
  head: { flexDirection: 'row', justifyContent: 'space-between' }, small: { color: C.soft, fontFamily: F.strong, fontSize: 16 }, track: { height: 10, borderRadius: 5, backgroundColor: C.high, overflow: 'hidden', marginTop: 10 }, fill: { height: 10, backgroundColor: C.accent }, sum: { color: C.text, fontFamily: F.head, fontSize: 54, lineHeight: 64, textAlign: 'center', marginVertical: 26 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, option: { flexGrow: 1, flexBasis: '45%', height: 84, borderRadius: 24, alignItems: 'center', justifyContent: 'center' }, optionText: { color: '#101102', fontFamily: F.head, fontSize: 30 }, score: { color: C.text, fontFamily: F.head, fontSize: 72, lineHeight: 80 }, name: { color: C.text, fontFamily: F.head, fontSize: 22 },
  input: { height: 64, borderRadius: 24, backgroundColor: C.high, color: C.text, fontFamily: F.head, fontSize: 30, textAlign: 'center', marginVertical: 18 },
}));
