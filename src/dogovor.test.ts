import assert from 'node:assert/strict';
import { test } from 'node:test';
import { known, readPing, readPlan } from './dogovor.ts';

const now = new Date(2026, 11, 29, 18, 0); // utorak
const read = (text: string, more = {}) => { const p = readPlan({ app: 'WhatsApp', from: 'Ana', text, at: now.getTime(), ...more }, now); return p && [p.title, p.date.slice(5), p.time ?? '', p.sure]; };

test('dogovori iz poruka, na više jezika, bez obzira na jezik aplikacije', () => {
  for (const [text, want] of [
    ['date my house at 12', ['Date my house', '12-30', '12:00', true]],
    ['Hey babe, dinner tomorrow at 7 at my place', ['Dinner at my place', '12-30', '19:00', true]],
    ['Dinner tonight at 8', ['Dinner', '12-29', '20:00', true]],
    ['Dentist on Friday at 9:30 am', ['Dentist', '01-01', '09:30', true]],
    ['Let\'s meet on January 5 at 17:00', ['Let\'s meet', '01-05', '17:00', true]],
    ['Pick me up @ 9pm', ['Pick me up', '12-29', '21:00', true]],
    ['Vidimo se sutra u 18h kod mene', ['Vidimo se kod mene', '12-30', '18:00', true]],
    ['Ручак у суботу у 13:30', ['Ručak', '01-02', '13:30', true]],
    ['Dođi u pola 8', ['Dođi', '12-29', '19:30', true]],
    ['Treffen wir uns morgen um 15 Uhr', ['Treffen wir uns', '12-30', '15:00', true]],
    ['Találkozzunk holnap 18-kor', ['Találkozzunk', '12-30', '18:00', true]],
    ['Dođi za 2 sata', ['Dođi', '12-29', '20:00', true]],
  ] as const) assert.deepEqual(read(text), want, text);
});
test('nesigurno se samo predlaže', () => {
  assert.deepEqual(read('Dinner tomorrow at 7?'), ['Dinner', '12-30', '19:00', false]);
  assert.deepEqual(read('Majstor stiže sutra u 10h'), ['Majstor stiže', '12-30', '10:00', false]);
  assert.deepEqual(read('Večera kod mene u petak'), ['Večera kod mene', '01-01', '', false]);
  assert.deepEqual(read('Meeting at 15:00', { kind: 'mejl' }), ['Meeting', '12-30', '15:00', false], 'mejl bez dana');
});
test('ovo nije dogovor', () => {
  for (const t of ['ok', 'Imam 12 jabuka', 'I can\'t make it at 7', 'Ne mogu sutra u 8', 'Dinner was at 7 yesterday', 'Your code is 482913', 'Popust 50% samo sutra do 12h', 'Sutra', 'Kupi 2 hleba', 'Stižem za 5', 'We had coffee last night at 9', '', '\u200b'])
    assert.equal(read(t), null, t);
  assert.notEqual(read('Can\'t wait to see you tonight at 8'), null);
});
test('isti dogovor se ne upisuje dva puta', () => {
  const p = readPlan({ app: 'WhatsApp', from: 'Ana', text: 'date my house at 12', at: now.getTime() }, now)!;
  assert.equal(known([{ ...p, id: '1' }], p), true); assert.equal(known([{ ...p, id: '1', time: '13:00' }], p), false); assert.equal(p.note, 'Ana, WhatsApp'); assert.deepEqual(p.remind, [60]);
});

test('propušteni pozivi i pošiljke', () => {
  const ping = (text: string, from: string, kind: 'poruka' | 'poziv' = 'poziv') => { const p = readPing({ app: 'SMS', from, text, at: 1, kind }); return p && [p.kind, p.from, p.text]; };
  assert.deepEqual(ping('Missed call', 'Mama'), ['poziv', 'Mama', '']); assert.deepEqual(ping('Mama', 'Propušten poziv'), ['poziv', 'Mama', '']); assert.equal(ping('Govorna pošta', 'Mama'), null);
  assert.deepEqual(ping('Vaš paket stiže danas od 10 do 14h https://x.rs/1', 'D Express', 'poruka'), ['paket', 'D Express, SMS', 'Vaš paket stiže danas od 10 do 14h']);
  assert.equal(ping('Popust 20% na sve, besplatna isporuka', 'Shop', 'poruka'), null); assert.equal(ping('Vidimo se', 'Ana', 'poruka'), null);
});
