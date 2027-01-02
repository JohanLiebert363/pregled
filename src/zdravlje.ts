// Koraci i san: čista logika bez Android-a i React-a. Podaci stižu iz Health Connect-a, ne čuvaju se i ne napuštaju telefon.
import { addDays, atTime, dayKey, hhmm } from './brief.ts';
import { lang, plural, tr } from './i18n.ts';

type Stage = { kind: string; start: number; end: number };
export type Raw = { steps: { day: string; count: number }[] | null; sleep: { start: number; end: number; app: string; stages: Stage[] }[] | null };
export const PHASES = ['dubok', 'rem', 'lagan', 'budan'] as const;
export type Phase = (typeof PHASES)[number];
/** Minuti sna, a `from` i `to` su početak i kraj najdužeg spavanja. */
export type Night = { min: number; from: number; to: number; phases: Partial<Record<Phase, number>> };
/** null znači da za taj dan nema podatka. */
export type HealthDay = { key: string; steps: number | null; sleep: Night | null };
/** `can`: šta je korisnik dozvolio da se čita. */
export type Health = { days: HealthDay[]; can: { steps: boolean; sleep: boolean } };

export const GOAL = { min: 1000, max: 40000, step: 500, start: 8000 }, WEEK = 7;
const MIN = 60e3, sum = (l: number[]) => l.reduce((a, b) => a + b, 0);

/** San pripada danu buđenja. Kad isto spavanje upiše više aplikacija, uzima se ona sa najviše sna, a preklopljeno se ne broji dvaput. */
function night(all: NonNullable<Raw['sleep']>): Night | null {
  const apps = new Map<string, typeof all>();
  for (const x of all) if (x.end > x.start) apps.set(x.app, [...(apps.get(x.app) ?? []), x]);
  let best: Night | null = null;
  for (const list of apps.values()) {
    const kept: typeof all = [];
    for (const x of [...list].sort((a, b) => b.end - b.start - (a.end - a.start))) if (kept.every(k => x.end <= k.start || x.start >= k.end)) kept.push(x);
    const phases: Night['phases'] = {};
    for (const x of kept) for (const p of x.stages) if ((PHASES as readonly string[]).includes(p.kind) && p.end > p.start) phases[p.kind as Phase] = (phases[p.kind as Phase] ?? 0) + (p.end - p.start) / MIN;
    const min = Math.round(sum(kept.map(x => (x.end - x.start) / MIN)) - (phases.budan ?? 0));
    if (min > 0 && (!best || min > best.min)) best = { min, from: kept[0].start, to: kept[0].end, phases };
  }
  return best;
}

export function readHealth(raw: Raw, now: Date, n = WEEK): Health {
  return {
    can: { steps: !!raw.steps, sleep: !!raw.sleep },
    days: Array.from({ length: n }, (_, i) => {
      const key = dayKey(addDays(now, i - n + 1)), steps = raw.steps?.find(s => s.day === key)?.count;
      return { key, steps: steps === undefined ? null : Math.round(steps), sleep: night((raw.sleep ?? []).filter(s => dayKey(new Date(s.end)) === key)) };
    }),
  };
}

const mean = (l: number[]) => (l.length ? Math.round(sum(l) / l.length) : null);
/** Prosek prethodnih dana. Današnji koraci još traju, pa ne ulaze. */
export const usualSteps = (h: Health) => mean(h.days.slice(0, -1).flatMap(d => d.steps ?? []));
export const usualSleep = (h: Health) => mean(h.days.slice(0, -1).flatMap(d => d.sleep?.min ?? []));

/** 7 h 20 min */
export const duration = (min: number) => { const h = Math.floor(min / 60), m = Math.round(min % 60); return !h ? tr`${m} min` : m ? tr`${h} h ${m} min` : tr('{0} h#trajanje', h); };
/** 6432 → 6.432, a na engleskom 6,432 */
export const count = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, { en: ',', hu: ' ' }[lang() as string] ?? '.');
export const stepsText = (n: number) => plural(n, 'korak', 'koraka', 'koraka').replace(/^\d+/, count(n));

export const goalText = (steps: number, goal: number) => (steps >= goal ? tr('Cilj za danas je ispunjen.') : tr`Do cilja još ${count(goal - steps)}.`);
/** Od kad do kad, i koliko je to drugačije nego inače. Razlika manja od 20 minuta se ne pominje. */
export function sleepText(n: Night, usual: number | null): string {
  const diff = usual === null ? 0 : n.min - usual, when = tr`Od ${hhmm(n.from)} do ${hhmm(n.to)}`;
  return Math.abs(diff) < 20 ? `${when}.` : diff > 0 ? tr`${when}, ${duration(diff)} duže nego inače.` : tr`${when}, ${duration(-diff)} kraće nego inače.`;
}

/** Odgovor asistenta. */
export function healthAnswer(h: Health | null, goal: number, what: 'koraci' | 'san'): string {
  if (!h || !h.can[what === 'koraci' ? 'steps' : 'sleep']) return tr('Prvo poveži korake i san na kartici Pregled.');
  const t = h.days[h.days.length - 1], steps = usualSteps(h), sleep = usualSleep(h);
  if (what === 'koraci') return t.steps === null ? tr('Za danas još nema koraka.') : `${tr`Danas je ${stepsText(t.steps)}.`} ${goalText(t.steps, goal)}${steps === null ? '' : ` ${tr`Prosek je ${count(steps)} dnevno.`}`}`;
  return t.sleep === null ? tr('Za prošlu noć nema podatka o snu.') : `${tr`San: ${duration(t.sleep.min)}.`} ${sleepText(t.sleep, sleep)}`;
}

/** Za AI u telefonu. AI na internetu ovo ne dobija nikad. */
export function healthFacts(h: Health | null, goal: number): string {
  if (!h) return '';
  const t = h.days[h.days.length - 1], steps = usualSteps(h), sleep = usualSleep(h);
  return [t.steps !== null && `Steps today so far: ${t.steps}, daily goal ${goal}${steps === null ? '' : `, usual ${steps}`}.`,
    t.sleep && `Slept last night: ${Math.floor(t.sleep.min / 60)} h ${t.sleep.min % 60} min, from ${hhmm(t.sleep.from)} to ${hhmm(t.sleep.to)}${sleep === null ? '' : `, usual ${Math.floor(sleep / 60)} h ${sleep % 60} min`}.`].filter(Boolean).join('\n');
}

/** Izmišljeni podaci za web prikaz. */
export function demoHealth(now: Date): Raw {
  const at = (back: number, t: string) => atTime(dayKey(addDays(now, -back)), t), M = 60e3;
  return {
    steps: [9120, 4380, 7650, 11240, 6020, 8410, 5230].map((c, i) => ({ day: dayKey(addDays(now, i - 6)), count: c })),
    sleep: [['23:40', '06:50'], ['00:20', '06:30'], ['23:05', '07:10'], ['23:50', '07:45'], ['00:55', '06:40'], ['23:15', '06:55'], ['23:20', '06:45']].map(([a, b], i) => {
      const end = at(6 - i, b), start = at(a < '12:00' ? 6 - i : 7 - i, a), p = (kind: string, from: number, to: number) => ({ kind, start: start + from * M, end: to < 0 ? end : start + to * M });
      return { start, end, app: 'demo', stages: [p('lagan', 0, 110), p('dubok', 110, 200), p('rem', 200, 260), p('budan', 260, 275), p('lagan', 275, 330), p('rem', 330, 360), p('lagan', 360, -1)] };
    }),
  };
}
/** Izmišljene noći i puls, za web prikaz i slike. */
export const demoNights = (now: Date, n: number): Raw => ({ steps: [], sleep: Array.from({ length: n }, (_, i) => { const end = atTime(dayKey(addDays(now, -i)), '07:10'), min = 430 + ((i * 37) % 70); return { start: end - min * MIN, end, app: 'demo', stages: [] }; }) });
export const demoHeart = (now: Date, n: number) => { const day = (i: number) => dayKey(addDays(now, -i)); return { hrv: Array.from({ length: n }, (_, i) => ({ day: day(i), ms: 46 + ((i * 29) % 17) + (i ? 0 : 6) })), rest: Array.from({ length: n }, (_, i) => ({ day: day(i), bpm: 55 + ((i * 13) % 6) - (i ? 0 : 1) })) }; };
