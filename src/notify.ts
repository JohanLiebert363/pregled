import { keyOf, SNOOZE } from './dugmad.ts';
import { repeating } from './repeat.ts';
import { rokPings } from './rok.ts';
import { addDays, agenda, agendaLine, atTime, type CalEvent, dayKey, greeting, targetDate, type Task, type Weather, weatherLine } from './brief.ts';
import { dateOf, type Special } from './dates.ts';
import type { Settings } from './store.ts';
import { mapsUrl } from './put.ts';
import { type Bill, money } from './racuni.ts';
import { type Dues, soon } from './rokovi.ts';
import { warnings } from './sadrzaj.ts';
import type { Slot } from './theme';
import { plural, tr } from './i18n.ts';


const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const web = () => (require('react-native') as typeof import('react-native')).Platform.OS === 'web';
const ios = () => (require('react-native') as typeof import('react-native')).Platform.OS === 'ios';
const lib = () => require('expo-notifications') as typeof import('expo-notifications');

export async function askNotify(): Promise<boolean> {
  if (web()) return false;
  const N = lib();
  await N.setNotificationChannelAsync('pregled', { name: tr('Pregledi i podsetnici'), importance: N.AndroidImportance.HIGH });
  return (await N.requestPermissionsAsync()).granted;
}

export type Planned = { at: number; title: string; body: string; /** Šta otvara dodir. */ url?: string; /** Obaveza koja se završava dugmetom iz obaveštenja. */ task?: { id: string; date: string; /** Ponavljana ne može na sutra, pa nudi sat vremena. */ rep?: boolean } };
/** Pet minuta da se obuješ i zaključaš. */
const READY = 5;
const before = (min: number) => (min >= 1440 ? tr('sutra') : min >= 60 ? tr`za ${min / 60} h` : tr`za ${min} min`);
/** Minuti posle zakazanog vremena u kojima podsetnik koji ne odustaje stiže ponovo. */
export const NAG = [10, 30, 60, 120, 240];
/** Pregledi za narednih 7 dana i podsetnici za obaveze sa vremenom. */
export function plan(s: Settings, w: Weather | null, events: CalEvent[], tasks: Task[], now: Date, dates: Special[] = [], bills: Bill[] = [], streak?: { n: number; done: boolean }, extra: Dues = {}): Planned[] {
  const out: Planned[] = [];
  for (let i = 0; i < 7; i++) for (const slot of ['jutro', 'dan', 'vece'] as Slot[]) {
    if (!s.on[slot]) continue;
    const at = atTime(dayKey(addDays(now, i)), s.times[slot]);
    if (at <= now.getTime()) continue;
    const target = targetDate(slot, new Date(at)), key = dayKey(target), day = w?.days.find(d => d.key === key);
    const parts = [];
    if (day) parts.push(weatherLine(day, slot === 'vece' ? 0 : at, slot === 'vece'));
    parts.push(agendaLine(agenda(events, tasks, key, slot !== 'vece'), slot, at));
    out.push({ at, title: tr(greeting[slot]), body: parts.join(' ') || tr('Tvoj pregled je spreman.'), ...(slot === 'jutro' && s.jutroGlas ? { url: 'pregled://jutro' } : {}) });
  }
  for (const t of tasks) if (!t.done && t.time) {
    const at = atTime(t.date, t.time), task = { task: { id: t.id, date: t.date, ...((t.id.includes('@') || repeating(t)) && { rep: true }) } }, put = extra.later?.at[keyOf(t.id, t.date)] ?? 0;
    if (put > now.getTime()) out.push({ at: put, title: t.title, body: tr`Odloženo, a bilo je u ${t.time}.`, ...task });
    // Samo za danas i sutra: telefon prima ograničen broj zakazanih obaveštenja, a spisak se ionako obnavlja.
    if (t.uporno && at - now.getTime() < 48 * 3600e3) for (const m of NAG) if (at + m * 60e3 > now.getTime()) out.push({ at: at + m * 60e3, title: t.title, body: tr`Još nije završeno, a bilo je u ${t.time}.`, ...task });
    if (at <= now.getTime()) continue;
    out.push({ at, title: t.title, body: tr`Zakazano za ${t.time}.`, ...task });
    for (const min of new Set(t.remind)) if (min > 0 && at - min * 60e3 > now.getTime()) out.push({ at: at - min * 60e3, title: t.title, body: [tr`${cap(before(min))}, u ${t.time}.`, t.place].filter(Boolean).join(' '), ...task });
    const go = t.go ? at - (t.go + READY) * 60e3 : 0;
    if (t.place && go > now.getTime()) out.push({ at: go, title: tr('Vreme je da kreneš'), body: tr`${t.title} u ${t.time}. Put traje oko ${t.go} min.`, url: mapsUrl(t.place, t.mode ?? 'kola') });
  }
  if (s.tell?.racuni !== false) for (const b of bills) for (const [key, title] of [[dayKey(addDays(new Date(atTime(b.due, '10:00')), -1)), tr`Sutra je rok: ${b.title}`], [b.due, tr`Danas je rok: ${b.title}`]]) {
    const at = atTime(key, '10:00'); if (at > now.getTime() && at - now.getTime() < 40 * 864e5) out.push({ at, title, body: b.amount ? money(b.amount, b.cur) : tr('Proveri iznos.'), url: 'pregled://racuni' });
  }
  out.push(...soon(extra, now, { ...s.tell, dnevnik: s.dnevnikAt }));
  if (s.tell?.rok !== false) out.push(...rokPings(tasks, now));
  // Jedno veče unapred: danas ako još ništa nije završeno, inače sutra. Svaka kvačica zakazuje ponovo.
  if (streak && streak.n > 0 && s.cards.niz && s.tell?.niz !== false) { const at = atTime(dayKey(addDays(now, streak.done ? 1 : 0)), '20:30'); if (at > now.getTime()) out.push({ at, title: tr`Tvoj niz: ${plural(streak.n, 'dan', 'dana', 'dana')}`, body: tr('Završi jednu obavezu do ponoći da ga sačuvaš.'), url: 'pregled://obaveze' }); }
  if (s.cards.upozorenje) for (const v of warnings(w, now)) { const at = v.from - 2 * 3600e3; if (at > now.getTime()) out.push({ at, title: v.title, body: v.text, url: 'pregled://vreme' }); }
  if (s.tell?.datumi !== false) for (const d of dates) {
    const key = dateOf(d, now), day = new Date(atTime(key, '09:00')), eve = atTime(dayKey(addDays(day, -1)), '18:00');
    if (day.getTime() - now.getTime() > 40 * 864e5) continue;
    if (eve > now.getTime()) out.push({ at: eve, title: tr`Sutra: ${d.title}`, body: tr('Još imaš vremena da se spremiš.') });
    if (day.getTime() > now.getTime()) out.push({ at: day.getTime(), title: tr`Danas: ${d.title}`, body: d.yearly ? tr('Ne zaboravi da se javiš.') : tr('Stigao je dan koji čekaš.') });
  }
  return gather(s.predah ? out.filter(p => p.task || p.url === 'pregled://vreme' || dayKey(new Date(p.at)) > s.predah!) : out);
}
/** Više obaveštenja u istom minutu je jedno, da ujutru ne stigne gomila. */
export function gather(items: Planned[]): Planned[] {
  const by = new Map<number, Planned[]>();
  for (const p of items) { const k = Math.floor(p.at / 60e3); by.set(k, [...(by.get(k) ?? []), p]); }
  return [...by.values()].map(l => (l.length === 1 ? l[0] : { at: l[0].at, title: l.length === 2 ? l.map(p => p.title).join(', ') : tr`${l[0].title} i još ${l.length - 1}`, body: l.map(p => `${p.title}: ${p.body}`).join('\n'), ...(l.find(p => p.url) && { url: l.find(p => p.url)!.url }) }));
}

/** Android prima najviše 500 zakazanih buđenja po aplikaciji, a iPhone 64 obaveštenja. Ostaju najbliža, a spisak se obnavlja pri svakom otvaranju i u pozadini. */
export const MOST = { android: 400, ios: 60 };
export const nearest = (items: Planned[], most: number): Planned[] => [...items].sort((a, b) => a.at - b.at).slice(0, most);
let queue = Promise.resolve();
const TEST = 'proba', FOCUS_END = 'fokus', FAST_END = 'post', TIMER = 'tajmeri', STEP_END = 'rutina', REST_END = 'odmor', KEPT: string[] = [TEST, REST_END, FOCUS_END, FAST_END, STEP_END, ...[0, 1, 2, 3, 4].map(i => `${TIMER}-${i}`)];
type Old = { id: string; title: string; at: number };
const oldOf = (r: { identifier: string; content: { title?: string | null }; trigger: unknown }): Old => { const t = r.trigger as { value?: number; date?: number | Date } | null; return { id: r.identifier, title: r.content.title ?? '', at: Number(t?.value ?? t?.date) }; };
/** Koliko Android sme da kasni sa buđenjem bez posebne dozvole. */
export const LATE = 15 * 60e3;
/** Podsetnik kome je vreme prošlo, a telefon ga još nije prikazao, ostaje zakazan dok god plan i dalje traži baš njega. Inače bi ga otvaranje aplikacije u tom minutu progutalo. */
export const overdue = (old: Old[], wanted: Planned[], now: number): string[] => { const ok = new Set(wanted.map(p => `${Math.floor(p.at / 60e3)} ${p.title}`)); return old.filter(o => o.at <= now && o.at > now - LATE && ok.has(`${Math.floor(o.at / 60e3)} ${o.title}`)).map(o => o.id); };
/** `since` daje isti plan gledan iz nešto ranijeg trenutka, za podsetnike koji kasne. */
export function reschedule(items: Planned[], later: number = SNOOZE.kasnije, since?: (then: Date) => Planned[]): Promise<void> {
  if (web()) return queue;
  queue = queue.then(async () => {
    const N = lib();
    const old = await N.getAllScheduledNotificationsAsync(); // proba i kraj fokusa ostaju, da ih izmena podešavanja ne otkaže
    const now = Date.now(), all = old.map(oldOf), late = since && all.some(o => o.at <= now && o.at > now - LATE) ? overdue(all, since(new Date(now - LATE)), now) : [], stay = [...KEPT, ...late];
    if (old.some(r => stay.includes(r.identifier))) await Promise.all(old.filter(r => !stay.includes(r.identifier)).map(r => N.cancelScheduledNotificationAsync(r.identifier))); else await N.cancelAllScheduledNotificationsAsync();
    // Na Androidu dugmad rade u pozadini, bez otvaranja aplikacije. Nazivi prate izabrani jezik.
    if (items.some(p => p.task)) { const b = (identifier: string, buttonTitle: string) => ({ identifier, buttonTitle, options: { opensAppToForeground: ios() } }), two = [b('zavrseno', tr('Završeno')), b('kasnije', later === 60 ? tr('Za 1 h') : tr`Za ${later} min`)]; await N.setNotificationCategoryAsync('obaveza', [...two, b('sutra', tr('Sutra'))]); await N.setNotificationCategoryAsync('ponavlja', [...two, ...(later === 60 ? [] : [b('sat', tr('Za 1 h'))])]); }
    let failed = 0; // jedno odbijeno obaveštenje ne sme da odnese i sva posle njega
    for (const p of nearest(items, MOST[ios() ? 'ios' : 'android'])) await N.scheduleNotificationAsync({
      content: { title: p.title, body: p.body, ...(p.url && { data: { url: p.url } }), ...(p.task && { categoryIdentifier: p.task.rep ? 'ponavlja' : 'obaveza', data: { url: 'pregled://obaveze', obaveza: p.task.id, dan: p.task.date, za: later } }) },
      trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: new Date(p.at), channelId: 'pregled' },
    }).catch(() => { failed++; });
    if (failed) console.warn('Nije zakazano obaveštenja:', failed);
  }).catch(e => console.warn('Obaveštenja nisu zakazana', e));
  return queue;
}

export type Pending = { count: number; next?: { title: string; at: number } };
/** Šta je zaista zakazano u telefonu, a ne šta bi trebalo da bude. */
export async function pending(): Promise<Pending> {
  if (web()) return { count: 0 };
  await queue;
  const list = (await lib().getAllScheduledNotificationsAsync()).filter(r => r.identifier !== TEST).flatMap(r => { const { at } = oldOf(r); return at > Date.now() ? [{ title: r.content.title ?? '', at }] : []; }).sort((a, b) => a.at - b.at);
  return { count: list.length, next: list[0] };
}
/** Zvuk na kraju fokusa ili pauze, i kad je aplikacija zatvorena. `null` ga otkazuje. */
export const focusEnd = (p: End): Promise<void> => ends(FOCUS_END, p);
/** Kad je post gotov. */
export const fastEnd = (p: End): Promise<void> => ends(FAST_END, p);
/** Tajmer na svom mestu, od 0 do 4. Više njih može da zvoni nezavisno. */
export const timerEnd = (slot: number, p: End): Promise<void> => ends(`${TIMER}-${slot}`, p);
/** Kraj koraka u rutini. */
export const stepEnd = (p: End): Promise<void> => ends(STEP_END, p);
/** Kraj odmora između serija. */
export const restEnd = (p: End): Promise<void> => ends(REST_END, p);
type End = { at: number; title: string; body: string } | null;
function ends(id: string, p: End): Promise<void> {
  if (web()) return queue;
  queue = queue.then(async () => {
    const N = lib(); await N.cancelScheduledNotificationAsync(id); if (!p) return;
    await N.setNotificationChannelAsync('pregled', { name: tr('Pregledi i podsetnici'), importance: N.AndroidImportance.HIGH });
    await N.scheduleNotificationAsync({ identifier: id, content: { title: p.title, body: p.body, data: { url: `pregled://${id}` } }, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: new Date(p.at), channelId: 'pregled' } });
  }).catch(e => console.warn('Kraj nije zakazan', e));
  return queue;
}
export const notifyAllowed = async (): Promise<boolean> => !web() && (await lib().getPermissionsAsync()).granted;
/** Proba stiže za deset sekundi, da stigne da se zaključa ekran. */
export async function testNotify(): Promise<void> {
  const N = lib();
  await N.scheduleNotificationAsync({ identifier: TEST, content: { title: tr('Podsetnici rade'), body: tr('Ovo je proba iz Pregleda.') }, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: new Date(Date.now() + 10e3), channelId: 'pregled' } });
}
