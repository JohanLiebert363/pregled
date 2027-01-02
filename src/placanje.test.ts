import assert from 'node:assert/strict';
import test from 'node:test';
import { generateKeyPairSync } from 'node:crypto';
import { type Bought, type Play, isToken, openPlay, readSub, settle, type Stored } from '../supabase/functions/placanje/play.ts';

const NOW = Date.parse('2026-12-30T12:00:00Z'), LATER = '2027-01-30T12:00:00Z', BEFORE = '2026-12-20T12:00:00Z';
const sub = (p: object = {}, item: object = {}) => ({ subscriptionState: 'SUBSCRIPTION_STATE_ACTIVE', acknowledgementState: 'ACKNOWLEDGEMENT_STATE_PENDING', externalAccountIdentifiers: { obfuscatedExternalAccountId: 'ana' }, lineItems: [{ productId: 'pregled_pro', expiryTime: LATER, autoRenewingPlan: { autoRenewEnabled: true }, ...item }], ...p });

test('kupovina: čita odgovor Google-a', () => {
  assert.deepEqual(readSub(sub(), NOW), { proizvod: 'pregled_pro', plan: 'pro', stanje: 'aktivna', istice: '2027-01-30T12:00:00.000Z', obnavlja: true, proba: false, vlasnik: 'ana', stari: null, potvrdjeno: false });
  const s = (state: string) => (readSub(sub({ subscriptionState: `SUBSCRIPTION_STATE_${state}` }), NOW) as Bought | null)?.stanje;
  assert.deepEqual(['CANCELED', 'IN_GRACE_PERIOD', 'ON_HOLD', 'PAUSED', 'EXPIRED', 'PENDING_PURCHASE_CANCELED', 'UNSPECIFIED', 'nesto', 'toString'].map(s), ['otkazana', 'odlozena', 'stala', 'pauza', 'istekla', undefined, undefined, undefined, undefined]);
  assert.equal(readSub(sub({ subscriptionState: 'SUBSCRIPTION_STATE_PENDING' }), NOW), 'ceka');
  assert.equal((readSub(sub({ testPurchase: {} }), NOW) as Bought).proba, true);
  assert.equal((readSub(sub({ externalAccountIdentifiers: undefined, outOfAppPurchaseContext: { expiredExternalAccountIdentifiers: { obfuscatedExternalAccountId: 'eva' } } }), NOW) as Bought).vlasnik, 'eva');
  for (const bad of [null, {}, [], 'x', sub({ lineItems: [] }), sub({}, { productId: 'tudji' }), sub({}, { productId: 'constructor' }), sub({}, { expiryTime: 'nikad' })]) assert.equal(readSub(bad as never, NOW), null);
});
test('kupovina: posle promene plana važi stavka koja nije istekla', () => {
  const two = (a: string, b: string) => (readSub(sub({ lineItems: [{ productId: 'pregled_business', expiryTime: a }, { productId: 'pregled_pro', expiryTime: b }] }), NOW) as Bought).plan;
  assert.equal(two(LATER, LATER), 'business'); assert.equal(two(BEFORE, LATER), 'pro'); assert.equal(two(BEFORE, '2026-12-01T00:00:00Z'), 'business');
});
test('kupovina: oznaka ne može da promeni adresu zahteva', () => {
  assert.equal(isToken('abcdefghijklmnopqrstuvwx.AO-J1Oz_x'), true);
  for (const bad of ['', 'kratko', '../../../../../../../../x', 'a'.repeat(1001), 'aaaaaaaaaaaaaaaaaaaaaaaa?x=1', 'aaaaaaaaaaaaaaaaaaaaaa:x', 5, null, {}]) assert.equal(isToken(bad), false);
});
test('kupovina: prijava kod Google-a potpisanim ključem, jednom za više pitanja', async () => {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 }), seen: string[] = [];
  const fake = (async (url: string, init: RequestInit) => {
    seen.push(`${init.method} ${url}`);
    if (url.startsWith('https://oauth2')) {
      const [h, c, s] = (init.body as URLSearchParams).get('assertion')!.split('.'), v = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', await crypto.subtle.importKey('spki', publicKey.export({ type: 'spki', format: 'der' }), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']), Buffer.from(s, 'base64url'), Buffer.from(`${h}.${c}`));
      assert.equal(v, true); assert.equal(JSON.parse(Buffer.from(c, 'base64url').toString()).iss, 'x@y.iam.gserviceaccount.com');
      return Response.json({ access_token: 'propusnica', expires_in: 3600 });
    }
    assert.equal((init.headers as Record<string, string>).authorization, 'Bearer propusnica');
    if (url.includes('nema')) return new Response('', { status: 404 });
    if (url.includes('kvar')) return new Response('', { status: 403 });
    return Response.json(url.endsWith(':acknowledge') ? {} : sub());
  }) as unknown as typeof fetch;
  const p = openPlay({ client_email: 'x@y.iam.gserviceaccount.com', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) as string }, fake, () => NOW);
  assert.equal((await p.get('oznaka') as Bought).plan, 'pro'); assert.equal(await p.get('nema'), null);
  await assert.rejects(p.get('kvar'), /Google Play 403$/); assert.equal(await p.confirm('oznaka', 'pregled_pro'), true);
  assert.equal(seen.filter(x => x.includes('oauth2')).length, 1);
  assert.equal(seen.at(-1), 'POST https://androidpublisher.googleapis.com/androidpublisher/v3/applications/rs.mrrobot.pregled/purchases/subscriptions/pregled_pro/tokens/oznaka:acknowledge');
});

const bought = (p: Partial<Bought> = {}): Bought => ({ proizvod: 'pregled_pro', plan: 'pro', stanje: 'aktivna', istice: LATER, obnavlja: true, proba: false, vlasnik: 'ana', stari: null, potvrdjeno: false, ...p });
const have = (p: Partial<Stored> = {}): Stored => ({ token: 'A', plan: 'pro', stanje: 'aktivna', istice: LATER, obnavlja: true, proba: false, ...p });
const run = async (google: Record<string, Bought | 'ceka'>, stored: Stored | null, token: string | null, answer = 'ok', earned = false) => {
  const log: string[] = [], play: Play = { get: async t => google[t] ?? null, confirm: async (t, p) => { log.push(`potvrdi ${t} ${p}`); return true; } };
  const r = await settle(play, { stored: async () => stored, save: async (t, b) => { log.push(`upiši ${t} ${b.plan} ${b.stanje}`); return b.stanje === 'istekla' ? 'ne-vazi' : answer; }, invite: async (t, spend) => { log.push(`${spend ? 'potroši' : 'sme'} ${t}`); return earned; } }, token, NOW);
  return [r.stanje, r.potvrdjeno, ...log];
};
test('kupovina: upis, potvrda i odbijanje', async () => {
  assert.deepEqual(await run({ B: bought() }, null, 'B'), ['ok', true, 'upiši B pro aktivna', 'potvrdi B pregled_pro']);
  assert.deepEqual(await run({ B: bought({ potvrdjeno: true }) }, null, 'B'), ['ok', true, 'upiši B pro aktivna']);
  assert.deepEqual(await run({ B: bought() }, null, 'B', 'tudje'), ['tudje', false, 'upiši B pro aktivna']); // tuđa kupovina se ne potvrđuje
  assert.deepEqual(await run({ B: 'ceka' }, null, 'B'), ['ceka', false]);
  assert.deepEqual(await run({}, null, 'lažna'), ['ne-vazi', false]);
  assert.deepEqual(await run({}, null, null), ['nema', false]);
});
test('kupovina: ponovna provera i zamena', async () => {
  assert.deepEqual(await run({ A: bought({ potvrdjeno: true }) }, have(), null), ['ok', true, 'upiši A pro aktivna']);
  assert.deepEqual(await run({}, have(), null), ['ne-vazi', false, 'upiši A pro istekla']); // Google je više nema
  assert.deepEqual(await run({ B: bought({ stari: 'A', plan: 'business', proizvod: 'pregled_business' }) }, have(), 'B'), ['ok', true, 'upiši B business aktivna', 'potvrdi B pregled_business']);
  assert.deepEqual(await run({ B: bought() }, have(), 'B'), ['ok', true, 'upiši A pro istekla', 'upiši B pro aktivna', 'potvrdi B pregled_pro']); // prvo se proveri stara
});
test('kupovina: popust za pozvane prijatelje samo onome ko ga je osvojio', async () => {
  const tags = (offerTags: unknown) => (readSub(sub({}, { offerDetails: { basePlanId: 'mesec', offerId: 'x', offerTags } }), NOW) as Bought).poziv;
  assert.equal(tags(['a', 'poziv']), true); assert.equal(tags(['a']), undefined); assert.equal(tags(undefined), undefined);
  const b = bought({ poziv: true });
  assert.deepEqual(await run({ B: b }, null, 'B'), ['bez-popusta', false, 'sme B']); // ne upisuje se i ne potvrđuje, pa Google vraća novac
  assert.deepEqual(await run({ B: b }, null, 'B', 'ok', true), ['ok', true, 'sme B', 'upiši B pro aktivna', 'potroši B', 'potvrdi B pregled_pro']);
  assert.deepEqual(await run({ B: b }, null, 'B', 'tudje', true), ['tudje', false, 'sme B', 'upiši B pro aktivna']); // tuđa kupovina ne troši popust
  assert.deepEqual(await run({ B: bought({ poziv: true, potvrdjeno: true }) }, null, 'B'), ['ok', true, 'upiši B pro aktivna', 'potroši B']); // plaćena ranije, prenosi se na nov nalog
});
