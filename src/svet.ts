// Svet: koliko je sati kod onih koji su daleko i kad je pristojno zvati. Čista logika, bez interneta.
export type Town = { name: string; zone: string };
export type World = { list: string[] };
export const SVET = 'svet', NO_WORLD: World = { list: [] }, DAY = { from: 8, to: 22 };
export const TOWNS: Town[] = ([['Beograd', 'Europe/Belgrade'], ['Beč', 'Europe/Vienna'], ['Berlin', 'Europe/Berlin'], ['Budimpešta', 'Europe/Budapest'], ['Cirih', 'Europe/Zurich'], ['Pariz', 'Europe/Paris'], ['Stokholm', 'Europe/Stockholm'], ['Oslo', 'Europe/Oslo'], ['Rim', 'Europe/Rome'], ['Madrid', 'Europe/Madrid'], ['London', 'Europe/London'], ['Dablin', 'Europe/Dublin'], ['Atina', 'Europe/Athens'], ['Istanbul', 'Europe/Istanbul'], ['Moskva', 'Europe/Moscow'], ['Njujork', 'America/New_York'], ['Toronto', 'America/Toronto'], ['Čikago', 'America/Chicago'], ['Denver', 'America/Denver'], ['Los Anđeles', 'America/Los_Angeles'], ['Vankuver', 'America/Vancouver'], ['Sao Paulo', 'America/Sao_Paulo'], ['Dubai', 'Asia/Dubai'], ['Delhi', 'Asia/Kolkata'], ['Bangkok', 'Asia/Bangkok'], ['Peking', 'Asia/Shanghai'], ['Singapur', 'Asia/Singapore'], ['Tokio', 'Asia/Tokyo'], ['Sidnej', 'Australia/Sydney'], ['Melburn', 'Australia/Melbourne'], ['Pert', 'Australia/Perth'], ['Okland', 'Pacific/Auckland']] as const).map(([name, zone]) => ({ name, zone }));
const cache = new Map<string, Intl.DateTimeFormat>();
/** Razlika u minutima od svetskog vremena, sa letnjim računanjem. Prazno ako telefon ne zna tu zonu. */
export function offset(zone: string, at: number): number | null {
  try {
    const f = cache.get(zone) ?? new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }); cache.set(zone, f);
    const p = Object.fromEntries(f.formatToParts(at).map(q => [q.type, Number(q.value)])), t = Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute);
    return Number.isFinite(t) ? Math.round((t - Math.floor(at / 6e4) * 6e4) / 6e4) : null;
  } catch { return null; }
}
/** Vreme u gradu: sat, minut, razlika u odnosu na telefon i da li je tamo drugi dan. */
export function there(zone: string, at: number, home = -new Date(at).getTimezoneOffset()): { h: number; m: number; diff: number; day: -1 | 0 | 1; awake: boolean } | null {
  const o = offset(zone, at); if (o === null) return null;
  const local = new Date(at + o * 6e4), mine = new Date(at + home * 6e4), h = local.getUTCHours(), d = Math.sign(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - Date.UTC(mine.getUTCFullYear(), mine.getUTCMonth(), mine.getUTCDate()));
  return { h, m: local.getUTCMinutes(), diff: o - home, day: d as -1 | 0 | 1, awake: h >= DAY.from && h < DAY.to };
}
/** Sati na telefonu, danas, kad je svuda između 8 i 22. Spojeni u delove dana. */
export function common(zones: string[], midnight: number, home?: number): { from: number; to: number }[] {
  const good = Array.from({ length: 24 }, (_, h) => h >= DAY.from && h < DAY.to && zones.every(z => there(z, midnight + h * 36e5, home)?.awake)), out: { from: number; to: number }[] = [];
  good.forEach((g, h) => { if (!g) return; const l = out.at(-1); if (l && l.to === h) l.to = h + 1; else out.push({ from: h, to: h + 1 }); }); return out;
}
export const gap = (min: number) => { const a = Math.abs(min), m = a % 60; return `${min < 0 ? '-' : '+'}${Math.floor(a / 60)}${m ? `:${String(m).padStart(2, '0')}` : ''} h`; };
