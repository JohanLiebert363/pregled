import assert from 'node:assert/strict';
import test from 'node:test';
import type { Client, Firm, Lead } from './posao.ts';
import { brief, chances, farJobs, chanceSum, offerText, profit, timeline, week, clash, dayJobs, type Doc, docHtml, due, fill, goodDay, invoiceFor, type Job, lateJobs, nextNumber, numbers, readBoss, readDay, readTime, type Shop, sum } from './poslovi.ts';

const now = new Date(2027, 0, 15, 10, 0), ago = (d: number) => new Date(now.getTime() - d * 864e5).toISOString();
const firm: Firm = { id: 'f', naziv: 'Moler', mejl: null, telefon: null, valuta: 'EUR' }, ana: Client = { id: 'a', firma_id: 'f', ime: 'Ana Perić', mejl: null, telefon: '0641234567', adresa: 'Glavna 1', beleska: null }, iva: Client = { ...ana, id: 'i', ime: 'Iva Ilić' };
const job = (p: Partial<Job>): Job => ({ id: 'j', firma_id: 'f', klijent_id: 'a', upit_id: null, naziv: 'Krečenje', dan: '2027-01-16', vreme: '09:00', minuta: 60, adresa: null, radnik: 'Marko', status: 'zakazan', cena: 100, trosak: null, beleska: null, poceto: null, gotovo: null, napravljeno: ago(1), ...p });
const doc = (p: Partial<Doc>): Doc => ({ id: 'd', firma_id: 'f', klijent_id: 'a', upit_id: null, posao_id: null, vrsta: 'ponuda', broj: '2027-0001', stavke: [{ opis: 'Rad', kolicina: 2, cena: 50 }], popust: 0, pdv: 0, iznos: 100, status: 'poslat', rok: '2027-01-20', napomena: null, poslato: ago(4), placeno: null, napravljeno: ago(4), ...p });
const lead = (p: Partial<Lead>): Lead => ({ id: 'u', firma_id: 'f', klijent_id: 'a', posao: 'Krečenje', poruka: null, izvor: 'telefon', faza: 'nov', vrednost: 300, razlog: null, podseti: null, podseti_sta: null, javljeno: null, zatvoreno: null, napravljeno: ago(2), ...p });
const shop = (p: Partial<Shop>): Shop => ({ firms: [firm], clients: [ana, iva], leads: [], jobs: [], docs: [], sent: [], ...p });
const keys = (s: Shop) => due(s, now).map(q => q.key), kinds = (s: Shop) => chances(s, now).map(q => q.kind);

test('raspored: po vremenu, zaostali i isti radnik na dva mesta', () => {
  const list = [job({ id: '1', vreme: null }), job({ id: '2', vreme: '12:00' }), job({ id: '3' }), job({ id: '4', status: 'otkazan' }), job({ id: '5', dan: '2027-01-10' }), job({ id: '6', dan: '2027-01-10', status: 'gotov' })];
  assert.deepEqual(dayJobs(list, '2027-01-16').map(j => j.id), ['3', '2', '1']); assert.deepEqual(lateJobs(list, '2027-01-15').map(j => j.id), ['5']);
  const at = (vreme: string, radnik = ' marko') => clash(list, { dan: '2027-01-16', vreme, minuta: 60, radnik })?.id;
  assert.deepEqual([at('09:30'), at('10:00'), at('08:00'), at('08:30'), at('09:30', 'Petar')], ['3', undefined, undefined, '3', undefined]);
  assert.equal(clash(list, { ...list[2] }), undefined);
});
test('ponuda i račun: obračun, broj i nacrt za gotov posao', () => {
  assert.deepEqual(sum({ stavke: [{ opis: 'a', kolicina: 3, cena: 33.33 }, { opis: 'b', kolicina: 0.5, cena: 10 }], popust: 10, pdv: 20 }), { base: 104.99, off: 10.5, tax: 18.9, all: 113.39 });
  assert.equal(nextNumber([doc({ broj: '2027-0009' }), doc({ broj: '2026-0100' }), doc({ broj: 'X1' }), doc({ vrsta: 'racun', broj: '2027-0050' })], 'f', 'ponuda', 2027), '2027-0010');
  const done = job({ status: 'gotov', upit_id: 'u' }), quote = doc({ upit_id: 'u', status: 'prihvacen', popust: 10 });
  assert.equal(invoiceFor(shop({ docs: [quote] }), done, now)?.iznos, 90); assert.equal(invoiceFor(shop({}), done, now)?.iznos, 100);
  assert.equal(invoiceFor(shop({}), { ...done, cena: null }, now), null); assert.equal(invoiceFor(shop({ docs: [doc({ vrsta: 'racun', posao_id: 'j' })] }), done, now), null);
  const n = numbers(shop({ docs: [doc({ vrsta: 'racun', rok: '2027-01-10' }), doc({ vrsta: 'racun', iznos: 40 }), doc({ vrsta: 'racun', status: 'placen', placeno: ago(3), iznos: 7 }), doc({})] }), '2027-01-15', now.getTime());
  assert.deepEqual([n.owed, n.late, n.paid], [{ EUR: 140 }, { EUR: 100 }, { EUR: 7 }]);
});
test('PDF ne pušta HTML iz podataka', () => {
  const h = docHtml(doc({ stavke: [{ opis: '<img src=x onerror=alert(1)>', kolicina: 1, cena: 12.5 }], napomena: '</div><script>' }), { ...firm, naziv: 'A & B' }, ana, '#E4F91C');
  assert.ok(!/<img|<script/.test(h)); assert.ok(h.includes('A &#38; B') && h.includes('12,50 EUR'));
});
test('automatika: šta je kad na redu', () => {
  assert.deepEqual(keys(shop({ jobs: [job({})] })), ['sutra']); assert.deepEqual(keys(shop({ jobs: [job({ dan: '2027-01-25' })] })), ['potvrda']);
  assert.deepEqual(keys(shop({ jobs: [job({ status: 'put', dan: '2027-01-15' })], leads: [lead({ klijent_id: 'i' })] })), ['put', 'hvala']);
  assert.deepEqual(keys(shop({ jobs: [job({ status: 'gotov', gotovo: ago(1) })] })), []); assert.deepEqual(keys(shop({ jobs: [job({ status: 'gotov', gotovo: ago(3) })] })), ['recenzija']);
  assert.deepEqual(keys(shop({ jobs: [job({ status: 'gotov', gotovo: ago(190) })] })), ['povratak']); assert.deepEqual(keys(shop({ jobs: [job({ status: 'gotov', gotovo: ago(190) })], leads: [lead({ faza: 'kontakt' })] })), []);
  assert.deepEqual(keys(shop({ docs: [doc({}), doc({ id: 'r', vrsta: 'racun', rok: '2027-01-10' })] })), ['naplata', 'ponuda']); assert.deepEqual(keys(shop({ docs: [doc({ poslato: ago(1) })] })), []);
});
test('automatika: isključeno, poslato, bez kontakta i sopstveni tekst', () => {
  const j = [job({})], off = (automatika: Firm['automatika']) => [{ ...firm, automatika }];
  assert.deepEqual(keys(shop({ jobs: j, firms: off({ sutra: { on: false } }) })), ['potvrda']); assert.deepEqual(keys(shop({ jobs: j, firms: off({ sutra: { on: false }, potvrda: { on: false } }) })), []);
  assert.deepEqual(keys(shop({ jobs: j, sent: [{ id: 's', firma_id: 'f', kljuc: 'sutra', meta: 'j', ishod: 'preskoceno', napravljeno: '' }] })), []); assert.deepEqual(keys(shop({ jobs: j, clients: [{ ...ana, telefon: null }] })), []);
  assert.equal(due(shop({ jobs: j, firms: off({ sutra: { tekst: '{ime}: {posao} {dan} {vreme}. {nepoznato}' } }) }), now)[0].text, 'Ana: Krečenje 16. januar u 09:00. {nepoznato}');
  assert.equal(fill('Termin {dan} {vreme}. {firma}', { dan: '1. maj', vreme: '', firma: 'X' }), 'Termin 1. maj. X');
});
test('prilike: svaki propušten korak jednom, a sklonjeno se ne vraća', () => {
  assert.deepEqual(kinds(shop({ leads: [lead({})] })), ['odgovor']); assert.deepEqual(kinds(shop({ leads: [lead({ faza: 'kontakt', javljeno: ago(2) })] })), ['bezponude']);
  assert.deepEqual(kinds(shop({ leads: [lead({ faza: 'dogovor' })] })), ['nezakazan']); assert.deepEqual(kinds(shop({ leads: [lead({ faza: 'dogovor' })], jobs: [job({ upit_id: 'u' })] })), []);
  assert.deepEqual(kinds(shop({ leads: [lead({ faza: 'izgubljen', zatvoreno: ago(20) })] })), ['izgubljen']); assert.deepEqual(kinds(shop({ leads: [lead({ faza: 'ponuda' })], docs: [doc({ upit_id: 'u' })] })), ['ponuda']);
  assert.deepEqual(kinds(shop({ jobs: [job({ status: 'gotov', gotovo: ago(20) })] })), ['nenaplacen', 'dodatno']); assert.deepEqual(kinds(shop({ jobs: [job({ status: 'gotov', gotovo: ago(200) })] })), ['povratak']);
  assert.deepEqual(kinds(shop({ leads: [lead({})], sent: [{ id: 's', firma_id: 'f', kljuc: 'prilika-odgovor', meta: 'u', ishod: 'preskoceno', napravljeno: ago(1) }] })), []);
});
test('ista poruka se ne nudi dva puta, a „Ne sada” traje mesec dana', () => {
  const sent = (kljuc: string, meta: string, ishod: 'poslato' | 'preskoceno', d: number) => [{ id: 's', firma_id: 'f', kljuc, meta, ishod, napravljeno: ago(d) }];
  assert.deepEqual(kinds(shop({ leads: [lead({})], sent: sent('hvala', 'u', 'poslato', 40) })), []); assert.deepEqual(kinds(shop({ leads: [lead({})], sent: sent('hvala', 'u', 'preskoceno', 1) })), ['odgovor']);
  assert.deepEqual(keys(shop({ docs: [doc({})], sent: sent('prilika-ponuda', 'd', 'poslato', 1) })), []); assert.deepEqual(keys(shop({ docs: [doc({})], sent: sent('ponuda', 'd', 'preskoceno', 40) })), []);
  assert.deepEqual(kinds(shop({ docs: [doc({})], sent: sent('prilika-ponuda', 'd', 'preskoceno', 5) })), []); assert.deepEqual(kinds(shop({ docs: [doc({})], sent: sent('prilika-ponuda', 'd', 'preskoceno', 31) })), ['ponuda']);
});
test('zatvoren upit, otkazan posao i račun po ponudi', () => {
  const quote = doc({ upit_id: 'u' }), lost = lead({ faza: 'izgubljen', zatvoreno: ago(1) });
  assert.deepEqual(keys(shop({ leads: [lost], docs: [quote] })), []); assert.deepEqual(kinds(shop({ leads: [lost], docs: [quote] })), []);
  assert.deepEqual(kinds(shop({ leads: [lead({ faza: 'dogovor' })], docs: [quote] })), ['nezakazan']);
  assert.deepEqual(kinds(shop({ leads: [lead({ faza: 'dogovor' })], jobs: [job({ upit_id: 'u', status: 'otkazan' })] })), ['nezakazan']);
  const done = job({ status: 'gotov', upit_id: 'u', gotovo: ago(1) }), bill = doc({ vrsta: 'racun', upit_id: 'u', status: 'placen' });
  assert.equal(invoiceFor(shop({ docs: [bill] }), done, now), null); assert.deepEqual(kinds(shop({ jobs: [done], docs: [bill] })), []);
  assert.deepEqual(farJobs([job({ id: 'b', dan: '2027-03-01' }), job({ id: 'a', dan: '2027-02-10' }), job({ id: 'c' }), job({ id: 'd', dan: '2027-03-01', status: 'otkazan' })], '2027-01-28').map(j => j.id), ['a', 'b']);
  assert.ok(docHtml(doc({}), firm, ana, '#fff').includes('20. januar 2027.'));
});
test('upravnik: prolaze samo postojeće oznake i ispravni podaci', () => {
  const s = shop({ jobs: [job({})], docs: [doc({ vrsta: 'racun' })] }), { text, tags } = brief(s, firm, 'račun za Ivu', now);
  assert.equal(tags.k[0].ime, 'Iva Ilić'); assert.ok(!text.includes('0641234567') && !text.includes('Glavna 1'));
  const read = (radnje: unknown[]) => { const r = readBoss('```json\n' + JSON.stringify({ odgovor: 'Evo.', radnje }) + '\n```', tags); return [r.acts.length, r.bad]; };
  assert.deepEqual(read([{ vrsta: 'automatika', kljuc: 'recenzija', ukljuceno: false }, { vrsta: 'status', posao: 'p1', status: 'gotov' }, { vrsta: 'placen', dokument: 'd1' }, { vrsta: 'racun', klijent: 'k1', stavke: [{ opis: 'Rad', cena: 50 }] }]), [4, 0]);
  assert.deepEqual(read([{ vrsta: 'automatika', kljuc: 'constructor', ukljuceno: true }, { vrsta: 'status', posao: 'p9', status: 'gotov' }, { vrsta: 'racun', klijent: 'k1', stavke: [{ opis: 'Rad', cena: -5 }] }, { vrsta: 'posao', klijent: 'k1', naziv: 'x', dan: '2027-02-30' }, { vrsta: 'obrisi' }]), [0, 5]);
  assert.deepEqual(readBoss('Samo tekst.', tags), { say: 'Samo tekst.', acts: [], bad: 0 }); assert.equal(readBoss('{"odgovor": "prese', tags).say, '');
});
test('datum i vreme iz polja', () => {
  assert.deepEqual(['15.1.', '14.1.', '3.2.2028', '30.2.', '2027-03-01', 'sutra'].map(q => readDay(q, now)), ['2027-01-15', '2028-01-14', '2028-02-03', null, '2027-03-01', null]);
  assert.deepEqual(['9', '9:30', '0930', '25', 'x'].map(readTime), ['09:00', '09:30', '09:30', null, null]); assert.equal(goodDay('2027-02-29'), false);
});
test('početna: traka po radniku, nedelja, zarada i zbir prilika', () => {
  const t = timeline([job({}), job({ id: '2', vreme: '18:30', minuta: 90, radnik: null }), job({ id: '3', radnik: 'Marko ', vreme: '07:00' }), job({ id: '4', vreme: null })], '2027-01-16');
  assert.deepEqual([t.from, t.to, t.rows.map(r => [r.name, r.bars.length])], [7, 20, [['Marko', 2], ['', 1]]]); assert.ok(Math.abs(t.rows[1].bars[0].at - 11.5 / 13) < 1e-9);
  const s = shop({ jobs: [job({ status: 'gotov', gotovo: ago(0) }), job({ id: '2', status: 'gotov', gotovo: ago(2), cena: 50 })] });
  assert.deepEqual(week(s, now, 'EUR'), [0, 0, 0, 0, 50, 0, 100]); assert.deepEqual([profit(job({ trosak: 30 })), profit(job({ cena: null }))], [70, null]);
  const c = chances(shop({ leads: [lead({})], docs: [doc({})] }), now); assert.deepEqual(chanceSum(c, [firm]), { EUR: 400 }); assert.ok(offerText(c.find(q => q.kind === 'ponuda')!, ana, firm).includes('2027-0001 od 100 EUR'));
});
