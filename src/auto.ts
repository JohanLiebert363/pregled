// Auto: sipanja, potrošnja, servis i rokovi. Čista logika, samo na telefonu.
import { addDays, atTime, dayKey } from "./brief.ts";
import { plain } from "./assistant.ts";
import { type Currency, readAmount, takeMoney } from "./racuni.ts";

export type Fill = {
  id: string;
  d: string;
  km: number;
  l: number;
  sum?: number;
  cur?: Currency;
};
/** `osig` i ostalo su dani kad ističe. Servis je kilometraža poslednjeg i razmak do sledećeg. */
export type Car = {
  fills: Fill[];
  due: Partial<Record<Due, string>>;
  service?: { km: number; every: number };
};
export const DUES = {
  registracija: "Registracija",
  osiguranje: "Osiguranje",
  tehnicki: "Tehnički pregled",
  gume: "Zamena guma",
  vinjeta: "Vinjeta",
} as const;
export type Due = keyof typeof DUES;
export const AUTO = "auto",
  NO_CAR: Car = { fills: [], due: {} },
  EVERY_KM = [5000, 10000, 15000, 20000, 30000];
const gap = (a: string, b: string) =>
    Math.round((atTime(b, "12:00") - atTime(a, "12:00")) / 864e5),
  num = (s: string) => +s.replace(",", ".");
/** „45 l 8500 din 123450 km”, bilo kojim redom. Novac ne mora. */
export function parseFill(
  text: string,
  cur: Currency,
): Omit<Fill, "id" | "d"> | null {
  let t = ` ${plain(text)} `;
  const km = t.match(/(\d{1,3}(?:[. ]\d{3})+|\d{1,7})\s*km\b/);
  if (km) t = t.replace(km[0], " ");
  const l = t.match(/(\d{1,3}(?:[.,]\d{1,2})?)\s*(?:l|lit\w*|liter\w*)\b/);
  if (l) t = t.replace(l[0], " ");
  if (!km || !l || !num(l[1])) return null;
  const paid = takeMoney(t, cur),
    sum = paid?.amount ?? readAmount(t.match(/\d[\d.,]*/)?.[0] ?? "");
  return {
    km: +km[1].replace(/[. ]/g, ""),
    l: num(l[1]),
    ...(sum && { sum, cur: paid?.cur ?? cur }),
  };
}
/** Kilometraža mora da raste sa danima. Manja od prethodne je skoro uvek greška u kucanju. */
export const fits = (v: Car, km: number) =>
  km > 0 && km >= (v.fills.at(-1)?.km ?? 0);
export const addFill = (v: Car, f: Omit<Fill, "id" | "d">, now: Date): Car => ({
  ...v,
  fills: [...v.fills, { ...f, id: `${now.getTime()}`, d: dayKey(now) }].slice(
    -500,
  ),
});
/** Potrošnja između dva sipanja do punog: litri drugog sipanja na pređeni put. */
export const legs = (v: Car) =>
  v.fills.slice(1).flatMap((f, i) => {
    const way = f.km - v.fills[i].km;
    return way >= 30 ? [{ d: f.d, way, per: (f.l * 100) / way }] : [];
  });
export function average(
  v: Car,
): { per: number; cost?: { n: number; cur: Currency } } | null {
  const a = v.fills,
    way = a.length > 1 ? a.at(-1)!.km - a[0].km : 0;
  if (way < 30) return null;
  const rest = a.slice(1),
    cur = rest[0].cur,
    all = rest.every((f) => f.sum && f.cur === cur);
  return {
    per: (rest.reduce((n, f) => n + f.l, 0) / way) * 100,
    ...(all &&
      cur && {
        cost: {
          n:
            Math.round((rest.reduce((n, f) => n + f.sum!, 0) / way) * 10000) /
            100,
          cur,
        },
      }),
  };
}
/** Potrošeno na gorivo ovog meseca, po valuti. */
export const spentIn = (v: Car, month: string) => {
  const by = new Map<Currency, number>();
  for (const f of v.fills)
    if (f.sum && f.cur && f.d.startsWith(month))
      by.set(f.cur, (by.get(f.cur) ?? 0) + f.sum);
  return [...by].map(([cur, n]) => ({ cur, n }));
};
export const serviceLeft = (v: Car) =>
  v.service && v.fills.length
    ? v.service.km + v.service.every - v.fills.at(-1)!.km
    : null;
export const dues = (v: Car, now: Date) =>
  (Object.keys(DUES) as Due[])
    .flatMap((k) =>
      v.due[k]
        ? [{ k, day: v.due[k]!, left: gap(dayKey(now), v.due[k]!) }]
        : [],
    )
    .sort((a, b) => a.left - b.left);
/** Kada početi sa obavezom: dve nedelje ranije, ali ne u prošlosti. */
export const startOn = (day: string, now: Date) => {
  const k = dayKey(addDays(new Date(atTime(day, "12:00")), -14)),
    t = dayKey(now);
  return k > t ? k : t;
};
