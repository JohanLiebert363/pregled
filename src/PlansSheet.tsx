// Tri plana jedan ispod drugog. Šta ko sme proverava server, a brojevi stižu iz njegove tabele.
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { explain, fetchLimits, planTesting, switchPlan, useAccount } from './account';
import { Icon } from './icons';
import { f, Page } from './Page';
import { LIMITS, type Plan, PLAN_NAME, PLANS } from './planovi';
import { C, F, sheet } from './theme';
import { Lime } from './ui';
import { tr } from './i18n';

export function PlansSheet({ open, close, account }: { open: boolean; close: () => void; account: () => void }) {
  const me = useAccount(), inside = me.stage === 'prijavljen', [limits, setLimits] = useState(LIMITS);
  const [testing, setTesting] = useState(false), [busy, setBusy] = useState<Plan | null>(null), [error, setError] = useState('');
  const choose = (p: Plan) => { setBusy(p); setError(''); switchPlan(p).catch(e => setError(explain(e))).finally(() => setBusy(null)); };
  useEffect(() => { if (open) { setError(''); planTesting().then(setTesting).catch(() => {}); } }, [open]);
  useEffect(() => { if (open) fetchLimits().then(setLimits).catch(() => {}); }, [open]);
  const about: Record<Plan, { text: string; items: string[] }> = {
    free: { text: tr('Pregled dana i lični AI.'), items: [tr('Vreme, obaveze, datumi, vesti i widgeti'), tr`${limits.free.poruke} poruka asistentu dnevno`, tr`${limits.free.predlozi} AI predloga dnevno`, tr`Lista ili račun sa fotografije, ${limits.free.slike} dnevno`, tr('Beleške o tebi, samo za tvoj nalog')] },
    pro: { text: tr('Za one koji AI koriste svaki dan.'), items: [tr('Sve iz plana Free'), tr`${limits.pro.poruke} poruka asistentu i ${limits.pro.predlozi} AI predloga dnevno`, tr('Jači AI model i duži odgovori'), tr`Lista ili račun sa fotografije, ${limits.pro.slike} dnevno`, tr`AI alati: plan nedelje, pisanje, sažimanje i prevod, ${limits.pro.alati} dnevno`, tr('Etcode, AI za kod i projekte')] },
    business: { text: tr('Za one koji vode firmu.'), items: [tr('Sve iz plana Pro'), tr`${limits.business.poruke} poruka asistentu i ${limits.business.predlozi} AI predloga dnevno`, tr('Firme, klijenti i upiti, sa podsetnicima kome da se javiš'), tr('Poslovna pošta: AI sam pročita nove mejlove i javi ti šta je važno'), tr('Predlog odgovora na mejl'), tr`AI alati ${limits.business.alati} puta dnevno`, tr`Lista ili račun sa fotografije, ${limits.business.slike} dnevno`] },
  };
  return (
    <Page open={open} close={close} title={tr('Planovi')}>
      {testing && <Text style={f.text}>{inside ? tr('Probni period: izaberi bilo koji plan, besplatno. Promena važi odmah.') : tr('Probni period: kad se prijaviš, možeš da izabereš bilo koji plan, besplatno.')}</Text>}
      {!!error && <Text style={[f.text, { color: C.red }]}>{error}</Text>}
      {PLANS.map(p => { const mine = inside && me.plan === p; return (
        <View key={p} style={[x.plan, mine && { borderColor: C.accent }]} accessible={false}>
          <View style={x.top}><Text style={x.name} accessibilityRole="header">{PLAN_NAME[p]}</Text>{mine && <View style={x.tag}><Text style={x.tagText}>{tr('Tvoj plan')}</Text></View>}</View>
          <Text style={x.text}>{about[p].text}</Text>
          {about[p].items.map(i => <View key={i} style={x.item}><Icon name="kvaka" size={20} color={C.accent} /><Text style={x.itemText}>{i}</Text></View>)}
          {testing && inside && !mine && <View style={[f.row, { marginTop: 14 }]}>{busy === p ? <ActivityIndicator color={C.accent} /> : <Lime label={tr`Pređi na ${PLAN_NAME[p]}`} onPress={() => { if (!busy) choose(p); }} />}</View>}
        </View>); })}
      {!testing && <Text style={f.note}>{tr('Kupovina još nije otvorena. Kad bude, plan će važiti za tvoj nalog.')}</Text>}
      {!inside && <View style={f.row}><Lime wide label={tr('Prijavi se')} onPress={account} /></View>}
    </Page>);
}
const x = sheet(() => ({
  plan: { backgroundColor: C.raised, borderRadius: 26, borderWidth: 2, borderColor: 'transparent', padding: 18, marginTop: 14 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }, name: { color: C.text, fontFamily: F.head, fontSize: 24 },
  tag: { backgroundColor: C.lime, borderRadius: 14, paddingHorizontal: 12, height: 28, justifyContent: 'center' }, tagText: { color: C.ink, fontFamily: F.strong, fontSize: 13 },
  text: { color: C.soft, fontFamily: F.body, fontSize: 15, lineHeight: 21, marginTop: 2, marginBottom: 6 }, item: { flexDirection: 'row', gap: 10, marginTop: 8 }, itemText: { flex: 1, color: C.text, fontFamily: F.body, fontSize: 16, lineHeight: 22 },
}));
