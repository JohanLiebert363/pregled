// Pozovi prijatelje: link sa kodom, i šta server kaže dokle se stiglo. Broji samo server.
const PAGE = 'https://play.google.com/store/apps/details?id=rs.mrrobot.pregled';
/** Google Play sačuva `referrer` i preda ga aplikaciji kad se prvi put otvori. */
export const inviteLink = (code: string) => `${PAGE}&referrer=${encodeURIComponent(`poziv=${code}`)}`;
/** Kod iz teksta koji je sačuvao Google Play. null: instalirano bez pozivnice. */
export const codeOf = (referrer: string | null): string | null => /(?:^|[&?])poziv(?:=|%3D)([A-HJ-NP-Z2-9]{8})(?:&|$)/i.exec(referrer ?? '')?.[1].toUpperCase() ?? null;

export type Invites = { code: string; need: number; /** Prijatelji koji se računaju. */ done: number; /** Instalirali su, a još se nisu vratili sutradan. */ waiting: number; won: boolean; used: boolean };
export function readInvites(v: unknown): Invites | null {
  const r = v as Record<string, unknown> | null, n = (x: unknown) => (Number.isInteger(x) && (x as number) >= 0 ? (x as number) : 0);
  if (!r || typeof r.kod !== 'string' || !/^[A-HJ-NP-Z2-9]{8}$/.test(r.kod) || !n(r.treba)) return null;
  return { code: r.kod, need: n(r.treba), done: Math.min(n(r.priznato), n(r.treba)), waiting: n(r.ceka), won: r.osvojeno === true, used: r.iskorisceno === true };
}
/** Popust može da se kupi: osvojen je i nije potrošen. */
export const hasDiscount = (i: Invites | null) => !!i && i.won && !i.used;
