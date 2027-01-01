// Uporedi cene: koje pakovanje je jeftinije po kilogramu, litru ili komadu. Čista logika.
import { readAmount } from './racuni.ts';

export type Pack = { /** Koliko ima, u kg, l ili komadima. */ n: number; unit: 'kg' | 'l' | 'kom'; price: number; text: string };
const UNITS: [RegExp, Pack['unit'], number][] = [[/^(?:kg|kilogram\w*|kil[aoe])$/, 'kg', 1], [/^(?:g|gr|gram\w*)$/, 'kg', 0.001], [/^(?:dkg|dag|deka)$/, 'kg', 0.01], [/^(?:l|lit\w*)$/, 'l', 1], [/^(?:ml|mililit\w*)$/, 'l', 0.001], [/^(?:dl|dec[iL]?\w*)$/, 'l', 0.1], [/^(?:cl)$/, 'l', 0.01], [/^(?:kom\w*|pcs|pieces?|stk|stuck|db|darab|roln\w*|kesic\w*|tablet\w*|rolls?|rollen)$/, 'kom', 1]];
const N = '(\\d+(?:[.,]\\d+)?)';
/** „500 g 250”, „6x0,33 l 420 din”, „10 kom 320”, „250 za 1,5 l”. */
export function readPack(text: string): Pack | null {
  const t = text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim(), m = [...t.matchAll(new RegExp(`(?:(\\d+)\\s*[x×*]\\s*)?${N}\\s*(\\p{L}+)`, 'gu'))].map(q => ({ q, u: UNITS.find(([rx]) => rx.test(q[3])) })).find(q => q.u); if (!m?.u) return null;
  const count = +(m.q[1] ?? 1), size = +m.q[2].replace(',', '.'), rest = `${t.slice(0, m.q.index)} ${t.slice(m.q.index + m.q[0].length)}`, a = rest.match(/\d[\d.,]*/)?.[0].replace(/[.,]$/, ''), price = a && readAmount(a), n = count * size * m.u[2]; if (!(n > 0) || !price) return null;
  const show = (x: number) => `${Math.round(x * 1000) / 1000}`.replace('.', ','); return { n, unit: m.u[1], price, text: `${count > 1 ? `${count} × ` : ''}${show(size)} ${m.q[3]}` };
}
export type Ranked = Pack & { i: number; per: number; best: boolean; /** Koliko je skuplje od najboljeg, u procentima. */ over: number; /** Koliko bi ista količina koštala manje. */ loss: number };
/** Redosled od najjeftinijeg, posebno za kilogram, litar i komad. */
export function ranked(l: Pack[]): { unit: Pack['unit']; list: Ranked[] }[] {
  return (['kg', 'l', 'kom'] as const).map(unit => { const g = l.map((p, i) => ({ ...p, i, per: p.price / p.n })).filter(p => p.unit === unit).sort((a, b) => a.per - b.per), low = g[0]?.per ?? 1; return { unit, list: g.map((p, i) => ({ ...p, best: g.length > 1 && (i === 0 || p.per - low < low * 1e-9), over: Math.round((p.per / low - 1) * 100), loss: p.price - low * p.n })) }; }).filter(g => g.list.length);
}
