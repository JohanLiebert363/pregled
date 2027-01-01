// Tabla: posao u tri kolone, čeka, radi se i gotovo. Čista logika, ostaje na telefonu.
export type Col = 0 | 1 | 2;
export const COLS: string[] = ['Čeka', 'Radi se', 'Gotovo#kolona'];
export type Note = { id: string; t: string; c: Col; /** Kad je stigla u gotovo. */ at?: number };
export type Board = { id: string; title: string; cards: Note[] };
export type Boards = { list: Board[] };
export const TABLA = 'tabla', NO_BOARDS: Boards = { list: [] }, MOST_CARDS = 200, MANY_DOING = 3;
const edit = (v: Boards, id: string, f: (b: Board) => Board): Boards => ({ list: v.list.map(b => (b.id === id ? f(b) : b)) });
/** Svaki red je jedna kartica. */
export const addCards = (v: Boards, id: string, text: string, c: Col, at: number): Boards => edit(v, id, b => ({ ...b, cards: [...b.cards, ...text.split('\n').map(t => t.trim()).filter(Boolean).map((t, i) => ({ id: `${at}-${i}`, t: (t[0].toUpperCase() + t.slice(1)).slice(0, 200), c, ...(c === 2 && { at }) }))].slice(0, MOST_CARDS) }));
/** Pomerena kartica ide na kraj nove kolone. */
export const moveCard = (v: Boards, id: string, card: string, c: Col, at: number): Boards => edit(v, id, b => { const q = b.cards.find(x => x.id === card); if (!q || q.c === c) return b; const { at: _, ...rest } = q; return { ...b, cards: [...b.cards.filter(x => x !== q), { ...rest, c, ...(c === 2 && { at }) }] }; });
export const dropCard = (v: Boards, id: string, card: string): Boards => edit(v, id, b => ({ ...b, cards: b.cards.filter(x => x.id !== card) }));
export const clearDone = (v: Boards, id: string): Boards => edit(v, id, b => ({ ...b, cards: b.cards.filter(x => x.c !== 2) }));
export const inCol = (b: Board, c: Col) => { const l = b.cards.filter(q => q.c === c); return c === 2 ? l.sort((x, y) => (y.at ?? 0) - (x.at ?? 0)) : l; };
export const ready = (b: Board) => (b.cards.length ? b.cards.filter(q => q.c === 2).length / b.cards.length : 0);
