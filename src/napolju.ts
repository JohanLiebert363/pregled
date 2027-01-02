// „Kad napolje”: iz prognoze traži najbolje vreme za trčanje, šetnju, veš ili slikanje. Čista logika, sve na telefonu.
import type { CalEvent, Hour, Task, Weather } from './brief.ts';
import { plain } from './assistant.ts';
import { dayKey, hhmm } from './brief.ts';
import { tr } from './i18n.ts';
import { gaps } from './slozi.ts';

export type Act = 'trcanje' | 'setnja' | 'bicikl' | 'ves' | 'auto' | 'rostilj' | 'slike';
/** Koliko sati traje, prijatan osećaj temperature od i do, najveća verovatnoća padavina i vetar koji još ne smeta. */
type Rule = { name: string; h: number; lo: number; hi: number; rain: number; wind: number; /** Posle toga mora da ostane suvo ovoliko sati. */ dry?: number; /** Ne računa se zauzeto vreme: veš se suši i dok radiš. */ alone?: boolean; from: number; to: number };
export const ACTS: Record<Act, Rule> = {
  setnja: { name: 'Šetnja', h: 1, lo: 6, hi: 25, rain: 35, wind: 28, from: 7, to: 21 }, trcanje: { name: 'Trčanje', h: 1, lo: 4, hi: 18, rain: 40, wind: 25, from: 6, to: 21 },
  bicikl: { name: 'Bicikl', h: 2, lo: 10, hi: 26, rain: 25, wind: 20, from: 7, to: 20 }, ves: { name: 'Sušenje veša', h: 4, lo: 8, hi: 40, rain: 20, wind: 38, alone: true, from: 8, to: 19 },
  auto: { name: 'Pranje auta', h: 1, lo: 5, hi: 32, rain: 20, wind: 35, dry: 24, from: 8, to: 19 }, rostilj: { name: 'Roštilj', h: 3, lo: 15, hi: 30, rain: 20, wind: 22, from: 11, to: 21 },
  slike: { name: 'Lepo svetlo za slike', h: 1, lo: -5, hi: 35, rain: 35, wind: 35, from: 4, to: 22 },
};
export const ORDER: Act[] = ['setnja', 'trcanje', 'bicikl', 'ves', 'auto', 'rostilj', 'slike'];
const H = 36e5, wet = (c: number) => c >= 51;
/** 0 znači da sat ne dolazi u obzir. */
export function hourScore(x: Hour, r: Rule): number {
  if (x.rain > r.rain || (x.mm ?? 0) > 0.1 || (x.snow ?? 0) > 0 || (wet(x.code) && x.rain >= 20)) return 0;
  const off = x.feels < r.lo ? r.lo - x.feels : x.feels > r.hi ? x.feels - r.hi : 0, blow = Math.max(0, (x.wind ?? 0) - r.wind), air = Math.max(0, (x.aqi ?? 0) - 60);
  return Math.max(0, Math.round(100 - off * 6 - blow * 4 - x.rain * 0.4 - air * 0.8 - (r === ACTS.ves ? Math.max(0, (x.hum ?? 60) - 70) * 1.5 : 0)));
}
export type Spot = { from: number; to: number; score: number; temp: number; rain: number; wind?: number };
/** Najbolja vremena u naredna četiri dana, najviše dva po danu, složena po redu. Zauzeto vreme se preskače. */
export function spots(w: Weather, a: Act, events: CalEvent[], tasks: Task[], now: Date, most = 5): Spot[] {
  const r = ACTS[a], out: Spot[] = [], all = w.days.flatMap(d => d.hours);
  for (const d of w.days.filter(q => q.key >= dayKey(now)).slice(0, 4)) {
    const found: Spot[] = [], put = (from: number, to: number) => {
      if (from < now.getTime()) return; const span = all.filter(x => x.t + H > from && x.t < to); if (span.length < Math.floor((to - from) / H)) return;
      const worst = Math.min(...span.map(x => hourScore(x, r))), score = Math.round((worst + span.reduce((n, x) => n + hourScore(x, r), 0) / span.length) / 2); if (worst < 40) return;
      if (r.dry) { const after = all.filter(x => x.t >= to && x.t < to + r.dry! * H); if (after.length < r.dry - 1 || after.some(x => x.rain > 40 || (x.mm ?? 0) > 0.2)) return; }
      if (!r.alone && !gaps(events, tasks, new Set(), from, to).some(g => g.to - g.from >= to - from - 6e4)) return;
      const wind = span.some(x => x.wind !== undefined) ? Math.round(Math.max(...span.map(x => x.wind ?? 0))) : undefined;
      found.push({ from, to, score, temp: Math.round(span.reduce((n, x) => n + x.temp, 0) / span.length), rain: Math.max(...span.map(x => x.rain)), ...(wind !== undefined && { wind }) });
    };
    if (a === 'slike') { put(d.sunrise, d.sunrise + 45 * 6e4); put(d.sunset - 50 * 6e4, d.sunset); }
    else for (const x of d.hours) { const h = new Date(x.t).getHours(), to = x.t + r.h * H; if (h >= r.from && h + r.h <= r.to && x.t >= d.sunrise - H / 2 && to <= d.sunset + H / 2) put(x.t, to); }
    found.sort((p, q) => q.score - p.score || p.from - q.from); const keep: Spot[] = []; for (const q of found) if (keep.length < 2 && keep.every(k => q.to <= k.from || q.from >= k.to)) keep.push(q);
    out.push(...keep);
  }
  return out.sort((p, q) => q.score - p.score || p.from - q.from).slice(0, most).sort((p, q) => p.from - q.from);
}
export const grade = (n: number) => (n >= 85 ? tr('Odlično') : n >= 65 ? tr('Dobro#napolju') : tr('Može'));
const SAID: [Act, RegExp][] = [['trcanje', /trc(?:im|a)|\brun|lauf|jogg|fut/], ['bicikl', /bicikl|\bbike|cycl|\brad\b|fahrrad|kerekpar|bicikli/], ['ves', /\bves|laundry|wasche|mosas|ruha/], ['auto', /(?:oper|pran|wash|wasch|mos).*(?:\bauto|\bkola\b|\bcar\b)|(?:\bauto|\bkola\b|\bcar\b).*(?:oper|pran|wash|wasch|mos)/], ['rostilj', /rostilj|barbecue|\bbbq|grill/], ['slike', /slikam|slikanj|fotograf|photo|\bfoto/], ['setnja', /\bset(?:a|n)|\bwalk|spazier|seta/]];
/** „Kad je najbolje vreme za trčanje?” Mora da se traži trenutak, inače je obično pitanje o vremenu ili obavezi. */
export function outside(text: string, w: Weather | null, events: CalEvent[], tasks: Task[], now: Date, place: (from: number) => string): string | null {
  const q = plain(text); if (!w || !/najbolje|best time|good time|beste zeit|wann kann ich|legjobb|^kad(?:a)? (?:da|mogu da|je dobro)\b|^when (?:should|can) i\b|^mikor/.test(q)) return null;
  const a = SAID.find(([, re]) => re.test(q))?.[0]; if (!a) return null; const name = tr(ACTS[a].name), l = spots(w, a, events, tasks, now); if (!l.length) return tr`${name}: u naredna četiri dana nema dobrog vremena.`;
  const b = l.reduce((x, y) => (y.score > x.score ? y : x)); return tr`${name}: najbolje ${place(b.from)}, ${hhmm(b.from)}–${hhmm(b.to)}. Oko ${b.temp}°, kiša ${b.rain}%.`;
}
