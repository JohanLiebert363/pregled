// Posao, po uzoru na LeadFlow: firme, klijenti i upiti od prvog javljanja do dobijenog posla. Čista logika, bez React-a i mreže.
import { tr } from './i18n.ts';

export type Firm = { id: string; naziv: string; mejl: string | null; telefon: string | null; valuta: Currency; /** Stižu odvojeno, sa rasporedom i računima. */ adresa?: string | null; pib?: string | null; ziro?: string | null; automatika?: Record<string, { on?: boolean; dana?: number; tekst?: string } | undefined> };
export type Client = { id: string; firma_id: string; ime: string; mejl: string | null; telefon: string | null; adresa: string | null; beleska: string | null };
export type Lead = {
  id: string; firma_id: string; klijent_id: string; posao: string; poruka: string | null; izvor: Source; faza: Stage; vrednost: number | null; razlog: string | null;
  podseti: string | null; podseti_sta: string | null; javljeno: string | null; zatvoreno: string | null; napravljeno: string;
};
export type Event = { id: string; vrsta: 'beleska' | 'faza' | 'kontakt'; tekst: string; napravljeno: string };
export const CURRENCIES = ['RSD', 'EUR', 'HUF', 'USD'] as const;
export type Currency = (typeof CURRENCIES)[number];
export const STAGES = ['nov', 'kontakt', 'ponuda', 'dogovor', 'dobijen', 'izgubljen'] as const;
export type Stage = (typeof STAGES)[number];
export const stageName = (s: Stage) => ({ nov: tr('Nov'), kontakt: tr('Javljeno'), ponuda: tr('Ponuda'), dogovor: tr('Dogovor'), dobijen: tr('Dobijen'), izgubljen: tr('Izgubljen') })[s];
export const SOURCES = ['telefon', 'mejl', 'viber', 'whatsapp', 'instagram', 'facebook', 'preporuka', 'sajt', 'drugo'] as const;
export type Source = (typeof SOURCES)[number];
export const sourceName = (s: Source) => ({ telefon: tr('Telefon'), mejl: tr('Mejl'), viber: 'Viber', whatsapp: 'WhatsApp', instagram: 'Instagram', facebook: 'Facebook', preporuka: tr('Preporuka'), sajt: tr('Sajt'), drugo: tr('Drugo') })[s];
export const isOpen = (l: Pick<Lead, 'faza'>) => l.faza !== 'dobijen' && l.faza !== 'izgubljen';

/** Ko danas čeka: prvo podsetnici kojima je došao dan, pa upiti na koje se niko nije javio, najstariji prvi. */
export function queue(leads: Lead[], today: string): { lead: Lead; why: 'podsetnik' | 'nov' }[] {
  const open = leads.filter(isOpen), due = open.filter(l => l.podseti && l.podseti <= today).sort((a, b) => a.podseti!.localeCompare(b.podseti!));
  const fresh = open.filter(l => l.faza === 'nov' && !l.podseti).sort((a, b) => a.napravljeno.localeCompare(b.napravljeno));
  return [...due.map(lead => ({ lead, why: 'podsetnik' as const })), ...fresh.map(lead => ({ lead, why: 'nov' as const }))];
}
/** Vrednost otvorenih poslova i dobijeno u poslednjih 30 dana. Valute se ne sabiraju međusobno. */
export function totals(leads: Lead[], currency: (firm: string) => Currency, now: number) {
  const open: Partial<Record<Currency, number>> = {}, won: Partial<Record<Currency, number>> = {};
  for (const l of leads) {
    const to = isOpen(l) ? open : l.faza === 'dobijen' && l.zatvoreno && now - Date.parse(l.zatvoreno) < 30 * 864e5 ? won : null, c = currency(l.firma_id);
    if (to && l.vrednost) to[c] = (to[c] ?? 0) + Number(l.vrednost);
  }
  return { open, won };
}
export const money = (n: number, c: Currency) => `${Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, '.')} ${c}`;
export const moneyAll = (m: Partial<Record<Currency, number>>) => CURRENCIES.filter(c => m[c]).map(c => money(m[c]!, c)).join(', ');
/** "125.000", "1250,50" ili "1 250": iznos, null za prazno, undefined ako nije broj. */
export function readMoney(s: string): number | null | undefined {
  const t = s.replace(/\s|RSD|EUR|HUF|USD|din\.?|€|\$/gi, ''); if (!t) return null;
  const plain = /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t) ? t.replace(/\./g, '').replace(',', '.') : /^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(t) ? t.replace(/,/g, '') : t.replace(',', '.');
  const n = /^\d+(\.\d{1,2})?$/.test(plain) ? Number(plain) : NaN;
  return n <= 9_999_999_999 ? n : undefined;
}

/** Poslednjih osam cifara: isti broj upisan sa 0, +381 ili razmacima. */
export const phoneKey = (p: string | null) => { const d = (p ?? '').replace(/\D/g, ''); return d.length >= 6 ? d.slice(-8) : ''; };
export function findClient(clients: Client[], firm: string, who: { mejl?: string | null; telefon?: string | null }): Client | undefined {
  const mail = who.mejl?.trim().toLowerCase(), phone = phoneKey(who.telefon ?? null);
  return clients.find(c => c.firma_id === firm && ((!!mail && c.mejl === mail) || (!!phone && phoneKey(c.telefon) === phone)));
}
export const clientByMail = (clients: Client[], mail: string) => clients.find(c => !!c.mejl && c.mejl === mail.trim().toLowerCase());
export function waited(from: string, now: number): string {
  const h = Math.max(0, Math.floor((now - Date.parse(from)) / 3600e3)), d = Math.floor(h / 24);
  return h < 1 ? tr('manje od sata') : d < 1 ? tr`${h} h` : d === 1 ? tr('1 dan') : tr`${d} dana`;
}
/** Samo brojevi i plus, da tekst iz baze ne napravi drugu vrstu linka. */
export const callUrl = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`;
export const mailUrl = (to: string, subject = '', body = '') => { const q = [subject && `subject=${encodeURIComponent(subject)}`, body && `body=${encodeURIComponent(body)}`].filter(Boolean).join('&'); return `mailto:${encodeURIComponent(to).replace(/%40/g, '@')}${q ? `?${q}` : ''}`; };
export const chatUrl = (kind: 'viber' | 'whatsapp', p: string) => { const n = international(p); return n && (kind === 'viber' ? `viber://chat?number=%2B${n}` : `https://wa.me/${n}`); };
/** Broj sa pozivnim brojem države. Domaći zapis 06x računa se kao srpski. */
export function international(p: string): string { const d = p.trim().replace(/[^\d+]/g, ''); return d.startsWith('+') ? d.slice(1) : d.startsWith('00') ? d.slice(2) : d.startsWith('0') ? `381${d.slice(1)}` : d; }
