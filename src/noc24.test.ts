import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NO_BABY } from './beba.ts';
import { barcode, barPath, byUse, checkDigit, code128, contactText, linkText, looksWrong, qr, QR_MAX, qrPath, wifiText } from './kodovi.ts';
import { type More, moreAnswer, quick } from './recenice.ts';
import type { Boards } from './tabla.ts';
import type { Parties } from './proslava.ts';
import { type Pile, search } from './trazi.ts';
import { plain } from './assistant.ts';
import { entries } from './upis.ts';
import { NO_LOG } from './trening.ts';

const now = new Date(2027, 0, 4, 11, 20), sum = (l: number[]) => l.reduce((a, b) => a + b, 0);
test('barkod bira pravu vrstu', () => {
  assert.equal(checkDigit('400638133393'), 1); const e = barcode('4006381 333931')!; assert.equal(e.kind, 'ean13'); assert.equal(sum(e.bars), 95); assert.equal(barcode('96385074')!.kind, 'ean8'); assert.equal(sum(barcode('96385074')!.bars), 67); assert.equal(sum(barcode('036000291452')!.bars), 95);
  assert.equal(barcode('4006381333932')!.kind, 'code128'); assert.ok(looksWrong('4006381333932')); assert.ok(!looksWrong('4006381333931')); assert.ok(!looksWrong('12345'));
  assert.equal(barcode(''), null); assert.equal(barcode('čćž'), null); assert.equal(barcode('x'.repeat(49)), null); const p = barPath([1, 1, 2]); assert.equal(p.w, 4); assert.equal(p.d, 'M0 0h1v1h-1zM2 0h2v1h-2z');
});
test('Code 128: parne cifre idu po dve', () => { assert.deepEqual(code128('1234'), [105, 12, 34, (105 + 12 + 68) % 103, 106]); assert.deepEqual(code128('A1').slice(0, 3), [104, 33, 17]); for (const t of ['12345', 'A1234567B', '00', '7', '12a345678']) { const b = barcode(t)!.bars; assert.equal(sum(b) % 11, 2, t); } });
// Svaki oblik koda je pre upisa u aplikaciju pročitan nezavisnim čitačem (zxing): 14 barkodova i 30 QR kodova.
test('QR kod: veličina, uglovi i granica', () => {
  for (const [n, size] of [[1, 21], [14, 21], [15, 25], [106, 41], [213, 57], [QR_MAX, 97]]) { const m = qr('x'.repeat(n))!; assert.equal(m.length, size, String(n)); assert.ok(m[0][0] && m[3][3] && !m[1][1] && m[0][size - 1] && m[size - 1][0] && m[size - 8][8]); }
  assert.equal(qr(''), null); assert.equal(qr('x'.repeat(QR_MAX + 1)), null); assert.equal(qr('\ud83d'), null); assert.equal(qrPath([[true, true], [false, true]]), 'M0 0h2v1h-2zM1 1h1v1h-1z');
});
test('tekstovi za kod', () => { assert.equal(wifiText(' Kuća ', 'a;b\\c'), 'WIFI:T:WPA;S:Kuća;P:a\\;b\\\\c;;'); assert.equal(wifiText('Kafe', ''), 'WIFI:T:nopass;S:Kafe;;'); assert.match(contactText('Ana, Mira', '064'), /FN:Ana\\, Mira\nTEL:064\nEND/); assert.equal(linkText('example.com/a'), 'https://example.com/a'); assert.equal(linkText('zdravo svima'), 'zdravo svima'); assert.equal(linkText('https://a.rs'), 'https://a.rs'); });
test('poslednje korišćena kartica je prva', () => assert.deepEqual(byUse({ list: [{ id: '1', name: 'B', code: '1', c: 0 }, { id: '2', name: 'A', code: '1', c: 0 }, { id: '3', name: 'Z', code: '1', c: 0, used: 5 }] }).map(c => c.name), ['Z', 'A', 'B']));

const boards: Boards = { list: [{ id: 'k', title: 'Kupatilo', cards: [{ id: '1', t: 'Nađi majstora', c: 1 }, { id: '2', t: 'Izaberi pločice', c: 0 }] }] }, parties: Parties = { list: [{ id: 's', title: 'Slava', kind: 'slava', date: '2027-01-20', jobs: [], costs: [{ id: 'a', t: 'Torta', sum: 5000 }], guests: [{ id: '1', name: 'Ana', n: 1, s: 'pozvan' }, { id: '2', name: 'Petrovići', n: 4, s: 'dolazi' }] }] };
const more = { leave: { land: null, days: 0, list: [] }, papers: { list: [] }, pets: { list: [] }, baby: NO_BABY, work: { list: [], norm: 8 }, loans: { list: [] }, savers: { list: [] }, home: { people: [], list: [] }, urgent: { people: [] }, boards, parties, cur: 'RSD' } as unknown as More, ask = (q: string) => moreAnswer(plain(q), more, now);
test('pitanja o proslavi i tabli', () => {
  assert.equal(ask('ko dolazi na slavu?'), 'Slava: dolazi 4 osobe, čeka se 1.'); assert.equal(ask('koliko gostiju dolazi?'), 'Slava: dolazi 4 osobe, čeka se 1.'); assert.equal(ask('ko još nije odgovorio za slavu?'), 'Slava: čeka se odgovor od: Ana.'); assert.match(ask('koliko košta slava?')!, /Slava: 5\.000 RSD/);
  assert.equal(ask('šta je na tabli kupatilo?'), 'Kupatilo: radi se Nađi majstora. Sledeće: Izaberi pločice.'); for (const q of ['koliko sam potrošio ovog meseca?', 'šta imam danas?', 'ko mi duguje?', 'kakvo je vreme?']) assert.equal(ask(q), null, q);
});
test('upis na tablu i za goste', () => {
  const k = { boards: boards.list, parties: parties.list };
  assert.deepEqual(quick('na tablu kupatilo: kupi lepak', k), { kind: 'tabla', id: 'k', t: 'kupi lepak' }); assert.deepEqual(quick('Ana i Marko dolaze na slavu', k), { kind: 'gost', id: 's', l: [{ name: 'Ana', n: 1 }, { name: 'Marko', n: 1 }], s: 'dolazi' }); assert.deepEqual(quick('Ana ne dolazi na slavu', k), { kind: 'gost', id: 's', l: [{ name: 'Ana', n: 1 }], s: 'ne' });
  for (const t of ['kupatilo: kupi lepak', 'na tablu garaža: nešto', 'Ana dolazi na ručak', 'Ana dolazi na slavu u 17h', 'majstor dolazi sutra']) assert.equal(quick(t, k), null, t); assert.deepEqual(entries('Ana dolazi na slavu', now, '2027-01-04', { goals: [], log: NO_LOG, counters: [], ...k })?.map(e => e.kind), ['gost']);
});
test('pretraga vidi tablu, goste i klub kartice', () => { const p = { tasks: [], events: [], notes: [], dates: [], shop: [], bills: [], spends: [], habits: [], journal: {}, boards, parties, clubs: { list: [{ id: '1', name: 'Apoteka', code: '123', c: 0 }] } } as unknown as Pile; assert.deepEqual(search(p, 'plocice').map(g => g.kind), ['tabla']); assert.deepEqual(search(p, 'petrovici').map(g => [g.kind, g.hits[0].sub]), [['proslava', 'Slava']]); assert.equal(search(p, 'apoteka')[0].kind, 'klub'); });
