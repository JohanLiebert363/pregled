// Pretplata zapamćena na telefonu, po nalogu. Pri otvaranju se vidi odmah, a server se pita svaki put i kad se nešto promeni.
import { readSubs, running, type Sub } from './cene.ts';
import { type Plan, planOf } from './planovi.ts';

type Row = { plan?: unknown; do_kada?: string | null; play?: boolean };
/** Šta je server poslednje rekao: red o planu i kupovina u Google Play-u. */
export type Known = { rows: Row[]; sub: Sub | null };
export type Mine = { plan: Plan; /** Plan je kupljen u Google Play-u. */ paid: boolean; sub: Sub | null };
const NONE: Known = { rows: [], sub: null };

/** Do verzije 2.19 je bio sačuvan samo red o planu. Ono što ne može da se pročita je kao da ga nema. */
export function readKnown(raw: string | null): Known {
  try {
    const v = JSON.parse(raw ?? 'null');
    return Array.isArray(v) ? { rows: v, sub: null } : v && Array.isArray(v.rows) ? { rows: v.rows, sub: readSubs([v.sub]) } : NONE;
  } catch { return NONE; }
}
/** Istek se računa svaki put, pa zapamćen plan ne važi duže nego što je server rekao. */
export function mineNow(k: Known, now: number): Mine {
  const old = running(k.sub) && Date.parse(k.sub!.istice) + 864e5 < now;
  return { plan: planOf(k.rows, now), paid: k.rows[0]?.play === true, sub: old ? null : k.sub };
}

/** `show` dobija svaku potvrđenu promenu. Vreme je parametar zbog provera. */
export function subCache(store: { get(key: string): Promise<string | null>; set(key: string, v: string): Promise<unknown> }, show: (uid: string, m: Mine) => void, clock: () => number = Date.now) {
  let uid = '', want = '', known = NONE, saved: string | null = null, at = 0, turn = 0, applied = 0, going: Promise<void> | null = null;
  const key = (id: string) => `plan.${id}`, view = () => mineNow(known, clock());
  /** Zapamćeno za ovaj nalog, bez interneta. */
  const open = async (id: string): Promise<Mine> => {
    want = id;
    if (uid === id) return view();
    const raw = await store.get(key(id)).catch(() => null), k = readKnown(raw);
    if (want === id && uid !== id) { uid = id; known = k; saved = raw; at = 0; going = null; }
    return uid === id ? view() : mineNow(k, clock());
  };
  return {
    open,
    /** Koliko je prošlo od poslednjeg uspešnog odgovora servera. */
    age: () => clock() - at,
    /** Isti podatak ponovo, jer je plan u međuvremenu možda istekao. */
    again: () => { if (uid) show(uid, view()); },
    /** Više poziva odjednom je jedan upit. `force` pita uvek: posle kupovine, promene plana i kad se otvore Planovi. */
    async ask(id: string, load: (have: Known) => Promise<Known | null>, force: boolean): Promise<void> {
      await open(id);
      if (uid !== id) return;
      if (!force && going) return going;
      if (!force && at && Math.abs(clock() - at) < 30e3) return show(id, view());
      const mine = ++turn; if (force) at = 0;
      const job = (async () => {
        const got = await load(known);
        if (!got || uid !== id || mine < applied) return; // stariji odgovor koji zakasni ne vraća stari plan
        applied = mine; known = got; if (mine === turn) at = clock();
        show(id, view());
        const text = JSON.stringify(got);
        if (text !== saved) { saved = text; await store.set(key(id), text); }
      })().finally(() => { if (going === job) going = null; });
      going = job;
      return job;
    },
  };
}
