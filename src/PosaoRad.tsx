// Prozori za raspored, ponude i račune, poruke, automatiku i upravnika.
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Platform, ScrollView, Share, Text, View } from 'react-native';
import { askBoss, messagesLeft, reason, useAccount } from './account';
import { addDays, dayKey, weekdayName } from './brief';
import { dayMonth } from './dates';
import { inLanguage, tr } from './i18n';
import { Icon } from './icons';
import { Btn, f, Field, Page } from './Page';
import { sharePdf } from './pdf';
import { type Client, chatUrl, findClient, type Firm, type Lead, mailUrl, money, readMoney } from './posao';
import { dropRow, forgetTerm, getWork, moveDoc, moveJob, newDoc, saveRow, setAuto, told, useWork } from './posaoData';
import { type Act, actLabel, AUTO, type AutoKey, autoOf, bossRule, brief, cash, clash, type Doc, docHtml, docState, type DocState, type Item, type Job, JOB_STATES, jobStateName, nextNumber, profit, readBoss, readDay, readTime, sum, workers } from './poslovi';
import { PickFirm, useJob } from './PosaoSheets';
import { Pressable } from './press';
import { C, F, sheet } from './theme';
import { AddBar, Card, Chip, Lime, s, Toggle } from './ui';

const clean = (v: string) => v.trim() || null;
const exact = (n: number | null | undefined) => (n == null ? '' : `${Number(n)}`.replace('.', ','));
const decimal = (n: number | null | undefined) => (n ? exact(n) : '');
export type Message = { client: Client; text: string; title?: string; /** Posle otvaranja aplikacije za poruke. */ sent?: () => Promise<unknown> };
export type JobDraft = Partial<Job> & { firma_id: string };
export type DocDraft = Partial<Doc> & { firma_id: string; vrsta: Doc['vrsta'] };
/** Jedan prozor odjednom. */
export type Win = { t: 'posao'; v: JobDraft } | { t: 'dok'; v: DocDraft } | { t: 'poruka'; v: Message } | { t: 'auto'; firm: string; key: AutoKey } | { t: 'boss'; firm: string } | null;
type Open = (w: Win) => void;

/** Izbor klijenta: poslednji dodati, ostali se nađu kucanjem, a nov se upiše na istom mestu. */
function useWho(firm: string, start?: string) {
  const work = useWork(), [id, setId] = useState(start), [q, setQ] = useState(''), [fresh, setFresh] = useState<{ ime: string; telefon: string } | null>(null);
  const all = work.clients.filter(c => c.firma_id === firm), own = all.find(c => c.id === id), want = q.trim().toLowerCase(), add = !own && (fresh ?? (all.length ? null : { ime: '', telefon: '' }));
  const list = (want ? all.filter(c => `${c.ime} ${c.mejl ?? ''} ${c.telefon ?? ''}`.toLowerCase().includes(want)) : all).filter(c => c !== own).slice(0, 8);
  /** Izabran klijent, ili nov koji se tek sada upisuje. */
  const need = async (): Promise<string> => {
    if (own) return own.id; if (!add) throw new Error(tr('Izaberi klijenta.')); if (!add.ime.trim()) throw new Error(tr('Upiši ime klijenta.'));
    const c = findClient(all, firm, { telefon: add.telefon }) ?? await saveRow('klijenti', { firma_id: firm, ime: add.ime.trim(), telefon: clean(add.telefon) }); setId(c.id); setFresh(null); return c.id;
  };
  const view = start && own ? <><Text style={f.label}>{tr('Klijent')}</Text><Text style={f.text}>{own.ime}</Text></> : <>
    {all.length > 8 && !add ? <Field label={tr('Klijent')} value={q} onChangeText={setQ} placeholder={tr('Traži po imenu, mejlu ili telefonu')} /> : <Text style={f.label}>{tr('Klijent')}</Text>}
    {all.length > 0 && <View style={[f.row, { marginTop: all.length > 8 && !add ? 10 : 0 }]}>{own && <Chip label={own.ime} on onPress={() => {}} />}{!add && list.map(c => <Chip key={c.id} label={c.ime} on={false} onPress={() => { setId(c.id); setQ(''); }} />)}
      <Btn label={add ? tr('Izaberi postojećeg') : tr('Novi klijent')} onPress={() => { setId(undefined); setFresh(add ? null : { ime: q.trim(), telefon: '' }); setQ(''); }} /></View>}
    {add && <><Field label={tr('Ime klijenta')} value={add.ime} onChangeText={ime => setFresh({ ...add, ime })} maxLength={120} /><Field label={tr('Telefon')} value={add.telefon} onChangeText={telefon => setFresh({ ...add, telefon })} maxLength={40} keyboardType="phone-pad" /></>}</>;
  return { id: own?.id, client: own, view, need, clear: () => { setId(undefined); setFresh(null); } };
}
function Remove({ go }: { go: () => void }) {
  const [sure, setSure] = useState(false);
  return sure ? <View style={f.row}><Btn red label={tr('Obriši zauvek')} onPress={go} /><Btn label={tr('Odustani')} onPress={() => setSure(false)} /></View> : <Pressable style={f.link} accessibilityRole="button" onPress={() => setSure(true)}><Text style={[f.btnText, { color: C.red }]}>{tr('Obriši')}</Text></Pressable>;
}
export const weekday = (key: string) => weekdayName(new Date(`${key}T12:00:00`).getDay()).slice(0, 3);

function JobView({ draft, close, open }: { draft: JobDraft; close: () => void; open: Open }) {
  const work = useWork(), job = useJob(0), now = new Date(), [v, setV] = useState<JobDraft>(draft), put = (p: Partial<Job>) => setV(o => ({ ...o, ...p }));
  const [vreme, setVreme] = useState(draft.vreme ?? ''), [cena, setCena] = useState(decimal(draft.cena)), [trosak, setTrosak] = useState(decimal(draft.trosak)), [other, setOther] = useState('');
  const firm = work.firms.find(q => q.id === v.firma_id), who = useWho(v.firma_id, draft.klijent_id), client = who.client, saved = work.jobs.find(j => j.id === v.id), crew = workers(work.jobs.filter(j => j.firma_id === v.firma_id)).slice(0, 8);
  const days = Array.from({ length: 14 }, (_, i) => dayKey(addDays(now, i))); if (v.dan && !days.includes(v.dan)) days.unshift(v.dan);
  const time = vreme.trim() ? readTime(vreme) : null, both = clash(work.jobs, { id: v.id, dan: v.dan ?? null, vreme: time, minuta: v.minuta ?? 60, radnik: v.radnik ?? null });
  const earn = profit({ cena: readMoney(cena) ?? null, trosak: readMoney(trosak) ?? null });
  /** Snimi ono što piše u poljima i vrati posao. */
  const keep = async (): Promise<Job> => {
    const c = readMoney(cena), t = readMoney(trosak), day = other.trim() ? readDay(other, now) : v.dan ?? null;
    if (!v.naziv?.trim()) throw new Error(tr('Upiši šta se radi.')); if (c === undefined || t === undefined) throw new Error(tr('Iznos upiši samo brojem.'));
    if (vreme.trim() && !time) throw new Error(tr('Vreme upiši kao 9:30.')); if (other.trim() && !day) throw new Error(tr('Datum upiši kao 15.1.'));
    const klijent_id = await who.need(), j = await saveRow('poslovi', { id: v.id, firma_id: v.firma_id, klijent_id, upit_id: v.upit_id ?? null, naziv: v.naziv!.trim(), dan: day, vreme: time, minuta: v.minuta ?? 60, adresa: clean(v.adresa ?? '') ?? client?.adresa ?? null, radnik: clean(v.radnik ?? ''), cena: c, trosak: t, beleska: clean(v.beleska ?? '') });
    if (saved && (saved.dan !== j.dan || (saved.vreme ?? '').slice(0, 5) !== (j.vreme ?? '').slice(0, 5))) await forgetTerm(j.id);
    setV(j); setOther(''); return j;
  };
  const save = () => { void job.run(async () => { await keep(); close(); }); };
  const where = v.adresa || client?.adresa;
  return <>
    {saved && <><View style={[f.row, { marginTop: 0 }]} accessibilityRole="tablist">{JOB_STATES.map(q => <Chip key={q} label={jobStateName(q)} on={saved.status === q} onPress={() => { if (q !== saved.status) void job.run(async () => { const d = await moveJob(await keep(), q); if (d) { close(); open({ t: 'dok', v: d }); } }); }} />)}</View>
      <View style={f.row}>{!!where && <Btn label={tr('Mapa')} onPress={() => { Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(where)}`).catch(() => {}); }} />}{client && <Btn label={tr('Poruka')} onPress={() => { close(); open({ t: 'poruka', v: { client, text: '' } }); }} />}</View></>}
    <Field label={tr('Šta se radi')} value={v.naziv ?? ''} onChangeText={naziv => put({ naziv })} maxLength={160} placeholder={tr('Na primer: krečenje stana od 60 m²')} />
    {!v.id && !draft.klijent_id && <PickFirm value={v.firma_id} set={firma_id => { put({ firma_id }); who.clear(); }} />}{who.view}
    <Text style={f.label}>{tr('Dan')}</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} keyboardShouldPersistTaps="handled"><Chip label={tr('Bez termina')} on={!v.dan && !other} onPress={() => { put({ dan: null }); setOther(''); }} />{days.map((k, i) => <Chip key={k} label={k === dayKey(now) ? tr('Danas') : k === dayKey(addDays(now, 1)) ? tr('Sutra') : `${weekday(k)} ${+k.slice(8)}.`} on={!other && v.dan === k} onPress={() => { put({ dan: k }); setOther(''); }} />)}</ScrollView>
    <Field label={tr('Drugi datum')} value={other} onChangeText={setOther} placeholder="15.1." maxLength={12} />
    <Field label={tr('Vreme#sat')} value={vreme} onChangeText={setVreme} placeholder="9:30" maxLength={5} keyboardType="numbers-and-punctuation" />
    <Text style={f.label}>{tr('Koliko traje')}</Text><View style={[f.row, { marginTop: 0 }]} accessibilityRole="tablist">{[...new Set([30, 60, 120, 240, 480, v.minuta ?? 60])].sort((a, b) => a - b).map(n => <Chip key={n} label={n % 60 ? `${n} min` : tr`${n / 60} h`} on={(v.minuta ?? 60) === n} onPress={() => put({ minuta: n })} />)}</View>
    <Field label={tr('Ko ide')} value={v.radnik ?? ''} onChangeText={radnik => put({ radnik })} maxLength={60} placeholder={tr('Ime radnika ili ekipe')} />
    {crew.length > 0 && <View style={[f.row, { marginTop: 10 }]}>{crew.map(q => <Chip key={q} label={q} on={v.radnik?.trim().toLowerCase() === q.toLowerCase()} onPress={() => put({ radnik: q })} />)}</View>}
    {both && <Text style={f.bad}>{tr`${both.radnik!} je tada već na poslu: ${both.naziv}, ${both.vreme!}.`}</Text>}
    <Field label={tr('Adresa')} value={v.adresa ?? ''} onChangeText={adresa => put({ adresa })} maxLength={300} placeholder={client?.adresa ?? ''} />
    <Field label={tr`Cena, ${firm?.valuta ?? 'RSD'}`} value={cena} onChangeText={setCena} maxLength={20} keyboardType="numeric" />
    <Field label={tr`Trošak, ${firm?.valuta ?? 'RSD'}`} value={trosak} onChangeText={setTrosak} maxLength={20} keyboardType="numeric" placeholder={tr('Materijal, gorivo, saradnik')} />{earn !== null && !!readMoney(trosak) && <Text style={f.note}>{tr`Zarada: ${cash(earn, firm?.valuta ?? 'RSD')}`}</Text>}
    <Field label={tr('Beleška')} tall value={v.beleska ?? ''} onChangeText={beleska => put({ beleska })} maxLength={2000} />
    <View style={f.row}><Lime wide label={v.id ? tr('Sačuvaj') : tr('Zakaži')} onPress={save} /></View>{job.note}
    {!!v.id && <Remove go={() => { void job.run(async () => { await dropRow('poslovi', v.id!); close(); }); }} />}</>;
}

type Line = { opis: string; kolicina: string; cena: string };
const line = (i?: Item, saved?: boolean): Line => ({ opis: i?.opis ?? '', kolicina: decimal(i?.kolicina ?? 1), cena: (saved ? exact : decimal)(i?.cena) });
function DocView({ draft, close, open }: { draft: DocDraft; close: () => void; open: Open }) {
  const work = useWork(), job = useJob(0), now = new Date(), bill = draft.vrsta === 'racun', [firma_id, setFirma] = useState(draft.firma_id), firm = work.firms.find(q => q.id === firma_id);
  const [saved, setSaved] = useState<Doc | null>(draft.id ? draft as Doc : null), live = work.docs.find(d => d.id === saved?.id) ?? saved;
  const who = useWho(firma_id, draft.klijent_id), [lines, setLines] = useState<Line[]>(draft.stavke?.length ? draft.stavke.map(i => line(i, !!draft.id)) : [line()]), [popust, setPopust] = useState(decimal(draft.popust)), [pdv, setPdv] = useState(decimal(draft.pdv));
  const [rok, setRok] = useState(draft.rok ?? dayKey(addDays(now, bill ? 8 : 14))), [note, setNote] = useState(draft.napomena ?? ''), client = who.client, edit = !live || live.status === 'nacrt';
  const read = () => {
    const stavke: Item[] = []; for (const l of lines) { if (!l.opis.trim() && !l.cena.trim()) continue; const cena = readMoney(l.cena), kolicina = readMoney(l.kolicina); if (!l.opis.trim() || cena == null || !kolicina) return null; stavke.push({ opis: l.opis.trim(), kolicina, cena }); }
    return stavke.length ? { stavke, popust: percent(popust) ?? 0, pdv: percent(pdv) ?? 0 } : null;
  };
  const percent = (t: string) => { const n = readMoney(t.replace('%', '')); return n === undefined || (n ?? 0) > 100 ? undefined : n ?? 0; };
  const v = read(), total = v && sum(v), cur = firm?.valuta ?? 'RSD', name = bill ? tr('Račun') : tr('Ponuda');
  /** Snimi izmene i vrati dokument. */
  const keep = async (): Promise<Doc> => {
    if (live && !edit) return live;
    if (!v || !total) throw new Error(tr('Svakoj stavci treba opis, količina i cena.')); if (percent(popust) === undefined || percent(pdv) === undefined) throw new Error(tr('Popust i PDV su brojevi od 0 do 100.'));
    const klijent_id = await who.need(), body = { firma_id, klijent_id, upit_id: draft.upit_id ?? null, posao_id: draft.posao_id ?? null, vrsta: draft.vrsta, broj: live?.broj ?? nextNumber(getWork().docs, firma_id, draft.vrsta, now.getFullYear()), ...v, iznos: total.all, rok, napomena: clean(note) };
    const d = live ? await saveRow('dokumenti', { id: live.id, ...body }) : await newDoc(body); setSaved(d); return d;
  };
  const pdf = () => { void job.run(async () => { const d = await keep(); await sharePdf(docHtml(d, firm!, getWork().clients.find(c => c.id === d.klijent_id), C.lime), `${name} ${d.broj}`); }); };
  const text = (d: Doc) => [`${name} ${d.broj}, ${firm?.naziv ?? ''}`, ...d.stavke.map(i => `${i.opis}: ${decimal(i.kolicina)} x ${cash(Number(i.cena), cur)}`), Number(d.popust) ? tr`Popust ${decimal(d.popust)}%` : '', `${tr('Ukupno')}: ${cash(Number(d.iznos), cur)}`, d.rok ? (bill ? tr`Platiti do: ${dayMonth(d.rok)}` : tr`Važi do: ${dayMonth(d.rok)}`) : '', bill && firm?.ziro ? tr`Uplata na račun: ${firm.ziro}` : '', d.napomena ?? ''].filter(Boolean).join('\n');
  const send = () => { void job.run(async () => { const d = await keep(), to = getWork().clients.find(c => c.id === d.klijent_id); if (!to) return; close(); open({ t: 'poruka', v: { client: to, title: `${name} ${d.broj}`, text: text(d), sent: () => (d.status === 'nacrt' ? moveDoc(d, 'poslat') : Promise.resolve()) } }); }); };
  const go = (status: DocState) => { void job.run(async () => { const d = await keep(); await moveDoc(d, status); if (status === 'prihvacen' && !getWork().jobs.some(j => !!d.upit_id && j.upit_id === d.upit_id && j.status !== 'otkazan')) { close(); open({ t: 'posao', v: { firma_id: d.firma_id, klijent_id: d.klijent_id, upit_id: d.upit_id, naziv: d.stavke[0]?.opis.slice(0, 160), cena: Number(d.iznos) } }); } }); };
  /** Račun po prihvaćenoj ponudi: isti upit, iste stavke. Ako već postoji, samo se otvori. */
  const invoice = () => { if (!live) return; const j = live.upit_id ? work.jobs.find(q => q.upit_id === live.upit_id && q.status !== 'otkazan') : undefined, have = live.upit_id ? work.docs.find(q => q.vrsta === 'racun' && (q.upit_id === live.upit_id || (!!j && q.posao_id === j.id))) : undefined;
    close(); open({ t: 'dok', v: have ?? { firma_id: live.firma_id, klijent_id: live.klijent_id, upit_id: live.upit_id, posao_id: j?.id ?? null, vrsta: 'racun', stavke: live.stavke, popust: Number(live.popust), pdv: Number(live.pdv) } }); };
  const set = (i: number, p: Partial<Line>) => setLines(l => l.map((q, n) => (n === i ? { ...q, ...p } : q)));
  return <>
    {live && <Text style={f.note}>{live.broj}, {docState(live, dayKey(now)).toLowerCase()}</Text>}
    {!live && !draft.klijent_id && <PickFirm value={firma_id} set={id => { setFirma(id); who.clear(); }} />}{live ? <Text style={[f.text, { marginTop: 10 }]}>{client?.ime}</Text> : who.view}
    {edit ? <>{lines.map((l, i) => <View key={i} style={x.item}><Field label={tr`Stavka ${i + 1}`} value={l.opis} onChangeText={opis => set(i, { opis })} maxLength={200} placeholder={tr('Opis')} />
        <View style={x.pair}><View style={{ flex: 1 }}><Field label={tr('Količina')} value={l.kolicina} onChangeText={kolicina => set(i, { kolicina })} keyboardType="numeric" maxLength={10} /></View><View style={{ flex: 2 }}><Field label={tr`Cena, ${cur}`} value={l.cena} onChangeText={cena => set(i, { cena })} keyboardType="numeric" maxLength={16} /></View>
          {lines.length > 1 && <Pressable style={x.drop} accessibilityRole="button" accessibilityLabel={tr`Obriši: ${l.opis || tr`Stavka ${i + 1}`}`} onPress={() => setLines(q => q.filter((_, n) => n !== i))}><Icon name="zatvori" size={18} color={C.soft} /></Pressable>}</View></View>)}
      <View style={f.row}><Btn label={tr('Dodaj stavku')} onPress={() => setLines(q => (q.length < 40 ? [...q, line()] : q))} /></View>
      <View style={x.pair}><View style={{ flex: 1 }}><Field label={tr('Popust, %')} value={popust} onChangeText={setPopust} keyboardType="numeric" maxLength={5} placeholder="0" /></View><View style={{ flex: 1 }}><Field label={tr('PDV, %')} value={pdv} onChangeText={setPdv} keyboardType="numeric" maxLength={5} placeholder="0" /></View></View>
      <Text style={f.label}>{bill ? tr('Rok za plaćanje') : tr('Ponuda važi')}</Text><View style={[f.row, { marginTop: 0 }]} accessibilityRole="tablist">{[...new Set([...(draft.rok ? [draft.rok] : []), ...[3, 8, 14, 30].map(n => dayKey(addDays(now, n)))])].sort().map(k => <Chip key={k} label={dayMonth(k)} on={rok === k} onPress={() => setRok(k)} />)}</View>
      <Field label={tr('Napomena')} tall value={note} onChangeText={setNote} maxLength={1000} /></>
      : <Card>{live!.stavke.map((i, n) => <View key={n} style={f.between}><Text style={f.text}>{i.opis}</Text><Text style={x.sum}>{cash(Number(i.cena) * Number(i.kolicina), cur)}</Text></View>)}</Card>}
    <View style={x.total}><Text style={f.text}>{tr('Ukupno')}</Text><Text style={x.big}>{cash(edit ? total?.all ?? 0 : Number(live!.iznos), cur)}</Text></View>
    <View style={f.row}>{live?.status !== 'placen' && <Lime label={tr('Pošalji poruku')} onPress={send} />}<Btn label="PDF" onPress={pdf} />{edit && <Btn label={tr('Sačuvaj')} onPress={() => { void job.run(async () => { await keep(); close(); }); }} />}</View>
    <View style={f.row}>{live?.status === 'nacrt' && <Btn label={tr('Označi kao poslato')} onPress={() => go('poslat')} />}{live?.status === 'poslat' && (bill ? <Btn label={tr('Plaćeno je')} onPress={() => go('placen')} /> : <><Btn label={tr('Prihvaćena')} onPress={() => go('prihvacen')} /><Btn label={tr('Odbijena')} onPress={() => go('odbijen')} /></>)}{live?.status === 'prihvacen' && <Btn label={tr('Napravi račun')} onPress={invoice} />}{live && !edit && <Btn label={tr('Vrati u nacrt')} onPress={() => go('nacrt')} />}</View>{job.note}
    {bill && <Text style={f.note}>{tr('Ovo nije fiskalni račun. Ako ti zakon traži fiskalni ili eFakturu, izdaj ih posebno.')}</Text>}
    {live && <Remove go={() => { void job.run(async () => { await dropRow('dokumenti', live.id); close(); }); }} />}</>;
}

/** Poruka klijentu. Pregled je pripremi, a šalje je korisnik iz svoje aplikacije. */
function MessageView({ m, close }: { m: Message; close: () => void }) {
  const [text, setText] = useState(m.text), job = useJob(0), { telefon, mejl } = m.client;
  const go = (url: string) => { if (!text.trim()) return job.setBad(tr('Upiši poruku.')); void job.run(async () => { try { await Linking.openURL(url); } catch { throw new Error(tr('Nema aplikacije za to na telefonu.')); } await m.sent?.(); close(); }); }, t = encodeURIComponent(text.trim());
  const share = () => { if (!text.trim()) return job.setBad(tr('Upiši poruku.')); void job.run(async () => { const r = await Share.share({ message: text.trim() }); if (r.action === Share.dismissedAction) return; await m.sent?.(); close(); }); };
  return <><Text style={f.text}>{m.client.ime}</Text><Field label={tr('Poruka')} tall style={[f.input, f.tall, { height: 220 }]} value={text} onChangeText={setText} maxLength={3000} />
    <View style={f.row}>{!!telefon && <><Lime label="WhatsApp" onPress={() => go(`${chatUrl('whatsapp', telefon)}?text=${t}`)} /><Btn label="SMS" onPress={() => go(`sms:${telefon.replace(/[^\d+]/g, '')}${Platform.OS === 'ios' ? '&' : '?'}body=${t}`)} /><Btn label="Viber" onPress={() => go(`viber://forward?text=${t}`)} /></>}{!!mejl && <Btn label={tr('Mejl')} onPress={() => go(mailUrl(mejl, m.title ?? '', text.trim()))} />}{!telefon && !mejl ? <Lime label={tr('Podeli')} onPress={share} /> : <Btn label={tr('Podeli')} onPress={share} />}</View>{job.note}
    {!telefon && !mejl && <Text style={f.note}>{tr('Klijent nema ni telefon ni mejl. Podeli poruku kroz aplikaciju koju koristiš.')}</Text>}
    <Text style={f.note}>{tr('Poruka se otvori spremna u toj aplikaciji, a ti je pošalješ. U Viberu izabereš kome.')}</Text></>;
}

function AutoView({ firm, k, close }: { firm: Firm; k: AutoKey; close: () => void }) {
  const a = autoOf(firm, k), [text, setText] = useState(a.text), job = useJob(0), d = AUTO[k], steps = k === 'povratak' ? [90, 180, 365] : k === 'sutra' ? [1, 2, 3] : [1, 2, 3, 5, 7];
  const put = (v: Parameters<typeof setAuto>[2]) => { job.setBad(''); setAuto(firm, k, v).catch(e => job.setBad(reason(e))); };
  return <><Text style={f.note}>{d.about()}</Text>
    <View style={f.between}><Text style={f.text}>{tr('Uključeno')}</Text><Toggle label={d.name()} value={a.on} onChange={on => put({ on })} /></View>
    {a.days !== undefined && <><Text style={f.label}>{k === 'sutra' ? tr('Koliko dana ranije') : tr('Posle koliko dana')}</Text><View style={[f.row, { marginTop: 0 }]} accessibilityRole="tablist">{steps.map(n => <Chip key={n} label={`${n}`} on={a.days === n} onPress={() => put({ dana: n })} />)}</View></>}
    {!!d.text() && <><Field label={tr('Poruka')} tall style={[f.input, f.tall, { height: 170 }]} value={text} onChangeText={setText} maxLength={800} /><Text style={f.note}>{tr('Reči u zagradama se same popune podacima klijenta i posla.')}</Text>
      <View style={f.row}><Lime label={tr('Sačuvaj')} onPress={() => { void job.run(async () => { await setAuto(firm, k, { tekst: text.trim() === d.text() ? '' : text.trim() }); close(); }); }} />{text !== d.text() && <Btn label={tr('Vrati početni tekst')} onPress={() => setText(d.text())} />}</View></>}{job.note}</>;
}

/** Izvrši radnju koju je korisnik potvrdio. Vraća šta je urađeno, ili otvara prozor u kom se završava. */
async function perform(a: Act, open: Open): Promise<string> {
  switch (a.kind) {
    case 'automatika': { const firm = getWork().firms.find(q => q.id === a.firm.id) ?? a.firm; await setAuto(firm, a.key, { on: a.on }); return a.on ? tr('Uključeno.') : tr('Isključeno.'); }
    case 'dokument': { const v = { stavke: a.stavke, popust: a.popust, pdv: 0 }; const d = await newDoc({ firma_id: a.client.firma_id, klijent_id: a.client.id, vrsta: a.vrsta, broj: nextNumber(getWork().docs, a.client.firma_id, a.vrsta, new Date().getFullYear()), ...v, iznos: sum(v).all, rok: dayKey(addDays(new Date(), a.vrsta === 'racun' ? 8 : 14)) }); open({ t: 'dok', v: d }); return tr`Nacrt ${d.broj} je napravljen.`; }
    case 'posao': await saveRow('poslovi', { firma_id: a.client.firma_id, klijent_id: a.client.id, naziv: a.naziv, dan: a.dan, vreme: a.vreme, minuta: a.minuta, radnik: a.radnik, adresa: a.adresa, cena: a.cena }); return tr('Dodato u raspored.');
    case 'status': { const d = await moveJob(getWork().jobs.find(j => j.id === a.job.id) ?? a.job, a.status); return d ? tr`Gotovo. Nacrt računa ${d.broj} te čeka.` : tr('Sačuvano.'); }
    case 'placen': await moveDoc(a.doc, 'placen'); return tr('Označeno kao plaćeno.');
    case 'upit': { const c = a.client ?? findClient(getWork().clients, a.firm.id, { telefon: a.telefon }) ?? await saveRow('klijenti', { firma_id: a.firm.id, ime: a.ime, telefon: a.telefon }); await saveRow('upiti', { firma_id: a.firm.id, klijent_id: c.id, posao: a.posao, izvor: 'drugo', vrednost: a.vrednost }); return tr('Upit je dodat.'); }
    case 'poruka': open({ t: 'poruka', v: { client: a.client, text: a.tekst } }); return tr('Poruka je spremna.');
  }
}
type Said = { me: boolean; text: string; acts?: { a: Act; done?: string }[] };
/** Razgovor živi dok je aplikacija otvorena, po firmi. */
const talks = new Map<string, Said[]>();
function BossView({ firm, open }: { firm: Firm; open: Open }) {
  const me = useAccount(), left = messagesLeft(me), id = `${me.uid} ${firm.id}`, [list, setList] = useState<Said[]>(talks.get(id) ?? []), [busy, setBusy] = useState(false), [bad, setBad] = useState(''), on = useRef(false);
  const keep = (l: Said[]) => { talks.set(id, l); setList(l); };
  const ask = (text: string) => {
    const q = text.trim().slice(0, 1500); if (!q || on.current) return false;
    const before = talks.get(id) ?? [], next = [...before, { me: true, text: q }]; keep(next); on.current = true; setBusy(true); setBad('');
    const b = brief(getWork(), firm, [...before.slice(-3).map(m => m.text), q].join(' '), new Date());
    askBoss(`${bossRule(inLanguage())}\n\nPodaci:\n${b.text}`, next.slice(-7).map(m => ({ role: m.me ? 'user' as const : 'assistant' as const, text: m.text }))).then(said => {
      const r = readBoss(said, b.tags); keep([...next, { me: false, text: [r.say || (r.acts.length ? tr('Evo predloga:') : tr('Nisam razumeo. Napiši malo drugačije.')), r.bad ? tr('Jedan predlog nije bio ispravan, pa ga nema.') : ''].filter(Boolean).join(' '), acts: r.acts.map(a => ({ a })) }]);
    }).catch(e => { keep(before); setBad(e instanceof Error && e.message ? e.message : tr('Nije uspelo. Pokušaj ponovo.')); }).finally(() => { on.current = false; setBusy(false); });
    return true;
  };
  const say = (m: number, n: number, done: string) => keep((talks.get(id) ?? []).map((q, i) => (i === m ? { ...q, acts: q.acts?.map((w, j) => (j === n ? { ...w, done } : w)) } : q)));
  const run = (m: number, n: number, a: Act) => { if (on.current) return; on.current = true; say(m, n, '…'); perform(a, open).then(t => say(m, n, t)).catch(e => { say(m, n, ''); setBad(e instanceof Error ? e.message : tr('Nije uspelo. Pokušaj ponovo.')); }).finally(() => { on.current = false; }); };
  return <>
    {!list.length && <><Text style={f.note}>{tr('Pitaj šta te zanima ili reci šta da uradi. Svaku radnju prvo vidiš i potvrdiš.')}</Text>
      <View style={x.tries}>{[tr('Ko mi duguje i koliko?'), tr('Šta je sutra na rasporedu?'), tr('Isključi molbu za ocenu'), tr('Koje ponude čekaju odgovor?')].map(q => <Pressable key={q} style={x.try_} accessibilityRole="button" onPress={() => ask(q)}><Text style={s.itemText}>{q}</Text><Icon name="strelica" size={16} color={C.soft} /></Pressable>)}</View></>}
    {list.map((m, i) => <View key={i} style={m.me ? x.mine : x.his}><Text style={[f.text, m.me && { color: C.ink }]} selectable>{m.text}</Text>
      {m.acts?.map((w, n) => (w.done ? <Text key={n} style={x.did}>{actLabel(w.a)}. {w.done}</Text> : <View key={n} style={x.act}><Text style={s.sub}>{actLabel(w.a)}{w.a.kind === 'dokument' ? `, ${money(sum({ stavke: w.a.stavke, popust: w.a.popust, pdv: 0 }).all, firm.valuta)}` : ''}</Text><Lime label={tr('Potvrdi')} onPress={() => run(i, n, w.a)} /></View>))}</View>)}
    {busy && <ActivityIndicator color={C.accent} style={{ marginTop: 16, alignSelf: 'flex-start' }} accessibilityLabel={tr('AI piše')} />}{!!bad && <Text style={f.bad} accessibilityLiveRegion="polite">{bad}</Text>}
    <View style={{ marginTop: 20 }}><AddBar label={tr('Pitanje za upravnika')} hint={tr('Na primer: napravi račun za Anu')} onAdd={ask} /></View>
    <Text style={f.note}>{left !== null ? `${tr`Danas još ${left} pitanja.`} ` : ''}{tr('AI dobija imena klijenata, poslove, upite i iznose ove firme, bez telefona i adresa.')}</Text></>;
}

/** Svako otvaranje je nov prozor, da u njemu ne ostane ono što je upisano u prethodnom. */
const opened = new WeakMap<object, number>(); let count = 0;
const serial = (w: object) => { if (!opened.has(w)) opened.set(w, ++count); return opened.get(w)!; };
export function WorkWindow({ win, open }: { win: Win; open: Open }) {
  const work = useWork(), close = () => open(null), [last, setLast] = useState(win); useEffect(() => { if (win) setLast(win); }, [win]);
  const w = win ?? last, firm = w && 'firm' in w ? work.firms.find(q => q.id === w.firm) : undefined; // ostaje nacrtan dok se zatvara
  const key = w ? serial(w) : 0, title = !w ? '' : w.t === 'posao' ? (w.v.id ? tr('Posao') : tr('Zakaži posao')) : w.t === 'dok' ? (w.v.vrsta === 'racun' ? tr('Račun') : tr('Ponuda')) : w.t === 'poruka' ? tr('Poruka') : w.t === 'auto' ? AUTO[w.key].name() : tr('Upravnik');
  return <Page form={w?.t === 'posao' ? true : w?.t === 'dok' || w?.t === 'auto' ? 'dokument' : false} open={!!win} close={close} title={title}>{w?.t === 'posao' ? <JobView key={key} draft={w.v} close={close} open={open} /> : w?.t === 'dok' ? <DocView key={key} draft={w.v} close={close} open={open} /> : w?.t === 'poruka' ? <MessageView key={key} m={w.v} close={close} /> : w?.t === 'auto' && firm ? <AutoView key={key} firm={firm} k={w.key} close={close} /> : w?.t === 'boss' && firm ? <BossView key={key} firm={firm} open={open} /> : null}</Page>;
}
export const leadToJob = (l: Lead, d?: Doc): JobDraft => ({ firma_id: l.firma_id, klijent_id: l.klijent_id, upit_id: l.id, naziv: l.posao, cena: Number(d?.iznos ?? l.vrednost) || null });
export const markSent = (firm: string, key: string, meta: string) => () => told(firm, key, meta);

const x = sheet(() => ({
  item: { borderBottomWidth: 1, borderColor: C.line, paddingBottom: 18 }, pair: { flexDirection: 'row', gap: 10, alignItems: 'flex-end' }, drop: { width: 44, height: 52, alignItems: 'center', justifyContent: 'center' },
  sum: { color: C.text, fontFamily: F.strong, fontSize: 16 }, total: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 24 }, big: { color: C.text, fontFamily: F.head, fontSize: 30 },
  tries: { marginTop: 18, gap: 8 }, try_: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 54, borderRadius: 18, paddingHorizontal: 16, backgroundColor: C.raised },
  mine: { alignSelf: 'flex-end', maxWidth: '86%', backgroundColor: C.lime, borderRadius: 20, borderBottomRightRadius: 6, paddingHorizontal: 16, paddingVertical: 11, marginTop: 14 }, his: { alignSelf: 'stretch', backgroundColor: C.raised, borderRadius: 20, borderBottomLeftRadius: 6, paddingHorizontal: 16, paddingVertical: 13, marginTop: 14 },
  act: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderColor: C.line, gap: 10, alignItems: 'flex-start' }, did: { color: C.accent, fontFamily: F.strong, fontSize: 15, marginTop: 10 },
}));
