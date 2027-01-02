// Moj dan: tri najvažnije stvari, krugovi i biljka koja raste od svake kvačice. Ostaje na telefonu.
import { addDays, dayKey, type Task } from './brief.ts';
import { tr } from './i18n.ts';
import { dueOn, type Habit } from './navike.ts';

export const DANAS = 'danas', BASTA = 'basta', MOST_TOP = 3;
/** `top` su obaveze izabrane za taj dan. `easy` je dan kad su ciljevi upola manji. */
export type Today = { day: string; top: string[]; easy: string; /** Dnevni ciljevi: minuti fokusa i sati sna. */ goals: { fokus: number; san: number } };
export const FRESH: Today = { day: '', top: [], easy: '', goals: { fokus: 25, san: 8 } };
export const topOf = (t: Today, tasks: Task[], key: string): Task[] => (t.day !== key ? [] : t.top.flatMap(id => tasks.find(q => q.id === id) ?? []));
/** Četvrta se ne dodaje. Ono što je u međuvremenu obrisano ne zauzima mesto. */
export function pickTop(t: Today, id: string, key: string, tasks: Task[]): Today {
  const now = topOf(t, tasks, key).map(q => q.id), top = now.includes(id) ? now.filter(q => q !== id) : now.length < MOST_TOP ? [...now, id] : now;
  return { ...t, day: key, top };
}
export const setEasy = (t: Today, key: string): Today => ({ ...t, easy: t.easy === key ? '' : key });

export type RingId = 'obaveze' | 'voda' | 'fokus' | 'san' | 'koraci';
export type Ring = { id: RingId; n: number; goal: number; part: number };
export type Facts = { done: number; all: number; water: number; waterGoal: number; focus: number; /** null kad nije povezano ili nema podatka. */ sleep: number | null; steps: number | null; stepsGoal: number };
export function ringsOf(f: Facts, t: Today, key: string): Ring[] {
  const half = t.easy === key ? 0.5 : 1, goal = (n: number) => Math.max(1, Math.ceil(n * half)), ring = (id: RingId, n: number, g: number): Ring => ({ id, n, goal: g, part: Math.min(1, n / g) });
  return [
    ...(f.all ? [ring('obaveze', f.done, goal(f.all))] : []), ring('voda', f.water, goal(f.waterGoal)), ring('fokus', f.focus, goal(t.goals.fokus)),
    ...(f.sleep === null ? [] : [ring('san', Math.round(f.sleep / 6) / 10, t.goals.san)]), // za san nema lakšeg dana
    ...(f.steps === null ? [] : [ring('koraci', f.steps, goal(f.stepsGoal))]),
  ];
}
export const closed = (r: Ring[]) => r.filter(q => q.part >= 1).length;
export const RING: Record<RingId, string> = { obaveze: 'Obaveze', voda: 'Voda', fokus: 'Fokus', san: 'San', koraci: 'Koraci' };

/** Kvačice po danima. Prošli dani se ne menjaju kad se obaveza ili navika obriše, pa biljka ne može da se smanji. */
export type Garden = { days: Record<string, number> };
export const SEED: Garden = { days: {} };
export const BLOOM = 12, STAGES = 6;
export const FLOWERS = ['Tratinčica', 'Lala', 'Suncokret', 'Lavanda', 'Ruža'] as const;
/** Vraća isti objekat kad se ništa nije promenilo. */
export function water(g: Garden, now: Date, done: number, habits: Habit[]): Garden {
  const k = dayKey(now), n = done + habits.filter(h => h.days.includes(k)).length; if (n === (g.days[k] ?? 0)) return g;
  const { [k]: _, ...rest } = g.days; return { days: n ? { ...rest, [k]: n } : rest };
}
export const ticks = (g: Garden) => Object.values(g.days).reduce((a, b) => a + b, 0);
export type Plant = { kind: number; /** 0 je seme, a 5 cvet u punom sjaju. */ stage: number; /** Kvačica do sledećeg cveta. */ left: number; part: number; grown: number };
export function plantOf(g: Garden): Plant { const n = ticks(g), at = n % BLOOM, grown = Math.floor(n / BLOOM); return { kind: grown % FLOWERS.length, stage: Math.floor((at / BLOOM) * STAGES), left: BLOOM - at, part: at / BLOOM, grown }; }
export const STAGE = ['Seme čeka prvu kvačicu.', 'Nikla je prva stabljika.', 'Dobila je prve listove.', 'Raste i jača.', 'Pojavio se pupoljak.', 'Samo što nije procvetala.'];
export const stageText = (p: Plant) => tr(STAGE[p.stage]);

/** Medalja za dan kad su sve navike obeležene. Od ponedeljka. Navike sa ciljem nedeljno se ne traže svaki dan. */
export function medals(habits: Habit[], now: Date): { key: string; on: boolean; ahead: boolean }[] {
  const daily = habits.filter(h => !h.goal || h.goal > 6), today = dayKey(now);
  return Array.from({ length: 7 }, (_, i) => { const key = dayKey(addDays(now, i - ((now.getDay() + 6) % 7))); return { key, on: daily.length > 0 && daily.every(h => h.days.includes(key) || !dueOn(h, key)) && daily.some(h => h.days.includes(key)), ahead: key > today }; });
}
