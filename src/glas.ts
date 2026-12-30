// Glas asistenta: izbor najprirodnijeg glasa koji telefon ima i priprema teksta za čitanje. Čista logika, bez React-a.
import { lang, plural, tr } from './i18n.ts';
import { latin } from './assistant.ts';

/** `quality` je Androidova ocena od 100 do 500. */
export type Voice = { id: string; lang: string; quality: number; /** Čita ga server proizvođača glasa, pa tekst ide preko interneta. */ net: boolean; /** Još nije preuzet na telefon. */ later?: boolean };
export type VoiceChoice = { /** Prazno je sam izbor. */ id: string; rate: number };
export const RATES = [[0.88, 'Sporije'], [1, 'Obično'], [1.15, 'Brže']] as const;

/** Srpski glas nema svaki telefon. Hrvatski i bosanski čitaju isti tekst razumljivo. */
const FAMILY = () => (lang().startsWith('sr') ? ['sr', 'hr', 'bs'] : [lang() as string]);
const base = (v: Voice) => v.lang.toLowerCase().split(/[-_]/)[0].replace('hrv', 'hr').replace('srp', 'sr').replace('bos', 'bs');
/** Glasovi za jezik aplikacije: prvo prirodniji, pa oni koji rade bez interneta. */
export function voicesFor(all: Voice[]): Voice[] {
  const f = FAMILY();
  return all.filter(v => f.includes(base(v))).sort((a, b) => f.indexOf(base(a)) - f.indexOf(base(b)) || +!!a.later - +!!b.later || b.quality - a.quality || +a.net - +b.net || a.id.localeCompare(b.id));
}
export function pickVoice(all: Voice[], chosen = ''): Voice | null {
  const mine = voicesFor(all), own = mine.find(v => v.id === chosen && !v.later);
  if (own) return own;
  // Sam bira samo glas koji radi na telefonu, da tekst ne ode nikome bez pitanja. Preko interneta tek kad drugog nema.
  const here = mine.filter(v => !v.later), local = here.filter(v => !v.net), pool = local.length ? local : here;
  // Loš srpski glas je teži za slušanje od dobrog hrvatskog.
  return pool.find(v => v.quality >= 400) ?? pool[0] ?? null;
}
const NAMES: Record<string, string> = { sr: 'Srpski', hr: 'Hrvatski', bs: 'Bosanski', en: 'English', de: 'Deutsch', hu: 'Magyar' };
/** „Srpski 1", „Srpski 2": prava imena glasova su šifre. */
export function named(list: Voice[]): { v: Voice; name: string }[] {
  const n: Record<string, number> = {};
  return list.map(v => { const b = base(v), many = list.filter(q => base(q) === b).length > 1; n[b] = (n[b] ?? 0) + 1; return { v, name: `${NAMES[b] ?? b}${many ? ` ${n[b]}` : ''}` }; });
}

/** Tekst kako bi ga čovek pročitao: bez linkova, zvezdica i sličica, sa vremenom i merama rečima. */
export function speech(text: string): string {
  let s = latin(text).replace(/https?:\/\/\S+|www\.\S+/g, '').replace(/[*_#`>|]+/g, ' ').replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu, '')
    .replace(/^\s*[-•]\s+/gm, '').replace(/([^.!?…:,;\s])[ \t]*\n+/g, '$1. ').replace(/(-?\d+)\s*°\s*C?/g, (_, n) => tr`${n} stepeni`);
  if (lang().startsWith('sr')) s = s
    .replace(/\b(\d{1,2}):([0-5]\d)(?!\d)/g, (_, h, m) => (m === '00' ? plural(+h, 'sat', 'sata', 'sati') : `${+h} i ${+m}`)).replace(/\b(\d{1,2})\s?h\b/g, (_, h) => plural(+h, 'sat', 'sata', 'sati'))
    .replace(/(\d)\s?[–-]\s?(\d)/g, '$1 do $2').replace(/\s?%/g, ' posto').replace(/\bkm\/h\b/g, 'kilometara na sat').replace(/\bkm\b/g, 'kilometara').replace(/\bmin\b\.?/g, 'minuta').replace(/\bRSD\b/g, 'dinara').replace(/\bnpr\./gi, 'na primer').replace(/\bitd\./gi, 'i tako dalje');
  return s.replace(/\s+/g, ' ').replace(/ ([,.!?;:])/g, '$1').trim();
}
/** Rečenica po rečenica, sa kratkim predahom između, zvuči prirodnije od jednog bloka. */
export const sentences = (text: string): string[] => speech(text).split(/(?<=[^\d\s][.!?…]) (?=\S)/).flatMap(s => s.match(/.{1,900}(?:\s|$)|.{900}/g) ?? []).map(s => s.trim()).filter(Boolean);
