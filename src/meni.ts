// Recepti i meni za nedelju: od izabranih jela nastaje jedan spisak za kupovinu. Čista logika.
import { addDays, dayKey } from './brief.ts';

export type Recipe = { id: string; name: string; items: string[]; how?: string };
export type Menu = { recipes: Recipe[]; plan: Record<string, string[]> };
export const MENI = 'meni', NO_MENU: Menu = { recipes: [], plan: {} }, MOST_RECIPES = 300;
export const cleanItems = (text: string) => text.split(/\n|;|,(?!\d)/).map(s => s.replace(/^[\s•*-]+/, '').trim().slice(0, 100)).filter(Boolean).slice(0, 60);
export const saveRecipe = (v: Menu, r: Recipe): Menu => ({ ...v, recipes: v.recipes.some(q => q.id === r.id) ? v.recipes.map(q => (q.id === r.id ? r : q)) : [...v.recipes, r].slice(-MOST_RECIPES) });
export const dropRecipe = (v: Menu, id: string): Menu => ({ recipes: v.recipes.filter(r => r.id !== id), plan: Object.fromEntries(Object.entries(v.plan).map(([k, l]) => [k, l.filter(q => q !== id)] as const).filter(([, l]) => l.length)) });
/** Stari dani se usput brišu. */
export const putOn = (v: Menu, day: string, id: string, now: Date): Menu => { const old = dayKey(addDays(now, -30)), was = v.plan[day] ?? [], next = was.includes(id) ? was.filter(q => q !== id) : [...was, id]; return { ...v, plan: Object.fromEntries(Object.entries({ ...v.plan, [day]: next }).filter(([k, l]) => k >= old && l.length)) }; };
export const mealsFor = (v: Menu, day: string): Recipe[] => (v.plan[day] ?? []).flatMap(id => v.recipes.find(r => r.id === id) ?? []);
const AMOUNT = /^(\d+(?:[.,]\d+)?)\s*(kg|g|dkg|ml|dl|l)?\s+(.+)$/i, BIG: Record<string, [string, number]> = { kg: ['g', 1000], dkg: ['g', 10], g: ['g', 1], l: ['ml', 1000], dl: ['ml', 100], ml: ['ml', 1] };
const say = (n: number, u: string) => { const [v, w] = u && n >= 1000 ? [n / 1000, u === 'g' ? 'kg' : 'l'] : [n, u]; return `${String(Math.round(v * 100) / 100).replace('.', ',')}${w ? ` ${w}` : ''}`; };
/** „300 g brašna” i „0,5 kg brašna” su 800 g brašna. Ono bez količine ulazi jednom. */
export function basket(recipes: Recipe[]): string[] {
  const out = new Map<string, { name: string; u: string; n: number }>();
  for (const i of recipes.flatMap(r => r.items)) { const m = i.match(AMOUNT), [u, k] = m?.[2] ? BIG[m[2].toLowerCase()] : ['', 1], name = m ? m[3] : i, key = `${name.toLowerCase()}|${m ? u || '#' : ''}`, was = out.get(key), n = m ? +m[1].replace(',', '.') * k : 0; out.set(key, was ? { ...was, n: was.n + n } : { name, u, n }); }
  return [...out.values()].map(q => (q.n ? `${say(q.n, q.u)} ${q.name}` : q.name));
}
export const planned = (v: Menu, now: Date, days = 7): Recipe[] => Array.from({ length: days }, (_, i) => mealsFor(v, dayKey(addDays(now, i)))).flat();
