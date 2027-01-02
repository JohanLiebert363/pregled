import assert from 'node:assert/strict';
import test from 'node:test';
import { checkDue, mineOf, type Offer, pricesOf, readSubs, running, type Sub, subText } from './cene.ts';

const offer = (product: string, period: string, p: Partial<Offer> = {}): Offer => ({ product, promo: false, offer: `${product}-${period}`, phases: [{ price: '4,99 €', micros: 4990000, period }], ...p });
test('cene: mesec pa godina, bez akcija i tuđih proizvoda', () => {
  const free = { price: 'Besplatno', micros: 0, period: 'P1W' };
  const list = [offer('pregled_business', 'P1M'), offer('pregled_pro', 'P1Y'), offer('pregled_pro', 'P1M', { promo: true }), offer('pregled_pro', 'P1M', { phases: [free, offer('', 'P1M').phases[0]] }), offer('pregled_pro', 'P1M'), offer('pregled_pro', 'P1W'), offer('tudje', 'P1M')];
  assert.deepEqual(pricesOf(list).map(p => [p.plan, p.year, p.offer, p.text]), [['pro', false, 'pregled_pro-P1M', '4,99 €'], ['pro', true, 'pregled_pro-P1Y', '4,99 €'], ['business', false, 'pregled_business-P1M', '4,99 €']]);
  assert.deepEqual(pricesOf([]), []);
});
test('cene: plaćena kupovina ima prednost nad onom koja čeka', () => {
  const a = { token: 'a', products: ['pregled_pro'], paid: false }, b = { token: 'b', products: ['pregled_business'], paid: true };
  assert.equal(mineOf([a, b])?.token, 'b'); assert.equal(mineOf([a])?.token, 'a'); assert.equal(mineOf([{ token: 'c', products: ['drugo'], paid: true }]), null);
});
test('cene: stanje pretplate', () => {
  const s = (stanje: Sub['stanje'], obnavlja = true): Sub => ({ plan: 'pro', stanje, istice: '2027-01-30T12:00:00Z', obnavlja });
  assert.deepEqual(readSubs([s('aktivna')]), s('aktivna'));
  for (const bad of [null, [], {}, [{ plan: 'zlatni', stanje: 'aktivna', istice: '2027-01-30' }], [{ plan: 'pro', stanje: 'aktivna', istice: 'x' }]]) assert.equal(readSubs(bad), null);
  assert.deepEqual((['aktivna', 'odlozena', 'otkazana', 'stala', 'pauza', 'istekla'] as const).map(v => running(s(v))), [true, true, true, false, false, false]);
  assert.equal(subText(s('aktivna'), '30. januar')?.text, 'Obnavlja se: 30. januar'); assert.equal(subText(s('aktivna', false), 'x')?.text, 'Važi do: x');
  assert.equal(subText(s('stala'), 'x')?.bad, true); assert.equal(subText(s('istekla'), 'x'), null);
});
test('cene: kad se server ponovo pita', () => {
  const now = Date.parse('2026-12-30T12:00:00Z'), at = (h: number) => new Date(now + h * 3600e3).toISOString();
  assert.equal(checkDue(at(71), 0, now), false); assert.equal(checkDue(at(40), 0, now), true); assert.equal(checkDue(at(40), now - 3600e3, now), false);
  assert.equal(checkDue(at(-1), now - 3600e3, now), true); assert.equal(checkDue(at(-1), now - 30e3, now), false); assert.equal(checkDue(null, 0, now), false);
});
test('cene: popust za pozvane prijatelje samo uz oznaku, sa istom cenom posle njega', () => {
  const full = offer('', 'P1M').phases[0], half = { price: '2,49 €', micros: 2495000, period: 'P1M', times: 3 }, inv = (p: Partial<Offer> = {}) => offer('pregled_pro', 'P1M', { promo: true, offer: 'poziv', tags: ['poziv'], phases: [half, full], ...p });
  const got = (o: Offer) => pricesOf([offer('pregled_pro', 'P1M'), o])[0];
  assert.deepEqual(got(inv()).invite, { offer: 'poziv', text: '2,49 €', times: 3, off: 50 }); assert.equal(got(inv()).trial, undefined); assert.equal(got(inv()).offer, 'pregled_pro-P1M');
  for (const bad of [{ tags: [] }, { tags: undefined }, { product: 'pregled_business' }, { phases: [half, { ...full, micros: 9e6 }] }, { phases: [{ ...half, micros: 6e6 }, full] }, { phases: [{ ...half, times: 0 }, full] }, { phases: [{ ...half, period: 'P1Y' }, full] }, { phases: [half] }]) assert.equal(got(inv(bad)).invite, undefined, JSON.stringify(bad));
  const free = got(inv({ phases: [{ price: '0', micros: 0, period: 'P1W', times: 1 }, full] })); assert.equal(free.trial, undefined); assert.equal(free.invite, undefined); // osvojena ponuda se ne nudi svima kao proba
});
