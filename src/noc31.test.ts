// Crkveni kalendar i rođendani iz kontakata.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { plain } from './assistant.ts';
import { NO_BABY } from './beba.ts';
import { ahead, fasts, feasts, findFeast, foodOn, nextOf, on } from './crkva.ts';
import { type More, moreAnswer } from './recenice.ts';
import { known, readDay, readVcf, titleOf, toSpecial } from './vcf.ts';

const now = new Date(2027, 0, 4, 11, 20), day = (y: number, n: string) => feasts('istok', y).filter(f => f.name === n).map(f => f.date);
test('pravoslavni praznici 2026. i 2027.', () => {
  assert.deepEqual([day(2026, 'Uskrs'), day(2027, 'Uskrs'), day(2027, 'Cveti'), day(2027, 'Vrbica'), day(2027, 'Spasovdan'), day(2027, 'Duhovi'), day(2027, 'Bele poklade')], [['2026-04-12'], ['2027-05-02'], ['2027-04-25'], ['2027-04-24'], ['2027-06-10'], ['2027-06-20'], ['2027-03-14']]);
  // Božić 2027. je četvrtak: Oci su nedelja pre njega, Materice i Detinjci po nedelju ranije, i to u decembru.
  assert.deepEqual([day(2027, 'Oci'), day(2026, 'Materice'), day(2026, 'Detinjci')], [['2027-01-03'], ['2026-12-27'], ['2026-12-20']]); assert.equal(day(2027, 'Zadušnice').length, 4); for (const k of day(2027, 'Zadušnice')) assert.equal(new Date(`${k}T12:00:00`).getDay(), 6, k);
  assert.deepEqual(on('istok', '2027-12-19').map(f => f.name), ['Nikoljdan', 'Detinjci']); assert.equal(ahead('istok', now, 1)[0].name, 'Badnji dan'); assert.equal(nextOf('istok', 'Nikoljdan', new Date(2027, 11, 20))!.date, '2028-12-19');
});
test('katolički: Pepelnica, Uskrs, Telovo i Advent 2027.', () => { const g = (n: string) => feasts('zapad', 2027).find(f => f.name === n)!.date; assert.deepEqual(['Pepelnica', 'Uskrs', 'Uzašašće', 'Telovo', 'Prva nedelja Adventa', 'Četvrta nedelja Adventa'].map(g), ['2027-02-10', '2027-03-28', '2027-05-06', '2027-05-27', '2027-11-28', '2027-12-19']); });
test('postovi i trapave sedmice', () => {
  const k = (d: string) => { const f = foodOn('istok', d); return `${f.kind}${f.fish ? ' riba' : ''}`; };
  assert.deepEqual(['2027-01-06', '2027-01-07', '2027-01-08', '2027-01-15', '2027-01-18', '2027-01-20', '2027-01-21'].map(k), ['post', 'mrsno', 'mrsno', 'mrsno', 'post', 'post', 'mrsno']);
  assert.deepEqual(['2027-02-24', '2027-02-26', '2027-03-10', '2027-03-14', '2027-03-15', '2027-04-07', '2027-04-25', '2027-04-30', '2027-05-02', '2027-05-05', '2027-05-07', '2027-05-12', '2027-06-23', '2027-06-25', '2027-06-28', '2027-07-11', '2027-07-12'].map(k), ['mrsno', 'mrsno', 'bez mesa', 'bez mesa', 'post', 'post riba', 'post riba', 'post', 'mrsno', 'mrsno', 'mrsno', 'post', 'mrsno', 'mrsno', 'post', 'post', 'mrsno']);
  assert.deepEqual(['2027-08-14', '2027-08-19', '2027-08-28', '2027-09-11', '2027-09-27', '2027-11-28', '2027-12-04', '2027-12-31'].map(k), ['post', 'post riba', 'mrsno', 'post', 'post', 'post', 'post riba', 'post']); assert.equal(foodOn('istok', '2029-01-19').kind, 'mrsno');
  assert.deepEqual(fasts('istok', 2027).map(f => [f.from, f.to]), [['2027-03-15', '2027-05-01'], ['2027-06-28', '2027-07-11'], ['2027-08-14', '2027-08-27'], ['2027-11-28', '2028-01-06']]); for (let y = 2024; y < 2060; y++) for (const f of fasts('istok', y)) assert.ok(f.from <= f.to, `${y} ${f.name}`);
  assert.deepEqual(['2027-02-10', '2027-02-12', '2027-02-17', '2027-03-26', '2027-04-02'].map(d => foodOn('zapad', d).kind), ['post', 'bez mesa', 'mrsno', 'post', 'mrsno']);
});
test('pitanja o postu, prazniku i slavi', () => {
  const v = { church: { side: 'istok', slava: 'Nikoljdan' }, parties: { list: [] }, boards: { list: [] }, cur: 'RSD', leave: { land: null, days: 0, list: [] }, papers: { list: [] }, pets: { list: [] }, baby: NO_BABY, work: { list: [], norm: 8 }, loans: { list: [] }, savers: { list: [] }, home: { people: [], list: [] }, urgent: { people: [] } } as unknown as More, ask = (t: string, q = v) => moreAnswer(plain(t), q, now);
  assert.equal(ask('da li je danas posno?'), 'Danas: Posno, Božićni post.'); assert.equal(ask('kad je Đurđevdan?'), 'Đurđevdan: 6. maj 2027, za 122 dana.'); assert.match(ask('kad je slava?')!, /^Nikoljdan: 19\. decembar 2027/); assert.match(ask('kada je Vaskrs')!, /^Uskrs: 2\. maj 2027/);
  assert.equal(ask('šta sam postigao danas?'), null); assert.equal(ask('kad je sastanak?'), null); assert.equal(ask('da li je danas posno?', { ...v, church: { side: null } }), null); assert.equal(findFeast('zapad', 'kad je velika gospa', now)!.date, '2027-08-15');
});
const VCF = ['BEGIN:VCARD', 'VERSION:3.0', 'N:Anić;Ana;;;', 'FN:Ana Anić', 'BDAY:1998-03-12', 'END:VCARD', 'BEGIN:VCARD', 'VERSION:2.1', 'N;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=C4=90oki=C4=87;=C5=BDika;;;', 'FN;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=C5=BDika =C4=90=', 'oki=C4=87', 'BDAY:--0229', 'X-ANDROID-CUSTOM:vnd.android.cursor.item/contact_event;2015-06-20;1;;;;;;;;;;;;;', 'END:VCARD', 'BEGIN:VCARD', 'VERSION:3.0', 'FN:Bez Datuma', 'TEL:064', 'END:VCARD', 'BEGIN:VCARD', 'N:Savić;Sava;;;', 'item1.BDAY;VALUE=date:16040105', 'END:VCARD'].join('\r\n');
test('kontakti: stari i novi zapis, bez godine i godišnjica', () => {
  const l = readVcf(VCF)!; assert.deepEqual(l.map(f => [f.name, f.md, f.year, f.kind]), [['Ana Anić', '03-12', 1998, 'rodjendan'], ['Sava Savić', '01-05', undefined, 'rodjendan'], ['Žika Đokić', '02-29', undefined, 'rodjendan'], ['Žika Đokić', '06-20', 2015, 'godisnjica']]);
  assert.equal(readVcf('zdravo'), null); assert.deepEqual(readVcf('BEGIN:VCARD\nFN:X\nEND:VCARD'), []); assert.deepEqual(['2027-02-30', '1998', '19981301', '1998-03-12T00:00:00Z'].map(readDay), [null, null, null, { md: '03-12', year: 1998 }]);
  assert.equal(titleOf(l[0]), 'Rođendan: Ana Anić'); assert.ok(known(l[0], [{ id: '1', title: 'Rođendan Ane', md: '03-12', yearly: true }])); assert.ok(!known(l[0], [{ id: '1', title: 'Rođendan Marka', md: '03-12', yearly: true }])); assert.deepEqual(toSpecial(l[1]), { title: 'Rođendan: Sava Savić', md: '01-05', yearly: true });
});
