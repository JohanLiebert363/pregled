// Detalji uz obavezu i izvoz.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Task } from './brief.ts';
import { cleanInfo, firstLine, linksIn, MOST_INFO } from './detalji.ts';
import { setLang } from './i18n.ts';
import { type All, fold, outs, toCsv, toIcs } from './izvoz.ts';
import { csv, readMoved, ready, type Moved } from './selidba.ts';
import { print, weight } from './sinhro.ts';

const now = new Date(2027, 0, 4, 11, 20), t = (id: string, date: string, o: Partial<Task> = {}): Task => ({ id, title: `Obaveza ${id}`, date, done: false, ...o });
test('veze, mejlovi i telefoni iz teksta, a datumi i iznosi ne', () => {
  const l = linksIn('Vidi https://www.primer.rs/a?b=1, pa www.drugi.com. Zovi 064/123-45-67 ili +381 11 123 4567, piši na ana.a@firma.co.rs. Rok 05.01.2027, 120.000 din, kartica 4006381333931.');
  assert.deepEqual(l.map(q => q.url), ['https://www.primer.rs/a?b=1', 'https://www.drugi.com', 'mailto:ana.a@firma.co.rs', 'tel:0641234567', 'tel:+381111234567']); assert.equal(l[0].text, 'primer.rs/a?b=1');
  assert.deepEqual(linksIn('javascript:alert(1) https:// 10:30-12:00 02.03.2027 i 01.04.2027'), []); assert.equal(linksIn('https://a.rs https://a.rs').length, 1); assert.equal(firstLine('\n  \nPrvi\nDrugi'), 'Prvi'); assert.equal(cleanInfo('  \r\n '), undefined); assert.equal(cleanInfo('a'.repeat(5000))!.length, MOST_INFO);
});
test('najduži detalji staju u usklađivanje', () => { assert.ok(weight(t('a', '2027-01-04', { title: 'š'.repeat(200), info: 'š'.repeat(MOST_INFO), steps: Array.from({ length: 20 }, () => ({ t: 'š'.repeat(80) })) })) < 7800); assert.notEqual(print(t('a', '2027-01-04')), print(t('a', '2027-01-04', { info: 'x' }))); });
test('tabela: razdvajanje, decimale, navodnici i formule', () => {
  const s = toCsv(['Naziv', 'Iznos'], [['Hleb; "beli"\nsveži', 12.5], ['=1+1', -3], ['-popust', undefined]]); assert.equal(s, '\uFEFFNaziv;Iznos\r\n"Hleb; ""beli""\nsveži";12,5\r\n\'=1+1;-3\r\n\'-popust;\r\n'); assert.deepEqual(csv(s.slice(1))[1], ['Hleb; "beli"\nsveži', '12,5']);
  setLang('en'); assert.equal(toCsv(['A', 'B'], [['a,b', 1.5]]), '\uFEFFA,B\r\n"a,b",1.5\r\n'); setLang('sr');
});
test('kalendar se vraća isti kad se ponovo uveze', () => {
  const list = [t('1', '2027-01-05', { time: '23:45', title: 'Zubar, kontrola; plomba', info: 'Ulica 5\nponeti knjižicu', place: 'Beograd', remind: [60] }), t('2', '2027-01-06'), t('3', '2027-01-04', { every: [1, 4], time: '18:00', rep: { u: 'n', n: 2 }, skip: ['2027-01-18'] }), t('4', '2027-01-31', { rep: { u: 'm', n: 1 } }), t('5', '2027-01-04', { rep: { u: 'd', n: 3 } }), t('6', '2027-01-04', { done: true })], text = toIcs(list, now);
  assert.ok(text.split('\r\n').every(l => new TextEncoder().encode(l).length <= 75)); assert.match(text, /DTEND:20270106T001500/); assert.match(text, /DTEND;VALUE=DATE:20270107/); assert.match(text, /TRIGGER:-PT60M/);
  const back = ready(readMoved(text, now) as Moved, [], [], now, false).tasks; assert.equal(back.length, 5); const z = back.find(q => q.title.startsWith('Zubar'))!; assert.deepEqual([z.title, z.date, z.time, z.info], ['Zubar, kontrola; plomba', '2027-01-05', '23:45', 'Ulica 5\nponeti knjižicu']);
  const w = back.find(q => q.title === 'Obaveza 3')!; assert.deepEqual([[...w.every!].sort(), w.rep?.n, w.skip], [[1, 4], 2, ['2027-01-18']]); assert.deepEqual(back.find(q => q.title === 'Obaveza 5')!.rep, { u: 'd', n: 3 }); assert.equal(back.find(q => q.title === 'Obaveza 4')!.rep?.u, 'm');
  assert.equal(fold('š'.repeat(80)).replace(/\r\n /g, ''), 'š'.repeat(80));
});
test('izvoz nudi samo ono što postoji', () => {
  const v: All = { tasks: [t('1', '2027-01-05', { done: true })], spends: [{ id: 's', title: 'kafa', amount: 250, cur: 'RSD', date: '2027-01-04', cat: 'kafa' }], bills: [], habits: [{ title: 'Čitanje', days: ['2027-01-03', '2027-01-04'] }], notes: [{ id: 'z', text: 'Prva', at: 1 }, { id: 'y', text: 'Druga', at: 2 }], journal: { '2027-01-03': { m: 4, t: 'ok' } }, work: { list: [{ id: 'a', from: +new Date(2027, 0, 4, 8), to: +new Date(2027, 0, 4, 16), pause: 30 }], norm: 8 }, times: { list: [], spans: [] }, body: { list: [{ k: 'tezina', d: '2027-01-03', v: 72.4 }] } }, l = outs(v, now);
  assert.deepEqual(l.map(o => o.key), ['obaveze', 'troskovi', 'navike', 'beleske', 'dnevnik', 'radno', 'telo']); const get = (k: string) => l.find(o => o.key === k)!.make(); assert.match(get('radno'), /2027-01-04 08:00;2027-01-04 16:00;30;7,5/); assert.match(get('telo'), /2027-01-03;Težina;72,4;kg/); assert.equal(get('beleske').split('----------').length, 2); assert.match(get('dnevnik'), /Dobar;ok/); assert.equal(l[0].file, 'pregled-obaveze-2027-01-04.csv');
});
