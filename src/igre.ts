// Dve kratke igre za glavu: račun na vreme i pamćenje brojeva. Najbolji rezultati ostaju na telefonu.
export type Best = { racun: number; brojevi: number };
export const IGRE = 'igre', NO_BEST: Best = { racun: 0, brojevi: 0 }, SECONDS = 60, WAVE = 5;
type Rnd = () => number;
const int = (r: Rnd, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
export type Sum = { text: string; answer: number; options: number[] };
/** Svaki peti tačan odgovor diže talas. */
export const waveOf = (right: number) => Math.floor(right / WAVE) + 1;
export function sum(wave: number, r: Rnd = Math.random): Sum {
  const kind = wave < 2 ? '+' : wave < 3 ? '+-'[int(r, 0, 1)] : '+-×'[int(r, 0, 2)], top = Math.min(99, 9 + (wave - 1) * 12);
  let a = int(r, 2, top), b = int(r, 2, top); if (kind === '-' && b > a) [a, b] = [b, a]; if (kind === '×') { a = int(r, 2, Math.min(12, 5 + wave)); b = int(r, 2, 9); }
  const answer = kind === '+' ? a + b : kind === '-' ? a - b : a * b, options = new Set([answer]), near = kind === '×' ? [a, b, 10, 1, 2] : [1, 2, 10, 3, 9];
  while (options.size < 4) { const v = answer + near[int(r, 0, 4)] * (r() < 0.5 ? -1 : 1); if (v >= 0) options.add(v); }
  const list = [...options]; for (let i = 3; i > 0; i--) { const j = int(r, 0, i); [list[i], list[j]] = [list[j], list[i]]; }
  return { text: `${a} ${kind === '-' ? '−' : kind} ${b}`, answer, options: list };
}
/** Brže vredi više: od 10 poena za odmah do 4 posle tri sekunde, i više u kasnijim talasima. */
export const worthOf = (ms: number, wave: number) => Math.max(4, 10 - Math.floor(ms / 500)) + (wave - 1) * 2;
/** Bez nule na početku i bez iste cifre dvaput zaredom, da se lakše čita. */
export function digits(n: number, r: Rnd = Math.random): string { let s = `${int(r, 1, 9)}`; while (s.length < n) { const d = `${int(r, 0, 9)}`; if (d !== s.at(-1)) s += d; } return s; }
export const showFor = (n: number) => 900 + n * 450;
