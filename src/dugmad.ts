// Dugmad na podsetniku: „Završeno”, „Za 10 min” i „Sutra”, bez otvaranja aplikacije. Čista logika.
import { addDays, dayKey, type Task } from './brief.ts';
import { baseId, repeating, toggleTask } from './repeat.ts';

export const KASNIJE = 'kasnije', SNOOZE = { kasnije: 10, sat: 60 } as const;
/** `at` su odložena podsećanja po obavezi i danu. `seen` su već obrađeni dodiri: Android isti dodir ume da isporuči i pozadini i aplikaciji, pa i ponovo posle paljenja. */
export type Later = { at: Record<string, number>; seen: string[] };
export const NO_LATER: Later = { at: {}, seen: [] };
export type Press = { action: string; id: string; day: string; /** Kad je stiglo obaveštenje. */ stamp: string; /** Na koliko se odlaže, kad nije deset minuta. */ min?: number };
export const ACTIONS = ['zavrseno', 'kasnije', 'sat', 'sutra'];
export const keyOf = (id: string, day: string) => `${baseId(id)} ${day}`;
/** Šta je dodirnuto, ili `null` ako to nije dugme obaveze. */
export function pressOf(r: { actionIdentifier?: string; notification?: { date?: number; request?: { identifier?: string; content?: { data?: unknown } } } } | null): Press | null {
  const d = r?.notification?.request?.content?.data as { obaveza?: unknown; dan?: unknown; za?: unknown } | undefined, a = r?.actionIdentifier;
  return a && ACTIONS.includes(a) && typeof d?.obaveza === 'string' && typeof d.dan === 'string' ? { action: a, id: d.obaveza, day: d.dan, stamp: `${r!.notification!.request!.identifier ?? ''} ${Math.round(r!.notification!.date ?? 0)}`, ...(typeof d.za === 'number' && d.za > 0 && d.za <= 240 && { min: d.za }) } : null;
}
export const known = (v: Later, p: Press) => v.seen.includes(`${p.stamp} ${p.action}`);
export function later(v: Later, p: Press, now: Date): Later {
  if (known(v, p)) return v; const k = keyOf(p.id, p.day), at = Object.fromEntries(Object.entries(v.at).filter(([q, t]) => q !== k && t > now.getTime())), min = p.action === 'kasnije' && p.min ? p.min : SNOOZE[p.action as keyof typeof SNOOZE];
  return { at: min ? { ...at, [k]: now.getTime() + min * 6e4 } : at, seen: [...v.seen, `${p.stamp} ${p.action}`].slice(-40) };
}
/** Isti niz kad nema šta da se menja: obaveza je obrisana, već završena ili samo odložena za kasnije. */
export function pressed(tasks: Task[], p: Press, now: Date): Task[] {
  const t = tasks.find(q => q.id === baseId(p.id)), rep = !!t && repeating(t); if (!t || (rep ? t.doneOn?.includes(p.day) : t.done)) return tasks;
  if (p.action === 'zavrseno') return toggleTask(tasks, { ...t, id: p.id, date: rep ? p.day : t.date, done: false }, dayKey(now));
  return p.action === 'sutra' && !rep ? tasks.map(q => (q === t ? { ...q, date: dayKey(addDays(now, 1)) } : q)) : tasks;
}
