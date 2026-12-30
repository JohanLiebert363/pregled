// Rezime dana za widget i karticu: šta se traži od AI-ja, dokle važi i kako se deli na kratke strane koje se smenjuju.
import { dayKey, slotFor } from './brief.ts';
import { inLanguage, tr } from './i18n.ts';
import type { Slot } from './theme';

/** Jedan rezime po delu dana. Isti ključ koriste kartica i widget, pa se AI pita jednom za oba. */
export const summaryId = (now: Date, slot: Slot = slotFor(now), uid = ''): string => `${dayKey(now)} ${slot}${uid ? ` ${uid}` : ''}`;
/** Kad počinje sledeći deo dana, ili sledeći dan. Tada rezime više ne važi. */
export function summaryEnd(now: Date): number {
  const id = summaryId(now), d = new Date(now); d.setMinutes(0, 0, 0);
  for (let i = 0; i < 24; i++) { d.setHours(d.getHours() + 1); if (summaryId(d) !== id) break; }
  return d.getTime();
}
export const summaryRules = () => `Pišeš kratak lični pregled dana za aplikaciju na telefonu. Piši ${inLanguage()} i obraćaj se sa „ti". Najviše tri rečenice, svaka do petnaest reči, bez naslova, nabrajanja i emodžija. Počni od onoga što je najvažnije i poveži vreme sa obavezama kad to pomaže. Ako u podacima ima nepročitanih mejlova, pomeni najvažniji. Koristi samo podatke koje dobiješ i ništa ne izmišljaj.`;
export const summaryAsk = (evening: boolean) => (evening ? 'Napiši mi pregled za sutra.' : 'Napiši mi pregled za danas, od ovog trenutka.');

const PAGE = 110;
/** Rečenice složene na najviše `most` strana koje mogu da se pročitaju za pet sekundi. */
export function pages(text: string, most = 3): string[] {
  const out: string[] = [];
  // Tačka u „30. decembar” i „18.30” nije kraj rečenice: posle kraja ide razmak i veliko slovo ili cifra, a pre njega nije broj.
  for (const part of text.replace(/\*+/g, '').replace(/\s+/g, ' ').trim().split(/(?<=[^\d\s][.!?…]["“”]?) (?=[\p{Lu}\d„"“])/u)) {
    const last = out.at(-1);
    if (!part) continue;
    if (last && last.length + part.length < PAGE) out[out.length - 1] = `${last} ${part}`; else out.push(part);
  }
  return out.slice(0, most).map(s => (s.length > 220 ? `${s.slice(0, 217).replace(/\s+\S*$/, '')}…` : s));
}

export type Letter = { name: string; note: string; todo: string; kind: string; hot: boolean; read: boolean };
/** Nepročitano što nije reklama. Prvo ono što čeka odgovor. */
export const waiting = <T extends Letter>(mails: T[]): T[] => mails.filter(m => !m.read && (m.hot || m.kind !== 'ostalo')).sort((a, b) => +b.hot - +a.hot);
export function mailPage(mails: Letter[]): string {
  const [m, ...rest] = waiting(mails);
  if (!m) return '';
  const said = `${m.name}: ${m.note}`.replace(/\s+/g, ' ');
  return `${said.length > 150 ? `${said.slice(0, 147).replace(/\s+\S*$/, '')}…` : said}${rest.length ? ` ${tr`I još ${rest.length}.`}` : ''}`;
}
/** Za AI: ko šta traži, bez teksta mejla. */
export const mailFacts = (mails: Letter[]): string => waiting(mails).slice(0, 6).map(m => `- ${m.name}: ${m.note}${m.todo ? ` (${m.todo})` : ''}`.replace(/\s+/g, ' ').slice(0, 300)).join('\n');
