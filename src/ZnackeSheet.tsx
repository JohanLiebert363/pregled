// Značke: tri praga za sve što se u aplikaciji broji.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import type { UI } from './glyphs';
import { type All, type Badge, badges, BADGES, keepWon, type Kind, type Won } from './godina';
import { tr } from './i18n';
import { Icon } from './icons';
import { Fill, Party } from './motion';
import { f, Page } from './Page';
import { C, F, sheet } from './theme';
import { Card, Heading, s } from './ui';

const ICON: Record<Kind, keyof typeof UI> = { obaveze: 'obaveze', niz: 'vatra', navike: 'kvaka', rutine: 'koraci2', trcanje: 'ruta', trening: 'teg', voda: 'kap', disanje: 'vetar', fokus: 'meta', kartice: 'spil', knjige: 'polica', dnevnik: 'knjiga', zelje: 'poklon', pisma: 'koverta' };
/** Bronza, srebro i zlato. Iste su u obe teme, da se značka uvek prepozna. */
const METAL = ['', '#D08A54', '#C3CAD6', '#FFC83D'], INK = '#1A1206', NAMES = ['', 'Bronza', 'Srebro', 'Zlato'], big = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
export function ZnackeSheet({ open, close, all, won, set }: { open: boolean; close: () => void; all: All; won: Won; set: (f: (v: Won) => Won) => void }) {
  const list = useMemo(() => badges(all), [all]), [fresh, setFresh] = useState<Kind[]>([]), was = useRef(won); was.current = won;
  // Novo se vidi dok je prozor otvoren, pa se pamti kao osvojeno.
  useEffect(() => { if (!open) return; const next = keepWon(was.current, list); setFresh(next === was.current ? [] : list.filter(b => b.level > (was.current[b.k] ?? 0)).map(b => b.k)); if (next !== was.current) set(v => keepWon(v, list)); }, [open]);
  const level = (b: Badge) => Math.max(b.level, won[b.k] ?? 0), got = list.filter(b => level(b) > 0).sort((a, b) => +fresh.includes(b.k) - +fresh.includes(a.k) || level(b) - level(a)), rest = list.filter(b => !level(b)).sort((a, b) => b.part - a.part), count = list.reduce((a, b) => a + level(b), 0);
  const row = (b: Badge) => { const n = level(b), { name, what } = BADGES[b.k]; return <View key={b.k} style={x.row}><View style={[x.badge, n > 0 && { backgroundColor: METAL[n] }]}><Icon name={ICON[b.k]} size={26} color={n ? INK : C.soft} /></View><View style={{ flex: 1 }}><Text style={s.title}>{tr(name)}</Text><Text style={s.sub}>{[n > 0 && tr(NAMES[n]), `${big(b.n)} ${tr(what)}`].filter(Boolean).join(', ')}</Text>{b.next !== null && n <= b.level && <><View style={x.track}><Fill style={x.fill} part={b.part} /></View><Text style={s.sub}>{tr`Sledeća na ${big(b.next)}`}</Text></>}</View>{fresh.includes(b.k) && <Text style={x.fresh}>{tr('Novo#znacka')}</Text>}</View>; };
  return (
    <Page open={open} close={close} title={tr('Značke')}>
      <Card key="zbir"><Text style={x.big}>{`${count} / ${list.length * 3}`}</Text><Text style={s.sub}>{tr('Bronza, srebro i zlato za sve što ovde radiš.')}</Text><Party at={fresh.length ? 1 : 0} /></Card>
      {got.length > 0 && <View key="osvojene"><Heading title={tr('Osvojene')} /><Card>{got.map(row)}</Card></View>}
      {rest.length > 0 && <View key="cekaju"><Heading title={tr('Na putu')} /><Card>{rest.map(row)}</Card></View>}
      <Text key="nota" style={f.note}>{tr('Osvojena značka ostaje i kad se stari dani obrišu sa telefona.')}</Text>
    </Page>);
}
const x = sheet(() => ({ big: { color: C.text, fontFamily: F.head, fontSize: 34, lineHeight: 42 }, row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 }, badge: { width: 56, height: 56, borderRadius: 28, backgroundColor: C.high, alignItems: 'center', justifyContent: 'center' }, track: { height: 6, borderRadius: 3, backgroundColor: C.high, overflow: 'hidden', marginVertical: 6 }, fill: { height: 6, borderRadius: 3, backgroundColor: C.accent }, fresh: { color: C.accent, fontFamily: F.head, fontSize: 15 } }));
