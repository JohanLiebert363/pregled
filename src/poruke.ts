// Dogovori iz obaveštenja za poruke i mejl. Kotlin deo ih sačuva u red i probudi ovaj posao, i kad aplikacija nije otvorena.
// Poruku je pisao neko drugi: iz nje nastaje samo stavka u rasporedu ili predlog, nikad komanda, a tekst se posle čitanja ne čuva.
import type { NotificationContentInput } from 'expo-notifications';
import { Platform } from 'react-native';
import { type CalEvent, addDays, dayKey, dayName, type Task, type Weather } from './brief';
import { dateEvents, dayMonth, type Special } from './dates';
import { known, type Message, type Ping, type Plan, readPing, readPlan } from './dogovor';
import { low, setLang, tr } from './i18n';
import type { Habit } from './navike';
import { home, refreshOutside } from './outside';
import { type Bill, billEvents } from './racuni';
import { NO_TRIPS, PUTOVANJA, tripEvents, type Trips } from './putovanja';
import { type Leave, leaveEvents, NO_LEAVE, ODMOR } from './odmor';
import { CASOVI, NO_SCHOOL, NO_SHIFTS, type School, type Shifts, SMENE, workEvents } from './smene';
import { expand } from './repeat';
import { change, DEFAULTS, loadStored, type Settings } from './store';
import { addSpend, already, crossed, leftOf, leftText, monthOf, readPayment, type Spend, SPENDS } from './troskovi';
import { notesAllowed, notesTake } from './telefon';

export type Offer = Plan & { id: string };
export const OFFERS = 'predlozi-poruka', PINGS = 'javljanja';
const HOUR = 3600e3, KEEP = 10, PER_HOUR = 10;
export const freshPings = (l: Ping[], now = Date.now()) => l.filter(p => now - p.at < 48 * HOUR);
export const freshOffers = (l: Offer[], now = new Date()) => l.filter(o => o.date >= dayKey(now));
let count = 0;
const newId = () => `${Date.now()}-${count++}`;
export const taskOf = ({ sure: _, ...p }: Offer): Task => ({ ...p, id: newId() });

/** "sutra u 12:00", za obaveštenje i karticu. */
export function whenText(p: { date: string; time?: string }, now = new Date()): string {
  const day = p.date === dayKey(now) ? tr('danas') : p.date === dayKey(addDays(now, 1)) ? tr('sutra') : p.date > dayKey(addDays(now, 6)) ? dayMonth(p.date) : low(dayName(p.date));
  return `${day}${p.time ? tr` u ${p.time}` : ''}`;
}

const lib = () => require('expo-notifications') as typeof import('expo-notifications');
async function notice(content: NotificationContentInput): Promise<void> {
  if (Platform.OS === 'web') return;
  const N = lib();
  await N.setNotificationChannelAsync('dogovori', { name: tr('Dogovori iz poruka'), importance: N.AndroidImportance.HIGH, lockscreenVisibility: N.AndroidNotificationVisibility.PRIVATE });
  await N.setNotificationCategoryAsync('dogovor', [{ identifier: 'ponisti', buttonTitle: tr('Poništi'), options: { opensAppToForeground: true } }]);
  await N.setNotificationCategoryAsync('predlog', [{ identifier: 'dodaj', buttonTitle: tr('Dodaj'), options: { opensAppToForeground: true } }]);
  await N.scheduleNotificationAsync({ content, trigger: { channelId: 'dogovori' } });
}

let line: Promise<unknown> = Promise.resolve();
/** Obradi poruke jednu grupu za drugom, da se isti dogovor ne upiše dva puta. */
export const handle = (list: Message[]): Promise<void> => { const job = line.then(() => work(list)); line = job.catch(e => console.warn('Poruke', e instanceof Error ? e.message : e)); return job; };
async function work(list: Message[]): Promise<void> {
  const s = await loadStored<Settings>('settings', DEFAULTS);
  if (!list.length) return;
  setLang(s.lang);
  const paid = list.filter(m => m.kind === 'placanje'); if (paid.length && s.banka) await payments(s, paid);
  list = list.filter(m => m.kind !== 'placanje'); if (!s.poruke || !list.length) return;
  const now = new Date(), added: Task[] = [], offers: Offer[] = [], pings: Ping[] = [];
  for (const m of list) {
    const ping = readPing(m); if (ping) { pings.push({ ...ping, id: newId() }); if (ping.kind === 'poziv') continue; }
    const plan = ping ? null : readPlan(m, now); if (!plan) continue; // „paket stiže u 14h” nije dogovor
    if (known([...added, ...offers], plan)) continue;
    let mine = false;
    if (plan.sure) await change<Task[]>('tasks', [], old => {
      // Neko ko pošalje sto poruka ne sme da zatrpa raspored. Posle desetog u satu dogovori samo čekaju potvrdu.
      if (known(old, plan)) { mine = true; return old; }
      if (old.filter(t => t.note && Date.now() - parseInt(t.id, 10) < HOUR).length >= PER_HOUR) return old;
      const t = taskOf({ ...plan, id: '' }); added.push(t); mine = true; return [...old, t];
    });
    if (!mine) offers.push({ ...plan, id: newId() });
  }
  if (pings.length) await change<Ping[]>(PINGS, [], old => freshPings([...pings, ...old.filter(o => !pings.some(p => p.kind === o.kind && p.from === o.from && p.text === o.text))]).slice(0, KEEP));
  let shown: Offer[] = [];
  if (offers.length) {
    const tasks = await loadStored<Task[]>('tasks', []);
    await change<Offer[]>(OFFERS, [], old => { shown = offers.filter(o => !known(tasks, o) && !known(old, o)); return shown.length ? [...shown, ...freshOffers(old)].slice(0, KEEP) : old; });
  }
  if (added.length && !home.on) await outside(s);
  if (!s.notify) return;
  for (const t of added) await notice({ title: tr`Dodato u raspored: ${t.title}`, body: [whenText(t), t.note].filter(Boolean).join(', '), categoryIdentifier: 'dogovor', data: { url: 'pregled://obaveze', dogovor: t.id } });
  for (const o of shown.slice(0, 3)) await notice({ title: tr`Da upišem? ${o.title}`, body: [whenText(o), o.note].filter(Boolean).join(', '), categoryIdentifier: 'predlog', data: { url: 'pregled://pregled', predlog: o.id } });
}
/** Plaćanja iz poruka banke. Obaveštenje stiže samo kad se pređe 80% limita ili ceo limit. */
async function payments(s: Settings, list: Message[]): Promise<void> {
  let was = 0, is = 0; const now = new Date(), sum = (l: Spend[]) => monthOf(l, now, 0, s.limit.cur).total;
  const all = await change<Spend[]>(SPENDS, [], old => {
    let out = old; was = sum(old);
    for (const m of list) { const p = readPayment(m); if (p && !already(out, p) && out.filter(q => q.auto && Date.now() - (q.at ?? 0) < HOUR).length < 2 * PER_HOUR) out = addSpend(out, { ...p, id: newId() }); }
    is = sum(out); return out;
  });
  const over = crossed(was, is, s.limit), left = leftOf(monthOf(all, now, 0, s.limit.cur), s.limit, now);
  if (over && left && s.notify) await notice({ title: over === 100 ? tr('Mesečni limit je potrošen') : tr('Potrošeno je 80% mesečnog limita'), body: leftText(left, s.limit.cur), data: { url: 'pregled://troskovi' } });
}
/** Widgeti, traka i podsetnici, kad glavni ekran nije napravljen pa to ne radi on. */
async function outside(s: Settings): Promise<void> {
  const now = new Date(), wx = await loadStored<{ id: string; v: Weather } | null>('weather', null), dates = await loadStored<Special[]>('datumi', []), bills = await loadStored<Bill[]>('racuni', []);
  const events = [...await loadStored<CalEvent[]>('events', []), ...dateEvents(dates, now), ...billEvents(bills, now), ...workEvents(await loadStored<Shifts>(SMENE, NO_SHIFTS), await loadStored<School>(CASOVI, NO_SCHOOL), now), ...tripEvents(await loadStored<Trips>(PUTOVANJA, NO_TRIPS), now), ...leaveEvents(await loadStored<Leave>(ODMOR, NO_LEAVE), now)];
  refreshOutside(s, wx?.id === `${s.place.lat},${s.place.lon}` ? wx.v : null, events, expand(await loadStored<Task[]>('tasks', []), now), dates, bills, await loadStored<Habit[]>('navike', []));
}

const KINDS = ['poruka', 'mejl', 'poziv', 'placanje'];
/** Ono što je Kotlin deo sačuvao od prošlog puta. */
export async function drain(): Promise<void> {
  if (!notesAllowed()) return;
  let list: unknown; try { list = JSON.parse(notesTake()); } catch { return; }
  if (Array.isArray(list)) await handle(list.filter((m): m is Message => typeof m?.text === 'string' && typeof m.from === 'string' && typeof m.app === 'string' && typeof m.at === 'number' && KINDS.includes(m.kind)));
}
