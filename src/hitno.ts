// Hitna kartica: ono što bi lekaru ili prolazniku trebalo odmah. Čista logika, samo na telefonu.
import { tr } from './i18n.ts';

export type Person = { id: string; name: string; phone: string };
export type Urgent = { name?: string; blood?: string; allergy?: string; meds?: string; ill?: string; people: Person[]; /** Broj hitne pomoći u mestu gde se živi. */ sos?: string };
export const HITNO = 'hitno', NO_URGENT: Urgent = { people: [] }, BLOOD = ['0+', '0-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'] as const;
/** Srbija 194, Bosna i Hercegovina, Crna Gora i Severna Makedonija svoje, a 112 radi u celoj Evropskoj uniji. */
export const SOS = ['194', '124', '112'] as const;
export const sosOf = (v: Urgent, lang: string) => v.sos ?? (lang.startsWith('sr') ? '194' : '112');
/** „Ana 064 123 45 67” ili „064/123-45-67 Ana”. Broj mora da ima bar tri cifre. */
export function readPerson(text: string): { name: string; phone: string } | null {
  const m = text.match(/\+?\d[\d\s/().-]{1,22}\d/), phone = m?.[0].replace(/[^\d+]/g, '') ?? '', name = m ? text.replace(m[0], ' ').replace(/[:,;]/g, ' ').replace(/\s+/g, ' ').trim() : '';
  return phone.replace('+', '').length >= 3 && /\p{L}/u.test(name) ? { name: name[0].toUpperCase() + name.slice(1), phone } : null;
}
export const empty = (v: Urgent) => !v.name && !v.blood && !v.allergy && !v.meds && !v.ill && !v.people.length;
export const rows = (v: Urgent): [string, string][] => ([[tr('Ime'), v.name], [tr('Krvna grupa'), v.blood], [tr('Alergije'), v.allergy], [tr('Lekovi'), v.meds], [tr('Bolesti'), v.ill]] as [string, string | undefined][]).flatMap(([l, t]) => (t?.trim() ? [[l, t.trim()] as [string, string]] : []));
export const asText = (v: Urgent) => [...rows(v).map(([l, t]) => `${l}: ${t}`), ...v.people.map(p => `${p.name}: ${p.phone}`)].join('\n');
