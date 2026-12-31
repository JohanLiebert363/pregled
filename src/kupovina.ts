// Kupovina plana u Google Play-u. Telefon samo otvori Google-ov prozor i pošalje oznaku kupovine, a plan dodeljuje server.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Linking } from 'react-native';
import { checkPurchase, type Checked, getAccount, refresh } from './account';
import { type Offer, type Paid, type Price, mineOf, pricesOf, PRODUCT } from './cene';
import { DEMO } from './demo';
import { AppError } from './etcode/core/types';
import { type Bill, store } from './telefon';
import { toast } from './toast';
import { tr } from './i18n';

const APP = 'rs.mrrobot.pregled', DAY = 864e5;
/** Prazno: pretplate još nisu napravljene u Play Console, aplikacija nije iz prodavnice, ili telefon nema Google Play. */
export async function loadPrices(): Promise<Price[]> {
  if (DEMO) return pricesOf((globalThis as { cene?: Offer[] }).cene ?? []);
  return store ? pricesOf(await store.offers(Object.values(PRODUCT))) : [];
}

const said = (s: Checked): string => ({
  ok: '', nema: tr('Na ovom Google nalogu nema pretplate za Pregled.'), 'ne-vazi': tr('Ova pretplata više ne važi.'), tudje: tr('Ova pretplata pripada drugom Pregled nalogu. Prijavi se njim, ili je tamo otkaži.'),
  'vec-ima': tr('Već imaš pretplatu na ovom nalogu. Novu Google vraća sam za tri dana.'), 'bez-popusta': tr('Ovaj popust nije otključan za tvoj nalog. Google vraća novac sam za tri dana.'), ceka: tr('Google čeka uplatu. Plan počinje čim stigne.'),
})[s];

/** Pošalje kupovinu na proveru. `quiet` je za proveru u pozadini, koja ne pita ponovo istog dana. */
async function send(token: string, quiet: boolean): Promise<Checked> {
  const uid = getAccount().uid, key = `kupovina.${uid}`, tail = token.slice(-16);
  if (quiet) { const [t, at] = ((await AsyncStorage.getItem(key)) ?? '').split(':'); if (t === tail && Date.now() - Number(at) < DAY) return 'ok'; }
  const { state, done } = await checkPurchase(token);
  // Nepotvrđenu kupovinu Google posle tri dana vrati kupcu, pa se takva šalje ponovo pri sledećem otvaranju.
  if (state === 'ok' ? done : state !== 'ceka') await AsyncStorage.setItem(key, `${tail}:${Date.now() - (state === 'ok' ? 0 : DAY - 3600e3)}`); // koja ne važi proverava se posle sat vremena
  if (state === 'ok') await refresh();
  return state;
}
const own = async () => mineOf((await store?.owned()) ?? []);

/** Kupi plan ili pređi na njega. Vraća tekst za korisnika, prazan ako je odustao. */
export async function buyPlan(p: Price, how?: 'proba' | 'poziv'): Promise<string> {
  const { uid } = getAccount();
  if (!store || !uid) return '';
  const old = await own();
  if (old && !old.paid) return said('ceka');
  if (old && old.products.includes(p.product)) { const s = await send(old.token, false); return s === 'ok' ? tr('Plan je aktivan.') : said(s); }
  if (how && old) return how === 'proba' ? tr('Već imaš Google pretplatu, pa besplatni dani ne važe.') : tr('Popust važi za novu pretplatu, kad nemaš drugu.');
  const r = await store.buy(p.product, (how === 'proba' ? p.trial : how === 'poziv' ? p.invite : null)?.offer ?? p.offer, uid, old ? old.products[0] : null, old?.token ?? null);
  if (r.code === 1) return '';
  if (r.code === 7) return restore();
  if (r.code !== 0) { console.warn('Google Play', r.code); throw new AppError(r.code === 2 || r.code === 12 ? tr('Nema veze sa Google Play-om. Proveri internet.') : tr('Google Play nije završio kupovinu. Pokušaj ponovo.')); }
  return arrived(r);
}
async function arrived(r: Bill): Promise<string> {
  const mine = mineOf(r.purchases) ?? await own();
  if (!mine) return '';
  if (!mine.paid) return said('ceka');
  const s = await send(mine.token, false);
  return s === 'ok' ? tr('Hvala! Plan je aktivan.') : said(s);
}
/** Vrati kupovinu na novom telefonu ili posle ponovne instalacije. */
export async function restore(): Promise<string> {
  const mine = await own();
  if (mine && !mine.paid) return said('ceka');
  if (mine) { const s = await send(mine.token, false); return s === 'ok' ? tr('Plan je aktivan.') : said(s); }
  const { state } = await checkPurchase(); // možda je kupljeno drugim Google nalogom
  if (state === 'ok') { await refresh(); return tr('Plan je aktivan.'); }
  return said('nema');
}

/** Dok je korisnik prijavljen: kupovina koja nije stigla do servera šalje se sama, na primer kad uplata zakasni ili nestane interneta. */
export function watchPurchases(): () => void {
  if (!store) return () => {};
  const quiet = (e: unknown) => console.warn('Kupovina', e instanceof Error ? e.message : e);
  const sub = store.addListener('onPurchase', r => { if (r.code === 0) arrived(r).then(t => { if (t) toast(t); }, quiet); });
  const first = setTimeout(() => { own().then(o => (o?.paid ? send(o.token, true) : null)).catch(quiet); }, 4000);
  return () => { sub.remove(); clearTimeout(first); };
}

/** Otkazivanje i promena su kod Google-a. Kad se korisnik vrati, server ga pita ponovo, pa se vidi novo stanje. */
let back: { remove(): void } | null = null;
export const manage = (plan: Paid) => {
  back?.remove();
  const sub = back = AppState.addEventListener('change', s => { if (s !== 'active') return; sub.remove(); checkPurchase().then(() => refresh()).catch(e => console.warn('Kupovina', e instanceof Error ? e.message : e)); });
  Linking.openURL(`https://play.google.com/store/account/subscriptions?sku=${PRODUCT[plan]}&package=${APP}`).catch(() => { sub.remove(); toast(tr('Google Play nije otvoren.')); });
};
export const canBuy = !!store || DEMO;
