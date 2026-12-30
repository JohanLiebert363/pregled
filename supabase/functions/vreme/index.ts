// Prognoza za sve telefone u istom kraju, sa jednim ključem za Open-Meteo. Bez ključa vraća 503, pa telefon pita Open-Meteo sam.
// Ne traži prijavu i ne pamti ko je pitao. Mesto se zaokruži na desetinu stepena, oko 10 km.
import { createClient } from 'npm:@supabase/supabase-js@2.121.0';
import { air, forecast, search, spot } from './upit.ts';

const admin = createClient(Deno.env.get('SUPABASE_URL')!, JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!).default, { auth: { persistSession: false, autoRefreshToken: false } });
const DAILY = Number(Deno.env.get('VREME_DNEVNO') ?? 33_000); // milion poziva mesečno
const from = async (url: string): Promise<unknown> => {
  const r = await fetch(`${url}&apikey=${encodeURIComponent(Deno.env.get('OPEN_METEO_KEY')!)}`, { signal: AbortSignal.timeout(10_000) });
  if (!r.ok) { await r.body?.cancel(); throw new Error(`Open-Meteo ${r.status}`); }
  return r.json();
};
const send = (req: Request, body: unknown): Response => {
  const text = new Response(JSON.stringify(body)).body!, zip = /\bgzip\b/.test(req.headers.get('accept-encoding') ?? '');
  return new Response(zip ? text.pipeThrough(new CompressionStream('gzip')) : text, { headers: { 'content-type': 'application/json', ...(zip ? { 'content-encoding': 'gzip' } : {}) } });
};

Deno.serve(async (req) => {
  if (req.method !== 'GET') return Response.json({ error: 'metod' }, { status: 405 });
  if (!Deno.env.get('OPEN_METEO_KEY')) return Response.json({ error: 'nije-podesen' }, { status: 503 });
  try {
    const q = new URL(req.url).searchParams, name = q.get('q')?.trim();
    if (name) {
      if (name.length > 60) return Response.json({ error: 'mesto' }, { status: 400 });
      const { data, error } = await admin.rpc('vreme_broji', { p_n: 1, p_dnevno: DAILY });
      if (error || !data) throw new Error(error?.message ?? 'dnevni broj');
      return send(req, await from(search('customer-geocoding-api.open-meteo.com', name, q.get('jezik') ?? '')));
    }
    const at = spot(q.get('lat'), q.get('lon'));
    if (!at) return Response.json({ error: 'mesto' }, { status: 400 });
    const { data, error } = await admin.rpc('vreme_uzmi', { p_mesto: at.key, p_dnevno: DAILY });
    if (error) throw new Error(error.message);
    let { prognoza, vazduh } = data;
    if (data.donesi) {
      const [w, a] = await Promise.all([from(forecast('customer-api.open-meteo.com', at)).catch((e) => { console.error('vreme', e.message); return null; }), data.i_vazduh ? from(air('customer-air-quality-api.open-meteo.com', at)).catch(() => null) : null]);
      if (w) { prognoza = w; vazduh = a ?? vazduh; const { error: bad } = await admin.rpc('vreme_upisi', { p_mesto: at.key, p_prognoza: w, p_vazduh: a }); if (bad) console.error('vreme upis', bad.message); }
    }
    return prognoza ? send(req, { prognoza, vazduh }) : Response.json({ error: 'zauzet' }, { status: 503 });
  } catch (e) { console.error('vreme', e instanceof Error ? e.message.slice(0, 200) : 'greška'); return Response.json({ error: 'zauzet' }, { status: 503 }); }
});
