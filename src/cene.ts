// Pretplate iz Google Play-a: koja je ponuda za koji plan i šta piše uz već kupljenu.
import type { Plan } from './planovi.ts';
import { tr } from './i18n.ts';

export type Paid = Exclude<Plan, 'free'>;
export const PRODUCT: Record<Paid, string> = { pro: 'pregled_pro', business: 'pregled_business' };
export type Offer = { product: string; /** Akcija ili probni period, a ne redovna cena. */ promo: boolean; offer: string; /** Oznake ponude iz Play Console. */ tags?: string[]; phases: { price: string; micros: number; period: string; /** Koliko puta se naplati. */ times?: number }[] };
/** Oznaka ponude sa popustom za pozvane prijatelje. Ista je i u supabase/functions/placanje/play.ts. */
export const INVITE = 'poziv';
export type Price = { plan: Paid; product: string; offer: string; /** Cena kako je Google ispiše, u valuti kupca. */ text: string; year: boolean; /** Besplatni dani pre prve naplate. Google ih nudi samo onome ko ima pravo na njih. */ trial?: { offer: string; days: number }; /** Popust za pozvane prijatelje: cena, koliko naplata traje i koliko je procenata manja. Google ga vraća svima, a prikazuje se samo onome ko ga je osvojio. */ invite?: { offer: string; text: string; times: number; off: number } };
const UNIT: Record<string, number> = { D: 1, W: 7, M: 30 };
/** "P1W" je sedam dana. 0 za ono što nije ceo broj dana, nedelja ili meseci. */
const daysOf = (period: string): number => { const m = /^P(\d{1,2})([DWM])$/.exec(period); return m ? +m[1] * UNIT[m[2]] : 0; };
/** Redovne cene na mesec i na godinu, prvo mesec. Od akcija se prikazuje samo besplatan početak posle kog ide ista redovna cena, da uvek piše ono što će se naplatiti. */
export function pricesOf(offers: Offer[]): Price[] {
  const out: Price[] = [];
  for (const plan of ['pro', 'business'] as const) for (const period of ['P1M', 'P1Y']) {
    const o = offers.find(v => v.product === PRODUCT[plan] && !v.promo && v.phases.length === 1 && v.phases[0].period === period && v.phases[0].micros > 0);
    if (!o) continue;
    const full = o.phases[0].micros, t = offers.find(v => v.product === o.product && v.promo && !v.tags?.includes(INVITE) && v.phases.length === 2 && v.phases[0].micros === 0 && daysOf(v.phases[0].period) > 0 && v.phases[1].period === period && v.phases[1].micros === o.phases[0].micros);
    const i = offers.find(v => v.product === o.product && v.promo && v.tags?.includes(INVITE) && v.phases.length === 2 && v.phases[0].micros > 0 && v.phases[0].micros < full && v.phases.every(q => q.period === period) && v.phases[1].micros === full && (v.phases[0].times ?? 0) > 0 && (period === 'P1M' || v.phases[0].times === 1));
    out.push({ plan, product: o.product, offer: o.offer, text: o.phases[0].price, year: period === 'P1Y', ...(t && { trial: { offer: t.offer, days: daysOf(t.phases[0].period) } }), ...(i && { invite: { offer: i.offer, text: i.phases[0].price, times: i.phases[0].times!, off: Math.round((1 - i.phases[0].micros / full) * 100) } }) });
  }
  return out;
}

export type Owned = { token: string; products: string[]; paid: boolean };
/** Naša pretplata na ovom Google nalogu. Plaćena ima prednost nad onom koja čeka uplatu. */
export const mineOf = (list: Owned[]): Owned | null => { const ours = list.filter(o => o.products.some(p => Object.values(PRODUCT).includes(p))); return ours.find(o => o.paid) ?? ours[0] ?? null; };

export type Sub = { plan: Paid; stanje: 'aktivna' | 'odlozena' | 'otkazana' | 'stala' | 'pauza' | 'istekla'; istice: string; obnavlja: boolean };
export function readSubs(rows: unknown): Sub | null {
  const r = Array.isArray(rows) ? rows[0] : null;
  return r && (r.plan === 'pro' || r.plan === 'business') && typeof r.stanje === 'string' && Number.isFinite(Date.parse(r.istice)) ? { plan: r.plan, stanje: r.stanje, istice: r.istice, obnavlja: r.obnavlja === true } : null;
}
export const running = (s: Sub | null) => !!s && ['aktivna', 'odlozena', 'otkazana'].includes(s.stanje);
/** `bad`: treba nešto da uradi. `date` je dan kad ističe, već ispisan. */
export function subText(s: Sub, date: string): { text: string; bad: boolean } | null {
  switch (s.stanje) {
    case 'aktivna': return { text: s.obnavlja ? tr`Obnavlja se: ${date}` : tr`Važi do: ${date}`, bad: false };
    case 'otkazana': return { text: tr`Otkazano. Važi do: ${date}`, bad: false };
    case 'odlozena': return { text: tr('Plaćanje nije prošlo. Proveri karticu u Google Play-u da ne izgubiš plan.'), bad: true };
    case 'stala': return { text: tr('Plaćanje nije prošlo, pa plan ne važi. Proveri karticu u Google Play-u.'), bad: true };
    case 'pauza': return { text: tr('Pretplata je pauzirana. Nastavi je u Google Play-u.'), bad: true };
    default: return null;
  }
}
/** Kad ponovo pitati server da li pretplata još važi. Server daje najviše tri dana, a ovo pita dan ranije. */
export const checkDue = (until: string | null | undefined, last: number, now: number) => { const end = Date.parse(until ?? ''); return Number.isFinite(end) && end - now < 2 * 864e5 && now - last > (end <= now ? 60e3 : 6 * 3600e3); };
