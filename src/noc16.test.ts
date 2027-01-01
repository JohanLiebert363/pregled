import assert from 'node:assert/strict';
import { test } from 'node:test';
import { waiting } from './alati.ts';
import { byUntil, daysTo, savePaper, tooShort } from './dokumenta.ts';
import { asText, empty, NO_URGENT, readPerson, sosOf } from './hitno.ts';
import { soon } from './rokovi.ts';
import { USUAL } from './dokumenta.ts';
import { WORDS } from './words.ts';
import { common, gap, offset, there, TOWNS } from './svet.ts';

const now = new Date(2027, 0, 4, 12);
test('dokumenta: redosled, podsetnici i Čeka te', () => {
  const v = savePaper(savePaper({ list: [] }, { id: 'a', title: 'Pasoš', until: '2027-02-10' }), { id: 'b', title: 'Viza', until: '2027-01-10' });
  assert.deepEqual(byUntil(v).map(p => p.id), ['b', 'a']); assert.equal(daysTo(v.list[0], now), 37); assert.equal(tooShort('2027-02-10', now), true); assert.equal(tooShort('2028-02-10', now), false); assert.equal(tooShort('2026-02-10', now), false);
  assert.deepEqual(soon({ papers: v }, now).map(q => [q.title, new Date(q.at).getMonth(), new Date(q.at).getDate()]), [['Pasoš', 0, 27], ['Pasoš', 1, 8], ['Viza', 0, 8]]); assert.equal(soon({ papers: v }, now, { dokumenta: false }).length, 0);
  const w = waiting({ decks: { decks: [] }, things: { list: [] }, fasts: { now: null, log: [] }, menu: { recipes: [], plan: {} }, papers: v } as unknown as Parameters<typeof waiting>[0], now); assert.deepEqual(w.filter(q => q.win === 'dokumenta').map(q => q.title), ['Viza']);
});
test('hitna kartica: osoba iz jedne rečenice', () => {
  assert.deepEqual(readPerson('ana 064 123-45-67'), { name: 'Ana', phone: '0641234567' }); assert.deepEqual(readPerson('+381 64 1234567 Mama'), { name: 'Mama', phone: '+381641234567' });
  for (const bad of ['', 'Ana', '064123456', 'Ana 12']) assert.equal(readPerson(bad), null); assert.equal(empty(NO_URGENT), true); assert.equal(sosOf(NO_URGENT, 'sr'), '194'); assert.equal(sosOf(NO_URGENT, 'de'), '112'); assert.equal(sosOf({ people: [], sos: '124' }, 'sr'), '124');
  assert.equal(asText({ blood: 'A+', allergy: ' ', people: [{ id: '1', name: 'Ana', phone: '064' }] }), 'Krvna grupa: A+\nAna: 064');
});
test('svet: letnje računanje, drugi dan i zajednički sati', () => {
  const zima = Date.UTC(2027, 0, 4, 20, 30), leto = Date.UTC(2027, 6, 4, 20, 30);
  assert.equal(offset('Europe/Belgrade', zima), 60); assert.equal(offset('Europe/Belgrade', leto), 120); assert.equal(offset('Mesec/Krater', zima), null);
  const t = there('Asia/Tokyo', zima, 60)!; assert.deepEqual([t.h, t.m, t.diff, t.day, t.awake], [5, 30, 480, 1, false]); assert.equal(there('America/New_York', Date.UTC(2027, 0, 4, 2), 60)!.day, -1); assert.equal(there('Asia/Kolkata', zima, 60)!.diff, 270);
  const ponoc = Date.UTC(2027, 0, 3, 23); assert.deepEqual(common(['America/New_York'], ponoc, 60), [{ from: 14, to: 22 }]); assert.deepEqual(common(['America/New_York', 'Asia/Tokyo'], ponoc, 60), []); assert.deepEqual(common(['Asia/Tokyo'], ponoc, 60), [{ from: 8, to: 14 }]);
  assert.equal(gap(270), '+4:30 h'); assert.equal(gap(-360), '-6 h'); assert.ok(TOWNS.every(q => offset(q.zone, zima) !== null)); assert.equal(new Set(TOWNS.map(q => q.zone)).size, TOWNS.length);
});
test('gradovi i vrste dokumenata imaju prevod', () => { for (const k of [...TOWNS.map(t => t.name), ...USUAL, 'Krvna grupa', 'Alergije', 'Lekovi', 'Bolesti', 'Ime']) assert.ok(WORDS.includes(`\n${k}|`), k); });
