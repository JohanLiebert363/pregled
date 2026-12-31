// Šabloni: spisak obaveza koji se često ponavlja, na primer pakovanje za put, upiše se jednim dodirom. Ostaje na telefonu.
import { atTime, parseTask, type Task } from './brief.ts';

export type Template = { id: string; title: string; /** Svaki red je jedna obaveza, na primer „18:00 trening”. */ lines: string[] };
export const SABLONI = 'sabloni', MOST_TEMPLATES = 30, MOST_LINES = 25, LINE = 120, NAME = 60;
/** Koliko ih čuva plan Free. */
export const FREE_TEMPLATES = 1;
/** Primeri od kojih može da se krene. Tekst se prevodi pri prikazu. */
export const STARTERS: [string, string[]][] = [
  ['Pakovanje za put', ['Pasoš i lična karta', 'Punjač', 'Lekovi', 'Garderoba', 'Zatvori vodu i prozore']],
  ['Jutarnja rutina', ['Istezanje', 'Doručak', 'Pogledaj plan dana']],
  ['Čišćenje stana', ['Usisaj', 'Kupatilo', 'Kuhinja', 'Izbaci smeće']],
];
export const toLines = (text: string): string[] => text.split('\n').map(l => l.replace(/^\s*(?:[-•*]|\d+[.)](?=\s))\s*/, '').trim().slice(0, LINE)).filter(Boolean).slice(0, MOST_LINES);
/** Obaveze za izabrani dan. Dan i ponavljanje iz reda se ne gledaju, jer dan bira korisnik. */
export function tasksOf(t: Template, key: string): Omit<Task, 'id'>[] {
  const start = new Date(atTime(key, '00:00'));
  return t.lines.map(l => { const p = parseTask(l, start, key); return { title: p?.title ?? l, date: key, ...(p?.time && { time: p.time }), done: false }; });
}
export const saveTemplate = (list: Template[], t: Template): Template[] => (list.some(q => q.id === t.id) ? list.map(q => (q.id === t.id ? t : q)) : [...list, t].slice(0, MOST_TEMPLATES));
export const mayAdd = (list: Template[], plus: boolean) => list.length < (plus ? MOST_TEMPLATES : FREE_TEMPLATES);
