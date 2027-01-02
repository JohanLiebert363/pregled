// Prima prijave grešaka iz aplikacije. Ne traži prijavu i ne pamti ko je poslao: ni nalog, ni IP adresu.
// Iste greške se sabiraju u jedan red, a dnevno se primi ograničen broj, pa slanje lažnih prijava ne može da napuni bazu.
import { createClient } from 'npm:@supabase/supabase-js@2.121.0';
import { clean, mark, VELICINA } from './provera.ts';

const admin = createClient(Deno.env.get('SUPABASE_URL')!, JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!).default, { auth: { persistSession: false, autoRefreshToken: false } });
const DAILY = Number(Deno.env.get('GRESKE_DNEVNO') ?? 5000);
/** Čita najviše dozvoljenu veličinu, i kad zaglavlje o dužini nije tačno. */
async function text(req: Request): Promise<string | null> {
  if (!req.body || Number(req.headers.get('content-length') ?? 0) > VELICINA) return null;
  const parts: Uint8Array[] = []; let n = 0;
  for await (const p of req.body) { n += p.length; if (n > VELICINA) return null; parts.push(p); }
  const all = new Uint8Array(n); let at = 0; for (const p of parts) { all.set(p, at); at += p.length; }
  return new TextDecoder().decode(all);
}
Deno.serve(async (req) => {
  if (req.method !== 'POST') return Response.json({ error: 'metod' }, { status: 405 });
  try {
    const raw = await text(req); let body: unknown = null; try { body = raw && JSON.parse(raw); } catch { /* nije JSON */ }
    const list = clean(body); if (!list) return Response.json({ error: 'prijava' }, { status: 400 });
    const rows = await Promise.all(list.map(async (p) => ({ ...p, otisak: await mark(p) })));
    const { error } = await admin.rpc('greske_upisi', { p_greske: rows, p_dnevno: DAILY });
    if (error) throw new Error(error.message);
    return Response.json({ ok: true });
  } catch (e) { console.error('greske', e instanceof Error ? e.message.slice(0, 200) : 'greška'); return Response.json({ error: 'zauzet' }, { status: 503 }); }
});
