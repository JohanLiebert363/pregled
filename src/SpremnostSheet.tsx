// Spremnost: jedan broj iz sna i pulsa, uz objašnjenje odakle je. Bez podataka sa sata nema broja.
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { dayKey, shortDay } from './brief';
import { DEMO } from './demo';
import { plural, tr } from './i18n';
import { Icon } from './icons';
import { Fill } from './motion';
import { Btn, f, Page } from './Page';
import { BASE, DAYS, type Heart, NO_HEART, past, type Piece, readiness, SAY, sayOf } from './spremnost';
import { askHeart, healthSettings, pullHealth, pullHeart } from './telefon';
import { C, F, sheet } from './theme';
import type { HealthApi } from './useHealth';
import { Card, Heading, Lime, s } from './ui';
import { demoHeart, demoNights, duration, type HealthDay, readHealth } from './zdravlje';

const SIZE = 200, R = 84, LEN = 2 * Math.PI * R, TONE = { dobro: '#5FCFA2', srednje: '#FFC22E', slabo: '#FF9B62' } as const;
function Row({ p, goal }: { p: Piece; goal: number }) {
  const name = { san: tr('San'), hrv: tr('Varijabilnost pulsa'), puls: tr('Puls u mirovanju') }[p.id], val = p.now === null ? '–' : p.id === 'san' ? duration(p.now) : p.id === 'hrv' ? `${p.now} ms` : tr`${p.now}/min`;
  const text = p.now === null ? tr('Za prošlu noć nema podatka.') : p.id === 'san' ? tr`Cilj je ${duration(goal * 60)}.` : p.part === null ? tr`Skuplja se tvoj prosek: ${p.have} od ${BASE} dana.` : tr`Tvoj prosek je ${p.usual}.`;
  return <View style={x.row}><Icon name={p.id === 'san' ? 'san' : 'srce'} color={C.accent} /><View style={{ flex: 1 }}><View style={x.line}><Text style={s.title}>{name}</Text><Text style={x.val}>{val}</Text></View>{p.part !== null && <View style={x.track}><Fill style={x.fill} part={p.part} /></View>}<Text style={s.sub}>{text}</Text></View></View>;
}
export function SpremnostSheet({ open, close, now, api, goal, plus, plans, lighter, connect }: { open: boolean; close: () => void; now: Date; api: HealthApi; /** Sati sna. */ goal: number; plus: boolean; plans: () => void; lighter: () => void; connect: () => void }) {
  const [got, setGot] = useState<{ days: HealthDay[]; heart: Heart } | null>(null), [failed, setFailed] = useState(false), [no, setNo] = useState(false), run = useRef(0), today = dayKey(now);
  const read = async () => { const id = ++run.current; try { const n = new Date(), raw = DEMO ? demoNights(n, DAYS) : await pullHealth(DAYS), heart = DEMO ? demoHeart(n, DAYS) : await pullHeart(DAYS); if (id === run.current) { setGot({ days: readHealth(raw, n, DAYS).days, heart }); setFailed(false); } } catch (e) { console.warn('Spremnost', e instanceof Error ? e.message : e); if (id === run.current) setFailed(true); } };
  useEffect(() => { if (open && api.on) void read(); return () => { run.current++; }; }, [open, api.on, today]);
  const more = async () => { const ok = DEMO || await askHeart().catch(() => false); setNo(!ok); if (ok) await read(); };
  const v = got && readiness(got.days, got.heart, goal, today), heart = got?.heart ?? NO_HEART, asked = heart.hrv !== null || heart.rest !== null, tone = v?.score != null ? sayOf(v.score) : null, used = v?.pieces.filter(p => p.part !== null).length ?? 0, line = plus && got ? past(got.days, got.heart, goal).slice(-14) : [];
  return (
    <Page open={open} close={close} title={tr('Spremnost')}>
      {api.state !== 'ima' ? <Text key="nema" style={f.text}>{api.state === 'nema' ? tr('Ovaj telefon nema Health Connect. Potreban je Android 9 ili noviji.') : tr('Na ovom telefonu prvo treba instalirati ili ažurirati Health Connect iz Play prodavnice.')}</Text>
      : !api.on ? <Card key="povezi"><Text style={s.title}>{tr('Koliko si danas za napor')}</Text><Text style={s.text}>{tr('Računa se iz sna i pulsa koje meri sat, a svaki se poredi sa tvojim prosekom. Zato prvo poveži korake i san.')}</Text><View style={f.row}><Lime label={tr('Poveži')} onPress={connect} /></View></Card>
      : !v ? <Card key="ceka">{failed ? <><Text style={s.text}>{tr('Podaci nisu pročitani.')}</Text><View style={f.row}><Lime label={tr('Pokušaj ponovo')} onPress={() => { void read(); }} /></View></> : <ActivityIndicator color={C.accent} />}</Card>
      : <View key="broj"><Card>{v.score !== null && tone ? <View style={{ alignItems: 'center' }}><View style={{ width: SIZE, height: SIZE }} accessible accessibilityLabel={tr`Spremnost: ${v.score} od 100`}><Svg width={SIZE} height={SIZE}><Circle cx={SIZE / 2} cy={SIZE / 2} r={R} stroke={C.high} strokeWidth={18} fill="none" /><Circle cx={SIZE / 2} cy={SIZE / 2} r={R} stroke={TONE[tone]} strokeWidth={18} fill="none" strokeLinecap="round" strokeDasharray={`${(LEN * v.score) / 100} ${LEN}`} transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`} /></Svg><View style={x.mid} pointerEvents="none"><Text style={x.num}>{v.score}</Text><Text style={s.sub}>{tr('od 100')}</Text></View></View>
            <Text style={x.say}>{tr(SAY[tone])}</Text>{used === 1 && <Text style={[s.text, { textAlign: 'center' }]}>{tr('Za sada se računa iz jednog podatka.')}</Text>}{tone === 'slabo' && <View style={f.row}><Lime label={tr('Rastereti dan')} onPress={lighter} /></View>}</View>
          : <><Text style={s.title}>{tr('Još nema broja za danas')}</Text><Text style={s.text}>{tr('Pojavi se kad sat ili telefon upiše san ili puls za prošlu noć.')}</Text></>}</Card>
        <Card>{v.pieces.filter(p => p.id === 'san' || (p.id === 'hrv' ? heart.hrv : heart.rest) !== null).map(p => <Row key={p.id} p={p} goal={goal} />)}{!asked && <View style={{ marginTop: 6 }}><Text style={s.text}>{tr('Tačnije je uz puls. Pregled ga samo čita, i to na telefonu.')}</Text><View style={f.row}><Lime label={tr('Dodaj puls')} onPress={() => { void more(); }} />{no && <Btn inset label={tr('Otvori Health Connect')} onPress={healthSettings} />}</View>{no && <Text style={f.bad}>{tr('Nije dozvoljeno. Uključi puls za Pregled u Health Connect-u.')}</Text>}</View>}</Card></View>}
      {v && <View key="istorija"><Heading title={tr('Poslednjih 14 dana')} />{plus ? <Card><View style={x.chart}>{line.map((d, i) => <View key={d.k} style={x.col} accessible accessibilityLabel={`${shortDay(d.k)}: ${d.n ?? tr('Nema podatka')}`}><Fill tall={96} part={d.n ? Math.max(0.04, d.n / 100) : 0.02} style={[x.bar, { backgroundColor: d.n ? TONE[sayOf(d.n)] : C.line }]} /><Text style={x.tiny}>{i % 2 ? shortDay(d.k)[0] : ' '}</Text></View>)}</View></Card> : <Card><Text style={s.text}>{tr('Kako ti se spremnost menja iz dana u dan.')}</Text><View style={f.row}><Lime label={tr('Vidi uz Pro')} onPress={plans} /></View></Card>}</View>}
      <Text key="nota" style={f.note}>{tr`Puls se poredi sa tvojih poslednjih ${plural(DAYS, 'dan', 'dana', 'dana')}, a ne sa drugima. To je procena, ne medicinski savet. Ostaje na telefonu i AI na internetu je ne vidi.`}</Text>
    </Page>);
}
const x = sheet(() => ({
  mid: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }, num: { color: C.text, fontFamily: F.head, fontSize: 64, lineHeight: 70 }, say: { color: C.text, fontFamily: F.head, fontSize: 20, lineHeight: 26, marginTop: 12, textAlign: 'center' }, row: { flexDirection: 'row', gap: 14, paddingVertical: 10 }, line: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 }, val: { color: C.text, fontFamily: F.head, fontSize: 18 }, track: { height: 8, borderRadius: 4, backgroundColor: C.high, overflow: 'hidden', marginVertical: 6 }, fill: { height: 8, borderRadius: 4, backgroundColor: C.accent },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 120 }, col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 }, bar: { width: 14, borderTopLeftRadius: 5, borderTopRightRadius: 5 }, tiny: { color: C.soft, fontFamily: F.body, fontSize: 12 },
}));
