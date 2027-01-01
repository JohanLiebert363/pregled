import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { readFileSync, readdirSync } from 'node:fs';
import { understand } from './assistant.ts';
import { dayKey, type Task } from './brief.ts';
import { setLang, words } from './i18n.ts';
import { cleanSteps, stepOn, stepsDone, stepsFor, toggleStep } from './koraci.ts';
import { expand, onlyDay, toggleTask } from './repeat.ts';
import { merge } from './sinhro.ts';
import { type Pile, search } from './trazi.ts';
import { counting, drink, glasses, lastWeek, NO_WATER, waterCommand } from './voda.ts';
import { matches, noteCommand, parts, pin, put, sorted, type Zapis } from './zapisi.ts';

afterEach(() => setLang('sr'));
const now = new Date(2026, 11, 31, 18, 0), D = '2026-12-31', T: Task = { id: '1', title: 'Spakuj se', date: D, done: false, steps: [{ t: 'Pasoš' }, { t: 'Punjač' }] };

test('beleške: upis, naslov, redosled i prazna', () => {
  let l: Zapis[] = put([], { id: 'a', text: '\n Kapija \n\n šifra 4512', at: 1 }); l = put(l, { id: 'b', text: 'Zavese', at: 2 });
  assert.deepEqual(parts(l[0].text), { title: 'Kapija', rest: 'šifra 4512' }); assert.deepEqual(sorted(l).map(z => z.id), ['b', 'a']);
  l = pin(l, 'a'); assert.deepEqual(sorted(l).map(z => z.id), ['a', 'b']); assert.equal(pin(l, 'a').some(z => 'pin' in z), false); assert.equal(pin(l, 'b').filter(z => z.pin).length, 2);
  assert.deepEqual(put(l, { id: 'b', text: '  ', at: 3 }).map(z => z.id), ['a']); assert.equal(put(l, { id: 'c', text: '', at: 3 }), l);
});
test('beleška i voda kroz asistenta', () => {
  const u = (s: string) => understand(s, now, D);
  for (const s of ['zapiši belešku šifra kapije 4512', 'Beleška: šifra kapije 4512', 'запиши белешку šifra kapije 4512', 'Dodaj belešku: šifra kapije 4512', 'note: šifra kapije 4512', 'add a note šifra kapije 4512', 'neue Notiz šifra kapije 4512', 'írj egy jegyzetet šifra kapije 4512']) assert.deepEqual(u(s), { id: 'beleska', text: 'šifra kapije 4512' }, s);
  assert.deepEqual(u('dodaj belešku'), { id: 'beleska', text: '' });
  for (const s of ['dodaj sutra u 18h trening', 'note that I like tea', 'kakve beleške imam']) assert.equal(noteCommand(s), null, s);
  const w: [string, number | null][] = [['popio sam čašu vode', 1], ['popila sam dve čaše vode', 2], ['popio sam 3 čaše vode', 3], ['popio sam pola litra vode', 2], ['popio sam litar vode', 4], ['popio sam 500 ml vode', 2], ['popio sam 1,5 l vode', 6], ['koliko sam vode popio danas', 0], ['nisam popio vodu', null], ['kupi vodu', null], ['popio sam kafu', null], ['I drank two glasses of water', 2], ['how much water have I drunk', 0], ['ich habe ein Glas Wasser getrunken', 1], ['ittam két pohár vizet', 2]];
  for (const [s, n] of w) assert.equal(waterCommand(s), n, s);
  assert.deepEqual(u('popio sam čašu vode'), { id: 'voda', n: 1 }); assert.equal(u('dodaj vodu na spisak')?.id, 'kupi');
});
test('koraci: običan i ponavljan dan', () => {
  let l = toggleStep([T], T, 1); assert.deepEqual([stepsDone(l[0]), stepOn(l[0], l[0].steps![1])], [1, true]); l = toggleStep(l, l[0], 1); assert.deepEqual(l, [T]); assert.equal(toggleStep([T], T, 9)[0], T);
  const R: Task = { ...T, every: [0, 1, 2, 3, 4, 5, 6] }, [a, b] = expand([R], now), on = toggleStep([R], a, 0), [a2, b2] = expand(on, now);
  assert.deepEqual([stepsDone(a2), stepsDone(b2)], [1, 0]); assert.equal(stepsDone(expand(toggleStep(on, b, 0), now)[1]), 1); assert.equal(toggleTask(on, a2, D)[0].steps, on[0].steps);
  const one = onlyDay(on, '1', b.date, { ...on[0], date: b.date }, 'n')[1]; assert.deepEqual(one.steps, T.steps); // sutrašnji primerak ne nasleđuje današnju kvačicu
  assert.deepEqual(stepsFor(on[0].steps, D), on[0].steps); assert.deepEqual(stepsFor(on[0].steps, ''), T.steps);
  assert.equal(cleanSteps([{ t: '  ' }]), undefined); assert.deepEqual(cleanSteps([{ t: ' a ', on: D }, { t: '' }]), [{ t: 'a', on: D }]); assert.equal(cleanSteps(Array.from({ length: 30 }, () => ({ t: 'x'.repeat(300) })))!.length, 20);
});
test('koraci putuju između telefona, a neispravni ne prolaze', () => {
  const row = (steps: unknown) => merge<Task>([], {}, 'obaveza', [{ vrsta: 'obaveza', id: '1', podaci: { title: 'A', date: D, done: false, steps }, obrisano: false, izmenjeno: '' }]).list.length;
  assert.deepEqual([row([{ t: 'x', on: D }]), row(undefined), row('x'), row([null]), row([{ t: 5 }]), row([{ t: 'x', on: 'juče' }])], [1, 1, 0, 0, 0, 0]);
});
test('voda: brojanje i granice', () => {
  let w = drink(NO_WATER, now, 1); w = drink(w, now, 2); assert.equal(glasses(w, now), 3); assert.equal(drink(NO_WATER, now, -1), NO_WATER); assert.equal(glasses(drink(w, now, 99), now), 30); assert.deepEqual(drink(w, now, -3).days, {});
  assert.deepEqual([counting(NO_WATER, now), counting(w, now), counting(w, new Date(2027, 0, 6)), counting(w, new Date(2027, 0, 7))], [false, true, true, false]);
  assert.deepEqual(lastWeek(w, now).map(d => d.n), [0, 0, 0, 0, 0, 0, 3]); assert.equal(glasses(w, new Date(2027, 0, 1)), 0); assert.deepEqual(Object.keys(drink(w, new Date(2028, 5, 1), 1).days), ['2028-06-01']);
});
test('pretraga kroz sve', () => {
  const at = new Date(2027, 0, 4, 10, 30).getTime();
  const p: Pile = { tasks: [{ ...T, title: 'Zubar', done: true }, { id: '2', title: 'Pozovi zubara', date: '2027-01-02', time: '09:00', done: false }, T], events: [{ id: 'e', title: 'ZUBAR', start: at, end: at, allDay: false }], notes: [{ id: 'n', text: 'Zubar Ana\ntelefon 064', at: 1 }], dates: [{ id: 'd', title: 'Rođendan Đorđa', md: '03-12', yearly: true }], shop: [{ id: 's', title: 'Četkica za zube', done: true }], bills: [{ id: 'b', title: 'Zubar rata', amount: 5000, cur: 'RSD', due: '2027-01-10', day: 10, every: 'mesec' }], spends: [{ id: 't', title: 'Zubar', amount: 3000, cur: 'RSD', date: D, cat: 'zdravlje' }], habits: [{ id: 'h', title: 'Zubni konac', days: [] }], journal: { [D]: { m: 4, t: 'Bio sam kod zubara' }, '2026-12-30': { m: 2 } } };
  const r = search(p, 'zubar'); assert.deepEqual(r.map(g => [g.kind, g.hits.map(h => h.id)]), [['obaveza', ['2', '1']], ['dogadjaj', ['e']], ['beleska', ['n']], ['racun', ['b']], ['trosak', ['t']], ['dnevnik', [D]]]);
  assert.deepEqual(r[0].hits.map(h => h.sub), ['2. januar, 09:00', 'Završeno, 31. decembar']); assert.equal(r[1].hits[0].sub, '4. januar, 10:30'); assert.equal(r[5].hits[0].sub, '31. decembar, dobar');
  assert.deepEqual([search(p, 'z'), search(p, 'xyz')], [[], []]); assert.equal(search(p, 'djordja')[0].hits[0].sub, '12. mart'); assert.equal(search(p, 'зубар').length, 6); assert.equal(search(p, 'punjac')[0].hits[0].id, '1'); assert.equal(search(p, 'ana 064')[0].kind, 'beleska');
  const many = search({ ...p, shop: Array.from({ length: 11 }, (_, i) => ({ id: `${i}`, title: `Mleko ${i}`, done: false })) }, 'mleko')[0]; assert.deepEqual([many.hits.length, many.more], [8, 3]); assert.equal(matches('abc', ' '), false);
});
test('svaki tekst na novim ekranima ima prevod', () => {
  const dir = new URL('./', import.meta.url), miss: string[] = [];
  for (const f of readdirSync(dir).filter(q => /^(ZapisSheet|VodaSheet|TraziSheet|TaskSheet|commands|trazi|ui)\.tsx?$/.test(q))) for (const m of readFileSync(new URL(f, dir), 'utf8').matchAll(/\btr(?:\('([^']+)'\)|`([^`]+)`)/g)) {
    if (m[2]?.includes('`')) continue; let n = 0; const k = m[1] ?? m[2].replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, () => `{${n++}}`); if (!words().has(k)) miss.push(`${f}: ${k}`); }
  assert.deepEqual(miss, []);
});
assert.equal(dayKey(now), D);
