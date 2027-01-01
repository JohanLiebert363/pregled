// Pametne liste: sačuvan izbor obaveza koji se sam puni, na primer „brzo, bez vremena, ove nedelje”. Čista logika.
import { addDays, dayKey, type Task } from './brief.ts';
import { plain } from './assistant.ts';
import { tr } from './i18n.ts';
import { inTag } from './liste.ts';
import { repeating } from './repeat.ts';

export type When = 'kasni' | 'danas' | 'nedelja' | 'mesec';
export type Has = 'vreme' | 'bezvremena' | 'rok' | 'ponavlja' | 'jednom' | 'koraci' | 'mesto' | 'vazno';
export type Smart = { id: string; name: string; tag?: string; when?: When; /** Svaki uslov mora da važi. */ has?: Has[]; /** Najduže trajanje, u minutima. */ max?: number; /** Reč u nazivu ili detaljima. */ word?: string };
export type Smarts = { list: Smart[] };
export const PAMETNE = 'pametne', NO_SMARTS: Smarts = { list: [] }, MOST_SMART = 12;
export const WHEN: [When, string][] = [['kasni', 'Kasni'], ['danas', 'Do danas'], ['nedelja', 'Narednih 7 dana'], ['mesec', 'Narednih 30 dana']];
export const HAS: [Has, string][] = [['vazno', 'Važno'], ['vreme', 'Ima vreme'], ['bezvremena', 'Bez vremena'], ['rok', 'Ima rok'], ['ponavlja', 'Ponavlja se'], ['jednom', 'Ne ponavlja se'], ['koraci', 'Ima korake'], ['mesto', 'Ima mesto']];
export const MAXES = [10, 15, 30, 60];
/** Ova dva se međusobno isključuju. */
const OPPOSITE: Partial<Record<Has, Has>> = { vreme: 'bezvremena', bezvremena: 'vreme', ponavlja: 'jednom', jednom: 'ponavlja' };
export const flip = (l: Has[] | undefined, h: Has): Has[] | undefined => { const n = l?.includes(h) ? l.filter(q => q !== h) : [...(l ?? []).filter(q => q !== OPPOSITE[h]), h]; return n.length ? n : undefined; };
const again = (t: Task) => repeating(t) || !!t.posle;
const TEST: Record<Has, (t: Task) => boolean> = { vreme: t => !!t.time, bezvremena: t => !t.time, rok: t => !!t.rok, ponavlja: again, jednom: t => !again(t), koraci: t => !!t.steps?.length, mesto: t => !!t.place, vazno: t => (t.poeni ?? 0) >= 20 || !!t.uporno };
export function fits(t: Task, f: Smart, now: Date): boolean {
  const today = dayKey(now), until = f.when === 'danas' ? today : f.when === 'nedelja' ? dayKey(addDays(now, 6)) : f.when === 'mesec' ? dayKey(addDays(now, 29)) : '';
  if (t.done || (f.when === 'kasni' ? t.date >= today : until && t.date > until)) return false;
  return (!f.tag || inTag(t.title, f.tag)) && (f.has ?? []).every(h => TEST[h](t)) && (!f.max || (!!t.len && t.len <= f.max)) && (!f.word?.trim() || plain(`${t.title} ${t.info ?? ''} ${t.place ?? ''}`).includes(plain(f.word.trim())));
}
/** Od ponavljane ide samo prvi primerak. Spisak je već raširen po danima. */
export function smartList(tasks: Task[], f: Smart, now: Date): Task[] {
  const seen = new Set<string>();
  return tasks.filter(t => fits(t, f, now)).sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '99').localeCompare(b.time ?? '99')).filter(t => { const k = t.id.split('@')[0]; return !seen.has(k) && !!seen.add(k); });
}
/** Pravila jednim redom, ispod naziva. */
export const rules = (f: Smart): string => [f.tag && `#${f.tag}`, f.when && tr(WHEN.find(q => q[0] === f.when)![1]), ...(f.has ?? []).map(h => tr(HAS.find(q => q[0] === h)![1])), f.max && tr`Do ${f.max} min`, f.word?.trim() && `„${f.word.trim()}”`].filter(Boolean).join(', ') || tr('Sve otvoreno');
/** Gotove liste za početak. Nude se samo one koje još nisu dodate. */
export const READY: Omit<Smart, 'id'>[] = [{ name: 'Brzo', max: 15 }, { name: 'Zaostalo', when: 'kasni' }, { name: 'Važno ove nedelje', when: 'nedelja', has: ['vazno'] }, { name: 'Sa rokom', has: ['rok'] }, { name: 'Danas bez vremena', when: 'danas', has: ['bezvremena'] }];
export const addSmart = (v: Smarts, f: Omit<Smart, 'id'>, id: string): Smarts | null => (v.list.length >= MOST_SMART ? null : { list: [...v.list, { ...f, id }] });
export const putSmart = (v: Smarts, id: string, p: Partial<Smart>): Smarts => ({ list: v.list.map(q => (q.id === id ? { ...q, ...p } : q)) });
/** Spisak za slanje porukom. */
export const asText = (name: string, l: Task[], day: (k: string) => string): string => [name, ...l.map(t => `• ${t.title}, ${day(t.date)}${t.time ? ` ${t.time}` : ''}`)].join('\n');
