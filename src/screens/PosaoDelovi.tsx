// Delovi kartice Posao: početna, raspored, prilike, novac i automatika.
import { type ReactNode, useState } from 'react';
import { Text, View } from 'react-native';
import { reason } from '../account';
import { addDays, dayKey, hhmm } from '../brief';
import { dayMonth, MONTHS } from '../dates';
import { plural, tr } from '../i18n';
import { Fill } from '../motion';
import { type Client, CURRENCIES, type Currency, type Firm, money, moneyAll, stageName } from '../posao';
import { mark, moveJob, setAuto } from '../posaoData';
import { brojke, type Period, PERIODS } from '../posaoBrojke';
import { AUTO, type AutoKey, AUTOS, autoOf, cash, type Chance, chanceKey, type ChanceKind, chanceName, chanceSum, chanceWhy, dayJobs, type Doc, docState, due, type Due, farJobs, invoiceFor, isLate, type Job, jobStateName, lateJobs, looseJobs, NEXT, numbers, offerText, profit, type Shop, timeline, week, workers } from '../poslovi';
import { Block, Ghost, Input, Seg, Tile, w } from '../PosaoIzgled';
import { type DocDraft, leadToJob, markSent, weekday, type Win } from '../PosaoRad';
import { Pressable } from '../press';
import { C, F, sheet } from '../theme';
import { toast } from '../toast';
import { Card, Lime, Toggle } from '../ui';

export type Part = { shop: Shop; now: Date; open: (w: Win) => void; go: (v: 'prilike' | 'raspored' | 'novac' | 'automatika', part?: AutoTab) => void };
export type AutoTab = 'spisak' | 'slanje' | 'dnevnik';
const nameOf = (s: Shop, id: string) => s.clients.find(c => c.id === id)?.ime ?? '';
const curOf = (s: Shop, id: string): Currency => s.firms.find(f => f.id === id)?.valuta ?? 'RSD';
const failed = (e: unknown) => toast(reason(e));
const lasted = (from: string, now: Date) => { const m = Math.max(0, Math.floor((now.getTime() - Date.parse(from)) / 60e3)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };
/** Pomeri posao dalje, a kad se napravi račun, odmah ga pokaži. */
const step = (j: Job, open: Part['open']) => { const n = NEXT[j.status]; if (n) moveJob(j, n).then(d => { if (d) open({ t: 'dok', v: d }); }).catch(failed); };
const STEP = () => ({ zakazan: tr('Krećem'), put: tr('Počinjem'), radi: tr('Završi') }) as Partial<Record<Job['status'], string>>;

/** Dan ekipe na jednoj traci, sa linijom koja pokazuje sada. */
function Timeline({ jobs, day, now, open }: { jobs: Job[]; day: string; now: Date; open: Part['open'] }) {
  const t = timeline(jobs, day), span = t.to - t.from, h = now.getHours() + now.getMinutes() / 60, live = day === dayKey(now) && h >= t.from && h <= t.to;
  if (!t.rows.length) return null;
  const gap = Math.ceil(span / 4), ticks = Array.from({ length: Math.ceil(span / gap) }, (_, i) => t.from + gap * i);
  return <View style={x.line}>
    <View style={x.lane}><View style={x.who} /><View style={{ flex: 1, height: 18 }}>{ticks.map((k, i) => <Text key={k} style={[x.tick, { left: `${(k - t.from) / span * 100}%`, transform: [{ translateX: i ? -17 : 0 }] }]}>{`${k}:00`}</Text>)}</View></View>
    {t.rows.map(r => <View key={r.name} style={x.lane}><Text style={[w.sub, x.who]} numberOfLines={1}>{r.name || tr('Bez imena')}</Text><View style={x.track}>
      {r.bars.map(b => <Pressable key={b.job.id} onPress={() => open({ t: 'posao', v: b.job })} accessibilityRole="button" accessibilityLabel={`${b.job.vreme}, ${b.job.naziv}, ${jobStateName(b.job.status)}`} style={[x.barJob, { left: `${b.at * 100}%`, width: `${Math.max(4, b.len * 100)}%` }, b.job.status === 'gotov' && { opacity: 0.5 }, (b.job.status === 'radi' || b.job.status === 'put') && { backgroundColor: C.lime }]}>
        <Text style={[x.barText, (b.job.status === 'radi' || b.job.status === 'put') && { color: C.ink }]} numberOfLines={1}>{b.job.naziv}</Text></Pressable>)}</View></View>)}
    {live && <View pointerEvents="none" style={x.over}><View style={x.who} /><View style={{ flex: 1 }}><View style={[x.nowLine, { left: `${(h - t.from) / span * 100}%` }]} /></View></View>}</View>;
}
function JobRow({ j, s, now, open, date }: { j: Job; s: Shop; now: Date; open: Part['open']; date?: boolean }) {
  const next = STEP()[j.status], late = !!j.dan && j.dan < dayKey(now) && !!NEXT[j.status];
  return <View style={w.row}><Text style={[w.strong, { width: 50 }]}>{j.vreme ?? '–'}</Text>
    <Pressable style={{ flex: 1, minHeight: 44, justifyContent: 'center' }} accessibilityRole="button" onPress={() => open({ t: 'posao', v: j })}><Text style={w.text} numberOfLines={2}>{j.naziv}</Text><Text style={w.sub} numberOfLines={2}>{[date && j.dan && dayMonth(j.dan), nameOf(s, j.klijent_id), j.radnik].filter(Boolean).join(', ')}</Text><Text style={late ? w.bad : j.status === 'put' || j.status === 'radi' ? w.hot : w.sub}>{late ? tr('Termin je prošao') : jobStateName(j.status)}{j.status === 'radi' && j.poceto ? `, ${lasted(j.poceto, now)}` : ''}</Text></Pressable>
    {next && <Ghost filled label={next} onPress={() => step(j, open)} />}</View>;
}
/** Poruke kojima je vreme. */
function Ready({ list, open, limit }: { list: Due[]; open: Part['open']; limit?: number }) {
  return <>{list.slice(0, limit ?? 50).map((d, i) => <View key={`${d.key} ${d.meta}`} style={[x.block, !i && { borderTopWidth: 0, paddingTop: 0, marginTop: 0 }]}><Text style={w.strong}>{d.client.ime}</Text><Text style={w.sub}>{AUTO[d.key].name()}, {d.about}</Text><View style={x.quote}><Text style={w.text} numberOfLines={3}>{d.text}</Text></View>
    <View style={w.acts}><Lime label={tr('Pošalji')} onPress={() => open({ t: 'poruka', v: { client: d.client, text: d.text, title: d.about, sent: markSent(d.firm.id, d.key, d.meta) } })} /><Ghost label={tr('Ne treba')} onPress={() => { mark(d.firm.id, d.key, d.meta, 'preskoceno').catch(failed); }} /></View></View>)}</>;
}

export function Home({ shop, now, open, go, chances, waiting }: Part & { chances: Chance[]; /** Upiti i pošta koji čekaju odgovor. */ waiting: ReactNode }) {
  const today = dayKey(now), n = numbers(shop, today, now.getTime()), list = dayJobs(shop.jobs, today), live = shop.jobs.find(j => j.status === 'radi' && j.poceto), time = hhmm(now.getTime()), next = list.find(j => j.status === 'zakazan' && j.vreme && j.vreme >= time) ?? dayJobs(shop.jobs, dayKey(addDays(now, 1))).find(j => j.status === 'zakazan');
  const ready = due(shop, now), late = shop.docs.filter(d => isLate(d, today)), cur = shop.firms[0]?.valuta ?? 'RSD', week_ = week(shop, now, cur), all = week_.reduce((a, b) => a + b, 0), top = Math.max(...week_, 1), sum = moneyAll(chanceSum(chances, shop.firms));
  return <>
    <Text style={[w.sub, { marginTop: 14 }]}>{[n.today ? tr`Danas poslova: ${n.today}` : tr('Danas nema zakazanih poslova'), ready.length ? tr`poruka za slanje: ${ready.length}` : '', late.length ? tr`računa kasni: ${late.length}` : ''].filter(Boolean).join(', ')}</Text>
    <View style={w.tiles}>
      {live && <Tile label={tr('Sada na terenu')} value={lasted(live.poceto!, now)} note={[live.radnik, live.naziv].filter(Boolean).join(', ')} onPress={() => open({ t: 'posao', v: live })} />}
      <Tile label={tr('Danas')} value={tr`${n.done} od ${n.today}`} note={tr('završeno')} onPress={() => go('raspored')}><View style={w.bar}><Fill part={n.today ? n.done / n.today : 0} style={w.barOn} /></View></Tile>
      <Tile label={tr('Duguju ti')} value={moneyAll(n.owed) || `0 ${cur}`} note={moneyAll(n.late) ? tr`Kasni: ${moneyAll(n.late)}` : tr('Ništa ne kasni')} onPress={() => go('novac')} />
      {next && <Tile label={next.dan === today ? tr('Sledeće') : tr('Sutra')} value={next.vreme ?? tr('Ceo dan')} note={[nameOf(shop, next.klijent_id), next.adresa].filter(Boolean).join(', ')} onPress={() => open({ t: 'posao', v: next })} />}
      <Tile label={tr('Poslednjih 7 dana')} value={cash(all, cur)} note={tr('od gotovih poslova')}><View style={x.spark} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{week_.map((v, i) => <View key={i} style={[x.pin, { height: 3 + 25 * (v / top) }, i === 6 && { backgroundColor: C.accent }]} />)}</View></Tile>
      {chances.length > 0 && <Tile label={tr('Prilike')} value={sum || `${chances.length}`} note={sum ? tr`ako svi pristanu (${chances.length})` : tr('čekaju tvoj potez')} onPress={() => go('prilike')} />}</View>
    <Block title={tr('Ekipa danas')} link={tr('Raspored')} onLink={() => go('raspored')}>{list.length ? <><Timeline jobs={shop.jobs} day={today} now={now} open={open} />{list.filter(j => NEXT[j.status]).slice(0, 4).map(j => <JobRow key={j.id} j={j} s={shop} now={now} open={open} />)}</> : <Text style={w.sub}>{shop.jobs.length ? tr('Danas nema zakazanih poslova') : tr('Zakaži prvi posao, pa se ovde vidi ko je gde.')}</Text>}</Block>
    {ready.length > 0 && <Block title={tr('Poruke za slanje')} link={ready.length > 3 ? tr('Sve') : undefined} onLink={() => go('automatika', 'slanje')}><Ready list={ready} open={open} limit={3} /></Block>}
    {waiting}
  </>;
}

export function Schedule({ shop, now, open }: Part) {
  const today = dayKey(now), [day, setDay] = useState(today), [who, setWho] = useState(''), crew = workers(shop.jobs), jobs = who ? shop.jobs.filter(j => j.radnik?.trim().toLowerCase() === who.toLowerCase()) : shop.jobs;
  const list = dayJobs(jobs, day), far = farJobs(jobs, dayKey(addDays(now, 13))), late = lateJobs(jobs, today), loose = looseJobs(jobs), row = (j: Job, date?: boolean) => <JobRow key={j.id} j={j} s={shop} now={now} open={open} date={date} />;
  return <>
    <Seg label={tr('Dan')} on={day} pick={setDay} items={Array.from({ length: 14 }, (_, i) => dayKey(addDays(now, i))).map((k, i) => ({ k, label: i === 0 ? tr('Danas') : i === 1 ? tr('Sutra') : `${weekday(k)} ${+k.slice(8)}.`, n: dayJobs(jobs, k).filter(j => j.status !== 'gotov').length }))} />
    {crew.length > 1 && <Seg label={tr('Ko ide')} on={who} pick={setWho} items={[{ k: '', label: tr('Svi') }, ...crew.map(k => ({ k, label: k }))]} />}
    <Block again={day} title={day === today ? tr('Danas') : `${weekday(day)}, ${dayMonth(day)}`}><Timeline jobs={jobs} day={day} now={now} open={open} />{list.map(j => row(j))}{!list.length && <Text style={w.sub}>{tr('Ovaj dan je slobodan.')}</Text>}</Block>
    {late.length > 0 && <Block title={tr('Ostalo od ranije')} sub={tr('Završi ih ili im daj nov termin.')}>{late.map(j => row(j, true))}</Block>}
    {far.length > 0 && <Block title={tr('Kasnije')}>{far.slice(0, 50).map(j => row(j, true))}</Block>}
    {loose.length > 0 && <Block title={tr('Bez termina')}>{loose.map(j => row(j))}</Block>}</>;
}

function ChanceCard({ c, client, firm, open, shop, now }: Pick<Part, 'shop' | 'now'> & { c: Chance; client: Client; firm: Firm; open: Part['open'] }) {
  const [text, setText] = useState(() => offerText(c, client, firm));
  const item = c.doc?.stavke ?? [{ opis: c.what, kolicina: 1, cena: c.value }];
  const quote: DocDraft = { firma_id: c.firma_id, klijent_id: c.klijent_id, upit_id: c.lead?.id ?? null, vrsta: 'ponuda', stavke: c.kind === 'dodatno' ? [] : item, popust: c.kind === 'izgubljen' ? 10 : Number(c.doc?.popust ?? 0), pdv: Number(c.doc?.pdv ?? 0) };
  const main = c.kind === 'nenaplacen' ? { label: tr('Napravi račun'), v: { t: 'dok', v: { ...(c.job && invoiceFor(shop, c.job, now)) ?? { firma_id: c.firma_id, klijent_id: c.klijent_id, upit_id: c.job?.upit_id ?? null, posao_id: c.id, vrsta: 'racun', stavke: item } } } as Win }
    : c.kind === 'nezakazan' ? { label: tr('Zakaži'), v: { t: 'posao', v: leadToJob(c.lead!, c.doc) } as Win } : c.kind === 'ponuda' ? { label: tr('Otvori ponudu'), v: { t: 'dok', v: c.doc! } as Win } : { label: tr('Napravi ponudu'), v: { t: 'dok', v: quote } as Win };
  return <Card><View style={{ flexDirection: 'row', gap: 12 }}><View style={{ flex: 1 }}><Text style={w.sub}>{chanceName(c.kind)}</Text><Text style={w.strong}>{client.ime}</Text></View>{!!c.value && <Text style={w.strong}>{cash(c.value, firm.valuta)}</Text>}</View>
    <Text style={[w.sub, { marginTop: 6 }]}>{c.what}. {chanceWhy(c)}{c.days > 0 ? ` ${tr`Dana: ${c.days}.`}` : ''}</Text>
    <Input tall label={tr('Poruka')} value={text} onChangeText={setText} />
    <View style={w.acts}><Ghost filled label={main.label} onPress={() => open(main.v)} /><Lime label={tr('Pošalji')} onPress={() => open({ t: 'poruka', v: { client, text, title: c.what, sent: markSent(c.firma_id, chanceKey(c.kind), c.id) } })} /><Ghost label={tr('Ne sada')} onPress={() => { mark(c.firma_id, chanceKey(c.kind), c.id, 'preskoceno').catch(failed); }} /></View></Card>;
}
export function Chances({ shop, now, open, chances }: Part & { chances: Chance[] }) {
  const [kind, setKind] = useState<ChanceKind | 'sve'>('sve'), kinds = [...new Set(chances.map(c => c.kind))], on = kind !== 'sve' && !kinds.includes(kind) ? 'sve' : kind, list = chances.filter(c => on === 'sve' || c.kind === on), sum = moneyAll(chanceSum(chances, shop.firms));
  return <>
    <Text style={[w.sub, { marginTop: 14 }]}>{tr('Nađene u tvojim upitima, poslovima i ponudama.')}</Text>
    {chances.length > 0 ? <>{!!sum && <View style={w.tiles}><Tile label={tr('Ako svi pristanu')} value={sum} /></View>}
      {kinds.length > 1 && <Seg label={tr('Vrsta prilike')} on={on} pick={setKind} items={[{ k: 'sve' as const, label: tr('Sve') }, ...kinds.map(k => ({ k, label: chanceName(k), n: chances.filter(c => c.kind === k).length }))]} />}</> : <Card><Text style={w.text}>{tr('Ništa ti ne promiče. Kad neki upit, ponuda ili račun zapne, pojaviće se ovde.')}</Text></Card>}
    {list.slice(0, 40).map(c => { const client = shop.clients.find(q => q.id === c.klijent_id), firm = shop.firms.find(q => q.id === c.firma_id); return client && firm ? <ChanceCard key={`${c.kind} ${c.id}`} c={c} client={client} firm={firm} open={open} shop={shop} now={now} /> : null; })}</>;
}

/** Uspeh, cevovod, naplata po mesecima i ljudi, za izabrani period. */
export function Numbers({ shop, now }: Part) {
  const [period, setPeriod] = useState<Period>(90), curs = CURRENCIES.filter(c => shop.firms.some(f => f.valuta === c)), [pick, setPick] = useState<Currency | null>(null), cur = pick && curs.includes(pick) ? pick : curs[0] ?? 'RSD';
  const n = brojke(shop, id => curOf(shop, id), cur, now, period), top = Math.max(1, ...n.months.map(m => m.sum)), most = Math.max(1, ...n.stages.map(q => q.sum)), change = (v: number | null) => (v === null ? '' : tr`${(v > 0 ? '+' : '') + v}% prema periodu pre`);
  return <>
    <Seg label={tr('Period')} on={`${period}`} pick={k => setPeriod(+k as Period)} items={PERIODS.map(p => ({ k: `${p}`, label: p === 365 ? tr('Godina') : plural(p, 'dan', 'dana', 'dana') }))} />
    {curs.length > 1 && <Seg quiet label={tr('Valuta')} on={cur} pick={setPick} items={curs.map(k => ({ k, label: k }))} />}
    <View style={w.tiles}><Tile label={tr('Naplaćeno')} value={money(n.paid, cur)} note={change(n.paidShift)} /><Tile label={tr('Uspešnost')} value={n.rate === null ? '–' : `${n.rate}%`} note={n.rate === null ? tr('Još nema zatvorenih upita.') : tr`${n.won} dobijeno, ${n.lost} izgubljeno`} /><Tile label={tr('Novi upiti')} value={`${n.fresh}`} note={change(n.freshShift)} /><Tile label={tr('Od upita do posla')} value={n.days === null ? '–' : plural(n.days, 'dan', 'dana', 'dana')} /></View>
    <Block title={tr('Naplata po mesecima')}><View style={x.months} accessible accessibilityLabel={n.months.map(m => `${tr(MONTHS[+m.key.slice(5) - 1])}: ${money(m.sum, cur)}`).join(', ')}>{n.months.map((m, i) => <View key={m.key} style={x.month}><Text style={x.monthN} numberOfLines={1} adjustsFontSizeToFit>{m.sum ? money(m.sum, cur).replace(/ \w+$/, '') : ''}</Text><Fill tall={96} part={Math.max(0.02, m.sum / top)} style={[x.monthBar, i === n.months.length - 1 && { backgroundColor: C.accent }]} /><Text style={w.sub}>{tr(MONTHS[+m.key.slice(5) - 1]).slice(0, 3)}</Text></View>)}</View></Block>
    <Block title={tr('Gde stoje upiti')}>{n.stages.map(q => <View key={q.faza} style={{ paddingVertical: 7 }}><View style={{ flexDirection: 'row', gap: 10 }}><Text style={[w.text, { flex: 1 }]}>{`${stageName(q.faza)}, ${q.n}`}</Text><Text style={w.strong}>{money(q.sum, cur)}</Text></View><View style={w.bar}><Fill style={w.barOn} part={q.sum / most} /></View></View>)}</Block>
    {n.people.length > 0 && <Block title={tr('Ko je koliko uradio')}>{n.people.map(p => <View key={p.name} style={w.row}><Text style={[w.text, { flex: 1 }]}>{p.name}</Text><View style={{ alignItems: 'flex-end' }}><Text style={w.strong}>{money(p.sum, cur)}</Text><Text style={w.sub}>{plural(p.n, 'posao', 'posla', 'poslova')}</Text></View></View>)}</Block>}</>;
}
export function Money({ shop, now, open, firm }: Part & { firm: Firm }) {
  const [kind, setKind] = useState<Doc['vrsta']>('racun'), today = dayKey(now), n = numbers(shop, today, now.getTime()), list = shop.docs.filter(d => d.vrsta === kind);
  const done = shop.jobs.filter(j => j.status === 'gotov' && j.gotovo && now.getTime() - Date.parse(j.gotovo) < 30 * 864e5), earn: Partial<Record<Currency, number>> = {};
  for (const j of done) { const p = profit(j), c = curOf(shop, j.firma_id); if (p) earn[c] = (earn[c] ?? 0) + p; }
  return <>
    <View style={w.tiles}><Tile label={tr('Duguju ti')} value={moneyAll(n.owed) || '0'} /><Tile label={tr('Kasni')} value={moneyAll(n.late) || '0'} /><Tile label={tr('Naplaćeno za 30 dana')} value={moneyAll(n.paid) || '0'} /><Tile label={tr('Zarada za 30 dana')} value={moneyAll(earn) || '0'} note={tr('gotovi poslovi bez troška')} /></View>
    <Seg label={tr('Vrsta')} on={kind} pick={setKind} items={[{ k: 'racun', label: tr('Računi#posao') }, { k: 'ponuda', label: tr('Ponude') }]} />
    <Block again={kind} title={kind === 'racun' ? tr('Računi#posao') : tr('Ponude')} link={kind === 'racun' ? tr('Nov račun') : tr('Nova ponuda')} onLink={() => open({ t: 'dok', v: { firma_id: firm.id, vrsta: kind } })}>
      {list.slice(0, 100).map(d => <Pressable key={d.id} style={w.row} accessibilityRole="button" onPress={() => open({ t: 'dok', v: d })}><View style={{ flex: 1 }}><Text style={w.text}>{nameOf(shop, d.klijent_id)}</Text><Text style={w.sub}>{d.broj}{d.rok ? `, ${dayMonth(d.rok)}` : ''}</Text></View><View style={{ alignItems: 'flex-end' }}><Text style={w.strong}>{cash(Number(d.iznos), curOf(shop, d.firma_id))}</Text><Text style={isLate(d, today) ? w.bad : w.sub}>{docState(d, today)}</Text></View></Pressable>)}
      {!list.length && <Text style={w.sub}>{tr('Ovde još nema ničega.')}</Text>}</Block></>;
}

export function Automations({ shop, now, open, firm, first }: Part & { firm: Firm; first: AutoTab }) {
  const [tab, setTab] = useState(first), [q, setQ] = useState(''), ready = due(shop, now), month = now.getTime() - 30 * 864e5, runs = shop.sent.filter(r => r.ishod === 'poslato'), on = AUTOS.filter(k => autoOf(firm, k).on).length;
  const about = (key: string, meta: string) => { const j = shop.jobs.find(r => r.id === meta), l = shop.leads.find(r => r.id === meta), d = shop.docs.find(r => r.id === meta), r = j ?? l ?? d; return r ? `${nameOf(shop, r.klijent_id)}, ${j?.naziv ?? l?.posao ?? d?.broj}` : tr('Obrisano'); };
  const label = (key: string) => (Object.hasOwn(AUTO, key) ? AUTO[key as AutoKey].name() : `${tr('Prilike')}: ${chanceName(key.replace('prilika-', '') as ChanceKind) ?? ''}`), want = q.trim().toLowerCase();
  return <>
    <Text style={[w.sub, { marginTop: 14 }]}>{[tr`Uključeno: ${on} od ${AUTOS.length}`, tr`poslato za 30 dana: ${runs.filter(r => Date.parse(r.napravljeno) > month).length}`, shop.firms.length > 1 ? firm.naziv : ''].filter(Boolean).join(', ')}</Text>
    <Seg label={tr('Automatika')} on={tab} pick={setTab} items={[{ k: 'spisak', label: tr('Spisak') }, { k: 'slanje', label: tr('Za slanje'), n: ready.length }, { k: 'dnevnik', label: tr('Dnevnik#posao') }]} />
    {tab === 'dnevnik' ? <Block title={tr('Poslato')}>{runs.slice(0, 60).map(r => <View key={r.id} style={w.row}><View style={{ flex: 1 }}><Text style={w.text}>{about(r.kljuc, r.meta)}</Text><Text style={w.sub}>{label(r.kljuc)}</Text></View><Text style={w.sub}>{dayMonth(dayKey(new Date(r.napravljeno)))}</Text></View>)}{!runs.length && <Text style={w.sub}>{tr('Još ništa nije poslato.')}</Text>}</Block>
    : tab === 'slanje' ? <Block title={tr('Poruke za slanje')}>{ready.length ? <Ready list={ready} open={open} /> : <Text style={w.sub}>{tr('Sve je poslato.')}</Text>}</Block> : <>
      <View style={{ marginTop: 10 }}><Input label={tr('Traži automatiku')} placeholder={tr('Traži automatiku')} value={q} onChangeText={setQ} /></View>
      {([['pre', tr('Pre posla')], ['tokom', tr('Na dan posla')], ['posle', tr('Posle posla')]] as const).map(([k, title]) => { const own = AUTOS.filter(a => AUTO[a].when === k && `${AUTO[a].name()} ${AUTO[a].about()}`.toLowerCase().includes(want)); return own.length > 0 && <Block key={k} title={title}>{own.map(a => { const v = autoOf(firm, a), last = runs.find(r => r.kljuc === a), count = runs.filter(r => r.kljuc === a && Date.parse(r.napravljeno) > month).length; return (
        <View key={a} style={w.row}><Pressable style={{ flex: 1 }} accessibilityRole="button" onPress={() => open({ t: 'auto', firm: firm.id, key: a })}><Text style={w.strong}>{AUTO[a].name()}</Text><Text style={w.sub}>{AUTO[a].about()}</Text>{(v.days !== undefined || last) && <Text style={w.sub}>{[v.days !== undefined && tr`Dana: ${v.days}.`, last && tr`Poslednja: ${dayMonth(dayKey(new Date(last.napravljeno)))}, za 30 dana ${count}.`].filter(Boolean).join(' ')}</Text>}</Pressable>
          <Toggle label={AUTO[a].name()} value={v.on} onChange={o => { setAuto(firm, a, { on: o }).catch(failed); }} /></View>); })}</Block>; })}</>}</>;
}

const x = sheet(() => ({
  months: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 146 }, month: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' }, monthBar: { width: 26, borderTopLeftRadius: 5, borderTopRightRadius: 5, backgroundColor: C.line }, monthN: { color: C.text, fontFamily: F.strong, fontSize: 11, marginBottom: 4 },
  line: { marginTop: 12, marginBottom: 6 }, lane: { flexDirection: 'row', alignItems: 'center', minHeight: 24, marginBottom: 6 }, who: { width: 66, paddingRight: 8 }, tick: { position: 'absolute', width: 34, textAlign: 'center', color: C.soft, fontFamily: F.body, fontSize: 12 },
  track: { flex: 1, height: 34, borderRadius: 9, backgroundColor: C.ground, overflow: 'hidden' }, barJob: { position: 'absolute', top: 3, bottom: 3, borderRadius: 7, paddingHorizontal: 7, justifyContent: 'center', backgroundColor: C.high }, barText: { color: C.text, fontFamily: F.strong, fontSize: 12 },
  over: { position: 'absolute', left: 0, right: 0, top: 18, bottom: 0, flexDirection: 'row' }, nowLine: { position: 'absolute', top: 0, bottom: 4, width: 2, borderRadius: 1, backgroundColor: C.accent },
  block: { borderTopWidth: 1, borderColor: C.line, paddingTop: 12, paddingBottom: 8, marginTop: 8 }, quote: { backgroundColor: C.ground, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, marginTop: 8 },
  spark: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: 28, marginTop: 8 }, pin: { flex: 1, borderRadius: 2, backgroundColor: C.high },
}));
