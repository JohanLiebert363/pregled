// Kupovina u Google Play-u: telefon pošalje oznaku kupovine, a plan se upiše tek kad je Google potvrdi.
// PLAY_NALOG u tajnama projekta je JSON ključ servisnog naloga koji u Play Console vidi pretplate. Ni on ni oznaka se ne upisuju u dnevnik.
import { admin, reply, who } from './ko.ts';
import { type Bought, isToken, openPlay, type Play, settle } from './play.ts';

let play: Play | null = null;
const store = (): Play | null => {
  const raw = Deno.env.get('PLAY_NALOG');
  if (!play && raw) { const k = JSON.parse(raw); play = openPlay({ client_email: k.client_email, private_key: k.private_key }); }
  return play;
};

Deno.serve(async (req) => {
  if (req.method !== 'POST') return reply(405, { error: 'metod' });
  const me = await who(req);
  if (me instanceof Response) return me;
  const text = await req.text(), body = text.length <= 2000 ? (() => { try { return JSON.parse(text || '{}'); } catch { return null; } })() : null;
  if (!body || typeof body !== 'object' || (body.token != null && !isToken(body.token))) return reply(400, { error: 'zahtev' });
  try {
    const p = store();
    if (!p) return reply(503, { error: 'nije-podesen' });
    const may = await admin.rpc('kupovina_sme', { p_user: me.id });
    if (may.error) throw new Error(`baza ${may.error.code}`);
    if (!may.data) return reply(429, { error: 'previse' });
    return reply(200, await settle(p, {
      async stored() {
        const { data, error } = await admin.from('kupovine').select('token,plan,stanje,istice,obnavlja,proba').eq('user_id', me.id).maybeSingle();
        if (error) throw new Error(`baza ${error.code}`);
        return data;
      },
      async save(token: string, b: Bought) {
        const { data, error } = await admin.rpc('kupovina_upisi', { p_user: me.id, p_token: token, p_stari: b.stari, p_vlasnik: b.vlasnik, p_plan: b.plan, p_stanje: b.stanje, p_istice: b.istice, p_obnavlja: b.obnavlja, p_proba: b.proba });
        if (error) throw new Error(`baza ${error.code}`);
        return data as string;
      },
      async invite(token: string, spend: boolean) {
        const { data, error } = await admin.rpc('poziv_popust', { p_user: me.id, p_token: token, p_upisi: spend });
        if (error) throw new Error(`baza ${error.code}`);
        return data === true;
      },
    }, body.token ?? null));
  } catch (e) {
    console.error('placanje', e instanceof SyntaxError ? 'PLAY_NALOG nije ispravan JSON' : e instanceof Error ? e.message.slice(0, 80) : 'greška');
    return reply(502, { error: 'google' });
  }
});
