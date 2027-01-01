// Horoskop za zabavu i mesečeve mene. Tekst se bira po znaku i danu, na telefonu, a mene se zaista računaju.
import { dayKey } from './brief.ts';

export const SIGNS = [['ovan', 'Ovan', '03-21'], ['bik', 'Bik', '04-20'], ['blizanci', 'Blizanci', '05-21'], ['rak', 'Rak', '06-21'], ['lav', 'Lav', '07-23'], ['devica', 'Devica', '08-23'], ['vaga', 'Vaga', '09-23'], ['skorpija', 'Škorpija', '10-23'], ['strelac', 'Strelac', '11-22'], ['jarac', 'Jarac', '12-22'], ['vodolija', 'Vodolija', '01-20'], ['ribe', 'Ribe', '02-19']] as const;
export type Sign = (typeof SIGNS)[number][0];
export const HOROSKOP = 'horoskop', NO_SIGN: { sign: Sign | null } = { sign: null };
export const nameOfSign = (s: Sign) => SIGNS.find(q => q[0] === s)![1];
/** Prvi i poslednji dan znaka, „03-21” i „04-19”. */
export function rangeOf(s: Sign): [string, string] { const i = SIGNS.findIndex(q => q[0] === s), next = SIGNS[(i + 1) % 12][2], d = new Date(Date.UTC(2025, +next.slice(0, 2) - 1, +next.slice(3) - 1)); return [SIGNS[i][2], d.toISOString().slice(5, 10)]; }

export const DAY = ['Danas ti najviše prija da završiš nešto sitno što dugo čeka.', 'Dobar dan da kažeš ne jednoj stvari, a da ne objašnjavaš zašto.', 'Nešto što si odložio vraća se, ali lakše nego što misliš.', 'Ne žuri. Ono što radiš polako danas ispadne najbolje.', 'Jedan razgovor može da ti promeni plan, i to nabolje.', 'Danas vredi pitati, a ne pretpostaviti.', 'Skloni jednu stvar sa spiska i dan je odmah lakši.', 'Ideja koja ti padne na pamet ujutru zaslužuje da je zapišeš.', 'Dan traži red: prvo najteže, pa sve ostalo.', 'Neko će ti se javiti u pravo vreme.', 'Mali ustupak danas donosi mir za celu nedelju.', 'Drži se svog tempa, tuđa žurba nije tvoja.'] as const;
export const LOVE = ['Lepa reč bez povoda danas vredi najviše.', 'Saslušaj do kraja pre nego što odgovoriš.', 'Predloži nešto novo, makar samo drugu šetnju.', 'Ne čekaj savršen trenutak da se javiš.', 'Veče bez telefona radi čuda.', 'Ako nešto smeta, reci to blago i odmah.', 'Smeh danas rešava više od rasprave.', 'Pokaži da ti je stalo jednim malim delom.'] as const;
export const WORK = ['Zatvori jednu staru stvar pre nego što otvoriš novu.', 'Dvadeset minuta bez prekida danas vredi kao dva sata.', 'Proveri brojeve još jednom.', 'Traži pomoć ranije nego obično.', 'Dobar dan za poruku koju odlažeš.', 'Ne obećavaj rok pre nego što pogledaš kalendar.', 'Najbolja ideja dolazi na pauzi.', 'Reci jasno šta ti treba i dobićeš to.'] as const;
export const BODY = ['Deset minuta na vazduhu menja ceo dan.', 'Popij čašu vode pre sledeće kafe.', 'Lezi pola sata ranije nego juče.', 'Protegni leđa, duže si za stolom nego što misliš.', 'Pojedi nešto zeleno.', 'Stepenice umesto lifta, makar jednom.', 'Udahni polako tri puta pre važnog razgovora.', 'Pusti muziku i pospremi jednu policu.'] as const;
/** Isti znak istog dana uvek dobije isto. */
function dice(seed: string) { let h = 2166136261; for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; }
export function reading(sign: Sign, day: string) {
  const pick = <T,>(l: readonly T[], k: string) => l[dice(`${k} ${sign} ${day}`) % l.length], stars = (k: string) => 2 + (dice(`zvezde ${k} ${sign} ${day}`) % 4);
  return { day: pick(DAY, 'dan'), love: { text: pick(LOVE, 'ljubav'), stars: stars('ljubav') }, work: { text: pick(WORK, 'posao'), stars: stars('posao') }, body: { text: pick(BODY, 'telo'), stars: stars('telo') }, number: 1 + (dice(`broj ${sign} ${day}`) % 40) };
}

const MONTH = 29.530588853, NEW = Date.UTC(2000, 0, 6, 18, 14), D = 864e5;
export const MOONS = ['Mlad mesec', 'Mlad srp', 'Prva četvrt', 'Mesec raste', 'Pun mesec', 'Mesec opada', 'Poslednja četvrt', 'Stari srp'] as const;
/** `part` je mesto u ciklusu od 0 do 1, a `light` osvetljeni deo. Po srednjoj dužini meseca, pa promaši najviše oko pola dana. */
export function moon(now: Date) {
  const t = (((now.getTime() - NEW) / D) % MONTH + MONTH) % MONTH, part = t / MONTH, to = (goal: number) => dayKey(new Date(now.getTime() + ((goal - part + 1) % 1) * MONTH * D));
  return { part, light: (1 - Math.cos(part * 2 * Math.PI)) / 2, name: MOONS[Math.floor(part * 8 + 0.5) % 8], full: to(0.5), fresh: to(0) };
}
