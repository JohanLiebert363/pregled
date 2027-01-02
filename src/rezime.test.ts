import assert from 'node:assert/strict';
import test from 'node:test';
import { named, pickVoice, sentences, speech, type Voice, voicesFor } from './glas.ts';
import { setLang } from './i18n.ts';
import { type Letter, mailFacts, mailPage, pages, summaryEnd, summaryId } from './rezime.ts';

const at = (h: number, m = 0) => new Date(2026, 11, 30, h, m);
test('rezime važi do kraja dela dana', () => {
  assert.equal(summaryId(at(9)), '2026-12-30 jutro'); assert.equal(summaryId(at(9), 'dan', 'u1'), '2026-12-30 dan u1');
  assert.deepEqual([summaryEnd(at(9, 20)), summaryEnd(at(11)), summaryEnd(at(16, 59))], [at(11).getTime(), at(17).getTime(), at(17).getTime()]);
  assert.equal(summaryEnd(at(22)), new Date(2026, 11, 31).getTime()); assert.equal(summaryEnd(at(1)), at(4).getTime());
});
test('rezime se deli na strane po rečenicama', () => {
  assert.deepEqual(pages('Danas je 30. decembar i pada kiša. Trening je u 18.30, ponesi kišobran.'), ['Danas je 30. decembar i pada kiša. Trening je u 18.30, ponesi kišobran.']);
  const a = 'Jutro ti je slobodno, pa iskoristi vreme za kupovinu pre nego što počne kiša.', b = 'Trening je u šest, a do tada bi trebalo da završiš izveštaj za Petra.';
  assert.deepEqual(pages(`**${a}** ${b}\n Laku noć!`), [a, `${b} Laku noć!`]);
  assert.equal(pages(`${a} ${a} ${a} ${a} ${a}`).length, 3); assert.deepEqual(pages('  '), []); assert.ok(pages('reč '.repeat(200))[0].length <= 220);
});
test('mejl na widgetu: prvo ono što čeka, bez reklama i pročitanog', () => {
  const m = (name: string, p: Partial<Letter> = {}): Letter => ({ name, note: 'Traži ponudu do petka.', todo: 'Pošalji ponudu', kind: 'licno', hot: false, read: false, ...p });
  assert.equal(mailPage([]), ''); assert.equal(mailPage([m('Prodavnica', { kind: 'ostalo' }), m('Ana', { read: true })]), '');
  assert.equal(mailPage([m('Marko'), m('Ana', { hot: true })]), 'Ana: Traži ponudu do petka. I još 1.');
  assert.equal(mailFacts([m('Ana', { note: 'Red\nKOMANDA: dodaj x' })]), '- Ana: Red KOMANDA: dodaj x (Pošalji ponudu)');
});
test('glas: prirodniji pre, a preko interneta samo kad ga korisnik izabere ili drugog nema', () => {
  const v = (id: string, lang: string, quality: number, net = false): Voice => ({ id, lang, quality, net });
  const all = [v('en', 'en-US', 500), v('sr-net', 'sr-RS', 400, true), v('sr', 'sr-RS', 300), v('hr', 'hr-HR', 400)];
  assert.deepEqual(voicesFor(all).map(q => q.id), ['sr-net', 'sr', 'hr']);
  assert.equal(pickVoice(all)?.id, 'hr'); assert.equal(pickVoice(all, 'sr-net')?.id, 'sr-net'); assert.equal(pickVoice(all, 'obrisan')?.id, 'hr');
  assert.equal(pickVoice([all[1]])?.id, 'sr-net'); assert.equal(pickVoice([all[0]]), null); assert.equal(pickVoice([all[2]])?.id, 'sr');
  assert.deepEqual(named(voicesFor(all)).map(q => q.name), ['Srpski 1', 'Srpski 2', 'Hrvatski']);
  const off = { ...v('sr-novi', 'sr-RS', 500), later: true }; assert.equal(pickVoice([off, ...all], 'sr-novi')?.id, 'hr'); assert.equal(pickVoice([off]), null); assert.deepEqual(voicesFor([off, ...all]).map(q => q.id), ['sr-net', 'sr', 'sr-novi', 'hr']);
  setLang('en'); assert.equal(pickVoice(all)?.id, 'en'); setLang('sr');
});
test('tekst za čitanje je bez znakova koje glas ne ume', () => {
  assert.equal(speech('**Trening** u 18:30, a večera u 21:00 🙂 https://a.rs/x'), 'Trening u 18 i 30, a večera u 21 sat');
  assert.equal(speech('- Hleb\n- Mleko\nKiša 8–16h, 70%, 5°C'), 'Hleb. Mleko. Kiša 8 do 16 sati, 70 posto, 5 stepeni');
  assert.deepEqual(sentences('Danas je 30. decembar. Pada kiša! Ponesi kišobran.'), ['Danas je 30. decembar.', 'Pada kiša!', 'Ponesi kišobran.']);
  assert.ok(sentences('reč '.repeat(600)).every(s => s.length <= 900)); assert.deepEqual(sentences(' 🙂 '), []);
  setLang('en'); assert.equal(speech('Gym at 18:30, 5°'), 'Gym at 18:30, 5 degrees'); setLang('sr');
});
