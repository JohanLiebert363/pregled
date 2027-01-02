// Provera kupovine kod Google-a. Bez Deno poziva, pa se testira i na računaru.
export const APP = 'rs.mrrobot.pregled';
const PLANS: Record<string, 'pro' | 'business'> = { pregled_pro: 'pro', pregled_business: 'business' };
const STATES: Record<string, string> = { ACTIVE: 'aktivna', IN_GRACE_PERIOD: 'odlozena', CANCELED: 'otkazana', ON_HOLD: 'stala', PAUSED: 'pauza', EXPIRED: 'istekla' };
const GOOD = ['aktivna', 'odlozena', 'otkazana'];

export type Bought = { proizvod: string; plan: 'pro' | 'business'; stanje: string; istice: string; obnavlja: boolean; proba: boolean; /** Nalog za koji je kupljeno. */ vlasnik: string | null; /** Kupovina koju ova zamenjuje. */ stari: string | null; potvrdjeno: boolean; /** Kupljeno uz popust za pozvane prijatelje. */ poziv?: boolean };
/** Oznaka te ponude u Play Console. */
const INVITE = 'poziv';
type Any = Record<string, any>;
/** 'ceka': novac još nije stigao. null: nije naša pretplata. */
export function readSub(v: Any, now: number): Bought | 'ceka' | null {
  const state = String(v?.subscriptionState ?? '').replace('SUBSCRIPTION_STATE_', '');
  if (state === 'PENDING') return 'ceka';
  const items = (Array.isArray(v?.lineItems) ? v.lineItems : []).filter((i: Any) => Object.hasOwn(PLANS, i?.productId) && Number.isFinite(Date.parse(i.expiryTime)));
  if (!Object.hasOwn(STATES, state) || !items.length) return null;
  // Posle promene plana jedno vreme mogu da stoje dve stavke. Važi veća od onih koje nisu istekle, inače ona koja je poslednja istekla.
  const live = items.filter((i: Any) => Date.parse(i.expiryTime) > now), rank = (i: Any) => (PLANS[i.productId] === 'business' ? 1 : 0);
  const it = live.length ? live.sort((a: Any, b: Any) => rank(b) - rank(a))[0] : items.sort((a: Any, b: Any) => Date.parse(b.expiryTime) - Date.parse(a.expiryTime))[0];
  const own = v.externalAccountIdentifiers?.obfuscatedExternalAccountId ?? v.outOfAppPurchaseContext?.expiredExternalAccountIdentifiers?.obfuscatedExternalAccountId;
  return {
    proizvod: it.productId, plan: PLANS[it.productId], stanje: STATES[state], istice: new Date(Date.parse(it.expiryTime)).toISOString(), obnavlja: it.autoRenewingPlan?.autoRenewEnabled === true, proba: v.testPurchase != null,
    vlasnik: own ? String(own) : null, stari: v.linkedPurchaseToken ? String(v.linkedPurchaseToken) : null, potvrdjeno: v.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED',
    ...(Array.isArray(it.offerDetails?.offerTags) && it.offerDetails.offerTags.includes(INVITE) && { poziv: true }),
  };
}
export const isToken = (t: unknown): t is string => typeof t === 'string' && /^[A-Za-z0-9._~-]{20,1000}$/.test(t);

const b64 = (b: Uint8Array | string) => btoa(typeof b === 'string' ? b : String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export type Key = { client_email: string; private_key: string };
export type Play = { get(token: string): Promise<Bought | 'ceka' | null>; confirm(token: string, product: string): Promise<boolean> };
/** Google Play preko servisnog naloga vlasnika aplikacije. Greške ne nose ni ključ ni token. */
export function openPlay(key: Key, fetcher: typeof fetch = fetch, now = Date.now): Play {
  let pass = { value: '', until: 0 };
  const login = async (): Promise<string> => {
    if (pass.until > now()) return pass.value;
    const t = Math.floor(now() / 1000), to = 'https://oauth2.googleapis.com/token';
    const head = `${b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64(JSON.stringify({ iss: key.client_email, scope: 'https://www.googleapis.com/auth/androidpublisher', aud: to, iat: t, exp: t + 3600 }))}`;
    const der = Uint8Array.from(atob(key.private_key.replace(/-----[A-Z ]+-----|\s/g, '')), (c) => c.charCodeAt(0));
    const k = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
    const sign = new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', k, new TextEncoder().encode(head)));
    const r = await fetcher(to, { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${b64(sign)}` }) });
    if (!r.ok) throw new Error(`Google prijava ${r.status}`);
    const v = await r.json();
    pass = { value: v.access_token, until: now() + (Number(v.expires_in) - 120) * 1000 };
    return pass.value;
  };
  const ask = async (path: string, method: string) => fetcher(`https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${APP}/purchases/${path}`, { method, headers: { authorization: `Bearer ${await login()}`, 'content-type': 'application/json' }, ...(method === 'POST' ? { body: '{}' } : {}), signal: AbortSignal.timeout(15_000) });
  return {
    async get(token) {
      const r = await ask(`subscriptionsv2/tokens/${encodeURIComponent(token)}`, 'GET');
      if ([400, 404, 410].includes(r.status)) return null; // ne postoji, nije za ovu aplikaciju ili je davno istekla
      if (!r.ok) throw new Error(`Google Play ${r.status}`);
      return readSub(await r.json(), now());
    },
    /** Kupovinu koja se ne potvrdi za tri dana Google sam vrati kupcu. */
    async confirm(token, product) { return (await ask(`subscriptions/${encodeURIComponent(product)}/tokens/${encodeURIComponent(token)}:acknowledge`, 'POST')).ok; },
  };
}

export type Stored = { token: string; plan: string; stanje: string; istice: string; obnavlja: boolean; proba: boolean };
export type Base = { stored(): Promise<Stored | null>; save(token: string, b: Bought): Promise<string>; /** Sme li ova kupovina da ima popust za pozvane prijatelje. `spend` ga potroši na nju. */ invite(token: string, spend: boolean): Promise<boolean> };
export type Result = { stanje: 'ok' | 'ne-vazi' | 'tudje' | 'vec-ima' | 'bez-popusta' | 'ceka' | 'nema'; potvrdjeno: boolean };
/** Proveri kupovinu sa telefona, ili bez nje onu koja je već upisana, pa upiše plan. */
export async function settle(play: Play, base: Base, token: string | null, now = Date.now()): Promise<Result> {
  const have = await base.stored(), t = token ?? have?.token;
  if (!t) return { stanje: 'nema', potvrdjeno: false };
  const put = async (one: string, b: Bought): Promise<Result> => {
    const stanje = await base.save(one, b) as Result['stanje'];
    if (stanje === 'ok' && b.poziv) await base.invite(one, true); // pre potvrde, da se posle prekida ponovi
    return { stanje, potvrdjeno: stanje === 'ok' && (b.potvrdjeno || await play.confirm(one, b.proizvod)) };
  };
  const again = async (h: Stored): Promise<Result> => {
    const b = await play.get(h.token);
    if (b && b !== 'ceka') return put(h.token, { ...b, vlasnik: null }); // već je upisana baš ovom nalogu
    await base.save(h.token, { proizvod: '', plan: h.plan as Bought['plan'], stanje: 'istekla', istice: new Date(Math.min(Date.parse(h.istice), now)).toISOString(), obnavlja: false, proba: h.proba, vlasnik: null, stari: null, potvrdjeno: true });
    return { stanje: 'ne-vazi', potvrdjeno: false };
  };
  if (have && have.token === t) return again(have);
  const b = await play.get(t);
  if (b === 'ceka') return { stanje: 'ceka', potvrdjeno: false };
  if (!b) return { stanje: 'ne-vazi', potvrdjeno: false };
  // Ponudu Google daje svakome ko je zatraži, pa se proverava ovde. Nepotvrđenu kupovinu Google sam vrati kupcu.
  if (b.poziv && !b.potvrdjeno && !(await base.invite(t, false))) return { stanje: 'bez-popusta', potvrdjeno: false };
  // Pre nego što nova zameni staru, pita se da li stara još važi.
  if (have && b.stari !== have.token && GOOD.includes(b.stanje) && Date.parse(have.istice) > now) await again(have);
  return put(t, b);
}
