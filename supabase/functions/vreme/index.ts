// Prognoza za sve telefone u istom kraju i pretraga mesta. Sve je besplatno i sme u aplikaciji koja se plaća, pa nije potreban nijedan ključ:
// MET Norway (CC BY 4.0), javna baza Open-Meteo na AWS-u (CC BY 4.0) i spisak mesta GeoNames (CC BY 4.0) u našoj bazi.
// Ne traži prijavu i ne pamti ko je pitao. Mesto se zaokruži na desetinu stepena, oko 10 km.
import tz from 'npm:@photostructure/tz-lookup@11.8.0';
import { createClient } from 'npm:@supabase/supabase-js@2.121.0';
import { cache } from './kes.ts';
import { grid } from './mreza.ts';
import { airOf, build, type Point, points, type Series } from './oblik.ts';
import { plain, shown, spot } from './upit.ts';

const URL_ = Deno.env.get('SUPABASE_URL')!, admin = createClient(URL_, JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!).default, { auth: { persistSession: false, autoRefreshToken: false } });
const DAILY = Number(Deno.env.get('VREME_DNEVNO') ?? 100_000);
// Norveški zavod traži da se vidi ko pita. VREME_KONTAKT je sajt ili adresa aplikacije, kad ih bude imala.
const WHO = { 'user-agent': `vreme/1 ${Deno.env.get('VREME_KONTAKT') || new URL(URL_).host}` };
async function norway(lat: number, lon: number): Promise<Point[] | null> {
  const r = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${lat}&lon=${lon}`, { headers: WHO, signal: AbortSignal.timeout(8000) });
  if (!r.ok) { await r.body?.cancel(); throw new Error(`met.no ${r.status}`); }
  const list = points(await r.json());
  return list.length ? list : null;
}
const soft = <T>(what: string, p: Promise<T>): Promise<T | null> => p.catch((e) => { console.error('vreme', what, e instanceof Error ? e.message.slice(0, 120) : 'greška'); return null; });
const within = <T>(ms: number, p: Promise<T>): Promise<T> => { let id: ReturnType<typeof setTimeout>; return Promise.race([p, new Promise<never>((_, no) => { id = setTimeout(() => no(new Error('predugo')), ms); })]).finally(() => clearTimeout(id)); };
const send = (req: Request, body: unknown): Response => {
  const text = new Response(JSON.stringify(body)).body!, zip = /\bgzip\b/.test(req.headers.get('accept-encoding') ?? '');
  return new Response(zip ? text.pipeThrough(new CompressionStream('gzip')) : text, { headers: { 'content-type': 'application/json', ...(zip ? { 'content-encoding': 'gzip' } : {}) } });
};
/** Razlika od UTC u sekundama, za mesto i trenutak. */
function offsetOf(lat: number, lon: number, now: number): number {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz(lat, lon), hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(now * 1000).map((q) => [q.type, +q.value]));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) / 1000 - Math.floor(now / 60) * 60;
}

// Najčešći zahtevi. Oba odgovora su ista za sve i ne sadrže ništa o korisniku, pa smeju da stoje u memoriji.
type Row = { ime: string; lat: number; lon: number; drzava: string; oblast: string | null };
const places = cache<Row[]>(2000), skies = cache<{ prognoza: unknown; vazduh: unknown } | null>(500);
const MIN = 60_000;
/** Prognoza za jedan kraj i koliko dugo sme da se ponovi. Računa se od ovog trenutka, pa ne sme da pređe u sledeću četvrtinu sata: negde pun sat počinje baš tada. */
async function forecast({ lat, lon, key }: NonNullable<ReturnType<typeof spot>>) {
  const now = Date.now() / 1000;
  const { data, error } = await admin.rpc('vreme_uzmi', { p_mesto: key, p_dnevno: DAILY });
  if (error) throw new Error(error.message);
  let met: Point[] = Array.isArray(data.prognoza) ? data.prognoza : [], more: Record<string, Series> = data.vazduh ?? {}, whole = true;
  if (data.donesi) {
    // Baza se čita od pre dva dana, zbog jučerašnjeg vremena i proseka čestica za 24 sata.
    const [w, a] = await Promise.all([soft('met', norway(lat, lon)), data.i_vazduh ? soft('mreza', within(9000, grid(lat, lon, now - 2.5 * 86400, now + 8 * 86400))) : null]);
    met = w ?? met; const fresh = a && Object.keys(a).length ? a : null; more = fresh ?? more; whole = !!w && (!data.i_vazduh || !!fresh);
    if (w || fresh) { const { error: bad } = await admin.rpc('vreme_upisi', { p_mesto: key, p_prognoza: met, p_vazduh: fresh }); if (bad) console.error('vreme upis', bad.message); }
  }
  const offset = offsetOf(lat, lon, now), prognoza = build(met, more, lat, lon, offset, now), at = Date.now();
  return { value: prognoza ? { prognoza, vazduh: airOf(more, offset, now) } : null, ms: !prognoza ? 0 : Math.min(whole ? 5 * MIN : MIN / 2, 15 * MIN - (at % (15 * MIN))) };
}

Deno.serve(async (req) => {
  if (req.method !== 'GET') return Response.json({ error: 'metod' }, { status: 405 });
  try {
    const q = new URL(req.url).searchParams, name = q.get('q')?.trim();
    if (name) {
      const want = plain(name), lang = /^(sr-Latn|[a-z]{2})$/.test(q.get('jezik') ?? '') ? q.get('jezik')! : 'en';
      if (name.length > 60 || !want) return Response.json({ error: 'mesto' }, { status: 400 });
      const found = await places(want, async () => {
        const { data, error } = await admin.rpc('mesta_trazi', { p_ime: want });
        if (error) throw new Error(error.message);
        return { value: data ?? [], ms: 24 * 60 * MIN };
      });
      const lands = new Intl.DisplayNames([lang === 'sr' ? 'sr-Latn' : lang, 'en'], { type: 'region' });
      return send(req, { results: found.map((m) => ({ name: shown(m.ime, name), latitude: m.lat, longitude: m.lon, admin1: m.oblast ?? undefined, country: lands.of(m.drzava) })) });
    }
    const where = spot(q.get('lat'), q.get('lon'));
    if (!where) return Response.json({ error: 'mesto' }, { status: 400 });
    const sky = await skies(where.key, () => forecast(where));
    return sky ? send(req, sky) : Response.json({ error: 'zauzet' }, { status: 503 });
  } catch (e) { console.error('vreme', e instanceof Error ? e.message.slice(0, 200) : 'greška'); return Response.json({ error: 'zauzet' }, { status: 503 }); }
});
