// Tri plana. Brojeve i prava određuje server (tabela `planovi`), a ovo je samo prikaz dok server ne odgovori.
export type Plan = 'free' | 'pro' | 'business';
export type Limits = { poruke: number; predlozi: number; alati: number; posta: number; slike: number };
export const PLANS: Plan[] = ['free', 'pro', 'business'];
export const PLAN_NAME: Record<Plan, string> = { free: 'Free', pro: 'Pro', business: 'Business' };
export const LIMITS: Record<Plan, Limits> = { free: { poruke: 5, predlozi: 10, alati: 0, posta: 0, slike: 3 }, pro: { poruke: 10, predlozi: 30, alati: 10, posta: 20, slike: 20 }, business: { poruke: 30, predlozi: 60, alati: 30, posta: 60, slike: 60 } };
type Row = { plan?: unknown; do_kada?: string | null };
export function planOf(rows: Row[] | null, now: number): Plan {
  const r = rows?.[0];
  return !r || (r.do_kada && Date.parse(r.do_kada) <= now) ? 'free' : r.plan === 'business' ? 'business' : 'pro';
}
export function readLimits(rows: unknown): Record<Plan, Limits> {
  const out = { ...LIMITS };
  if (Array.isArray(rows)) for (const r of rows) if (r && PLANS.includes(r.kod) && ['poruke', 'predlozi', 'alati', 'posta'].every(k => Number.isInteger(r[k]))) out[r.kod as Plan] = { poruke: r.poruke, predlozi: r.predlozi, alati: r.alati, posta: r.posta, slike: Number.isInteger(r.slike) ? r.slike : LIMITS[r.kod as Plan].slike };
  return out;
}
