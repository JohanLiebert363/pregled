// Tri plana jedan ispod drugog. Šta ko sme proverava server, a brojevi stižu iz njegove tabele.
import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Text, View } from 'react-native';
import { explain, fetchLimits, planTesting, refresh, switchPlan, useAccount } from './account';
import { type Price, running, type Sub, subText } from './cene';
import { dayKey } from './brief';
import { dayMonth } from './dates';
import { Icon } from './icons';
import { buyPlan, canBuy, loadPrices, manage, restore } from './kupovina';
import { Btn, f, Page } from './Page';
import { LIMITS, type Plan, PLAN_NAME, PLANS } from './planovi';
import { TRIES } from './slozi';
import { inviteText, PoziviCard } from './PoziviCard';
import { hasDiscount, type Invites } from './pozivi';
import { loadInvites } from './pozivnica';
import { C, F, sheet } from './theme';
import { toast } from './toast';
import { Lime } from './ui';
import { TERMS_READY } from './uslovi';
import { tr } from './i18n';

export function PlansSheet({ open, close, account, terms }: { open: boolean; close: () => void; account: () => void; terms: () => void }) {
  const me = useAccount(), inside = me.stage === 'prijavljen', [limits, setLimits] = useState(LIMITS);
  const [testing, setTesting] = useState(false), [busy, setBusy] = useState<Plan | null>(null), [error, setError] = useState('');
  const [prices, setPrices] = useState<Price[]>([]), sub = inside ? me.sub : null, [good, setGood] = useState(''), [invites, setInvites] = useState<Invites | null>(null);
  const run = (p: Plan, job: () => Promise<string | void>) => { if (busy) return; setBusy(p); setError(''); setGood(''); job().then(t => { setGood(t ?? ''); toast(t ?? ''); }, e => { setError(explain(e)); toast(explain(e)); }).finally(() => { setBusy(null); if (inside) refresh().catch(() => {}); }); };
  const paid = inside && running(sub), given = inside && me.plan !== 'free' && !paid && !testing; // plan koji je dodelio vlasnik se ne kupuje
  const until = (s: Sub) => { const d = new Date(s.istice), day = dayMonth(dayKey(d)); return d.getFullYear() === new Date().getFullYear() ? day : `${day} ${d.getFullYear()}`; };
  const line = (s: Sub, inset = false) => { const t = subText(s, until(s)); return t && <><Text style={t.bad ? f.bad : f.note}>{t.text}</Text><View style={f.row}><Btn inset={inset} label={tr('Upravljaj pretplatom')} onPress={() => manage(s.plan)} /></View></>; };
  // Cena se pita svaki put, a stanje pretplate i kad se korisnik vrati iz Google Play-a.
  useEffect(() => { if (open) { setGood(''); loadPrices().then(setPrices).catch(e => console.warn('Cene', e instanceof Error ? e.message : e)); } }, [open]);
  useEffect(() => { if (open && inside) refresh().catch(() => {}); }, [open, inside, me.uid]); // zapamćeno se vidi odmah, a ovo ga osveži
  useEffect(() => { if (open) { setError(''); planTesting().then(setTesting).catch(() => {}); } }, [open]);
  useEffect(() => { if (open) fetchLimits().then(setLimits).catch(() => {}); }, [open]);
  const off = Math.max(0, ...prices.map(p => p.invite?.off ?? 0)), won = inside && hasDiscount(invites) && !paid;
  useEffect(() => { if (open && inside && off) loadInvites().then(setInvites).catch(() => {}); else setInvites(null); }, [open, inside, off, me.uid, sub]);
  const about: Record<Plan, { text: string; items: string[] }> = {
    free: { text: tr('Pregled dana i lični AI.'), items: [tr('Vreme, obaveze, datumi, vesti i widgeti'), tr`${limits.free.poruke} poruka asistentu dnevno`, tr`${limits.free.predlozi} AI predloga dnevno`, tr`Lista ili račun sa fotografije, ${limits.free.slike} dnevno`, tr`Složi mi dan, ${TRIES} puta za probu`, tr('Troškovi, fokus od 25 minuta i dnevnik'), tr('Niz i poeni, uz jedno oživljavanje niza mesečno'), tr('Završi dan i jedan šablon obaveza'), tr('Moj dan, raspored po satima, energija, trening, kofein i vitamini'), tr('Dva cilja, tri brojača i igre za glavu'), tr('Beleške o tebi, samo za tvoj nalog')] },
    pro: { text: tr('Pregled planira umesto tebe.'), items: [tr('Sve iz plana Free'), tr('Složi mi dan: obaveze same stanu u slobodno vreme, bez ograničenja'), tr('Cilj u plan: AI ga podeli na korake sa datumom'), tr('Podsetnik koji ne odustaje dok ne završiš'), tr('Završi dan: za svaku obavezu biraš dan, i do 30 šablona'), tr('Raspored za celu nedelju, mapa mišića i mapa beleški'), tr('Više ciljeva, brojača i špilova kartica'), tr('Spremnost kroz poslednjih 14 dana'), tr('Statistika navika: najduži niz i 26 nedelja u kvadratićima'), tr('Troškovi: limit za mesec i po grupama, izveštaj u PDF-u i plaćanja karticom koja se sama upišu'), tr('Fokus do 90 minuta, sa pauzama i satima po nedelji'), tr('Dnevnik: mesec i godina u bojama i šta ti prija'), tr('Tri oživljavanja niza mesečno'), tr('Nedeljni izveštaj, sa savetom za narednu nedelju'), tr('Mejl: AI sam pročita nove mejlove i javi ti šta je važno'), tr`${limits.pro.poruke} poruka asistentu i ${limits.pro.predlozi} AI predloga dnevno`, tr('Jači AI model i duži odgovori'), tr`Lista ili račun sa fotografije, ${limits.pro.slike} dnevno`, tr`AI alati: ciljevi, plan nedelje, pisanje, sažimanje i prevod, ${limits.pro.alati} dnevno`, tr('Etcode, AI za kod i projekte')] },
    business: { text: tr('Za one koji vode firmu.'), items: [tr('Sve iz plana Pro'), tr`${limits.business.poruke} poruka asistentu i ${limits.business.predlozi} AI predloga dnevno`, tr('Firme, klijenti i upiti, sa podsetnicima kome da se javiš'), tr('Raspored poslova, ponude i fakture u PDF-u, i Upravnik koji predlaže sledeći korak'), tr('Poslovna pošta: mejlovi klijenata postaju upiti, a AI predloži odgovor'), tr`AI alati ${limits.business.alati} puta dnevno`, tr`Lista ili račun sa fotografije, ${limits.business.slike} dnevno`] },
  };
  return (
    <Page open={open} close={close} title={tr('Planovi')}>
      {testing && <Text style={f.text}>{inside ? tr('Probni period: izaberi bilo koji plan, besplatno. Promena važi odmah.') : tr('Probni period: kad se prijaviš, možeš da izabereš bilo koji plan, besplatno.')}</Text>}
      {!!error && <Text style={f.bad} accessibilityLiveRegion="polite">{error}</Text>}{!!good && <Text style={f.note} accessibilityLiveRegion="polite">{good}</Text>}
      {inside && sub && !paid && line(sub)}
      {off > 0 && !given && <PoziviCard off={off} invites={invites} inside={inside} paid={paid} account={account} />}
      {PLANS.map(p => { const mine = inside && me.plan === p; return (
        <View key={p} style={[x.plan, mine && { borderColor: C.accent }]} accessible={false}>
          <View style={x.top}><Text style={x.name} accessibilityRole="header">{PLAN_NAME[p]}</Text>{mine && <View style={x.tag}><Text style={x.tagText}>{tr('Tvoj plan')}</Text></View>}</View>
          <Text style={x.text}>{about[p].text}</Text>
          {about[p].items.map(i => <View key={i} style={x.item}><Icon name="kvaka" size={20} color={C.accent} /><Text style={x.itemText}>{i}</Text></View>)}
          {paid && sub?.plan === p ? line(sub, true) : <>
            {paid && p !== 'free' && prices.some(v => v.plan === p) && <Text style={f.note}>{tr('Novi plan važi odmah, a Google preračuna ono što si već platio.')}</Text>}
            {busy === p ? <ActivityIndicator color={C.accent} style={{ marginTop: 18, alignSelf: 'flex-start' }} /> : <>
              {!given && prices.some(v => v.plan === p) && <View style={f.row}>{prices.filter(v => v.plan === p).map(v => { const cheap = won ? v.invite : undefined, gift = paid || cheap ? undefined : v.trial, price = v.year ? tr`${v.text} godišnje` : tr`${v.text} mesečno`, label = cheap ? tr`Uzmi uz ${cheap.off}% popusta` : gift ? tr`${gift.days} dana besplatno, pa ${price}` : price, go = () => (inside ? run(p, () => buyPlan(v, cheap ? 'poziv' : gift ? 'proba' : undefined)) : account()); return cheap ? <View key={v.offer} style={{ width: '100%', alignItems: 'flex-start', gap: 10 }}><Text style={f.text}>{inviteText(v)}</Text><Lime label={label} onPress={go} /></View> : v.year ? <Btn inset key={v.offer} label={label} onPress={go} /> : <Lime key={v.offer} label={label} onPress={go} />; })}</View>}
              {!given && !paid && prices.some(v => v.plan === p && v.trial && !(won && v.invite)) && <Text style={f.note}>{tr('Besplatni dani važe jednom. Ako otkažeš pre kraja, ništa se ne naplaćuje.')}</Text>}
              {testing && inside && !mine && !paid && <View style={f.row}>{prices.length ? <Btn inset label={p === 'free' ? tr`Pređi na ${PLAN_NAME[p]}` : tr('Probaj besplatno')} onPress={() => run(p, () => switchPlan(p))} /> : <Lime label={tr`Pređi na ${PLAN_NAME[p]}`} onPress={() => run(p, () => switchPlan(p))} />}</View>}</>}</>}
        </View>); })}
      {prices.length > 0 ? <Text style={f.note}>{tr('Pretplata se sama obnavlja dok je ne otkažeš. Otkazuješ je kad hoćeš u Google Play-u, a plan važi do kraja plaćenog perioda. Plaćanje i kartica su kod Google-a, Pregled ih ne vidi.')}</Text>
        : !testing && !paid && <Text style={f.note}>{Platform.OS === 'ios' ? tr('Na iPhone-u se plan još ne može kupiti. Plan kupljen na Android telefonu važi i ovde, uz isti nalog.') : tr('Kupovina još nije otvorena. Kad bude, plan će važiti za tvoj nalog.')}</Text>}
      {inside && canBuy && prices.length > 0 && !paid && <View style={f.row}><Btn label={tr('Vrati kupovinu')} onPress={() => run('free', restore)} /></View>}
      {TERMS_READY && <View style={f.row}><Btn label={tr('Uslovi korišćenja')} onPress={terms} /></View>}
      {!inside && <View style={f.row}><Lime wide label={tr('Prijavi se')} onPress={account} /></View>}
    </Page>);
}
const x = sheet(() => ({
  plan: { backgroundColor: C.raised, borderRadius: 26, borderWidth: 2, borderColor: 'transparent', padding: 18, marginTop: 14 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }, name: { color: C.text, fontFamily: F.head, fontSize: 24 },
  tag: { backgroundColor: C.lime, borderRadius: 14, paddingHorizontal: 12, height: 28, justifyContent: 'center' }, tagText: { color: C.ink, fontFamily: F.strong, fontSize: 13 },
  text: { color: C.soft, fontFamily: F.body, fontSize: 15, lineHeight: 21, marginTop: 2, marginBottom: 6 }, item: { flexDirection: 'row', gap: 10, marginTop: 8 }, itemText: { flex: 1, color: C.text, fontFamily: F.body, fontSize: 16, lineHeight: 22 },
}));
