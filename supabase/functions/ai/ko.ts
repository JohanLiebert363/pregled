// Ko zove: proverena sesija, i drugi korak prijave ako ga je korisnik uključio.
import { createClient } from 'npm:@supabase/supabase-js@2.121.0';

export const admin = createClient(Deno.env.get('SUPABASE_URL')!, JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!).default, { auth: { persistSession: false, autoRefreshToken: false } });
export const reply = (status: number, body: unknown) => Response.json(body, { status });

const bearer = (req: Request) => req.headers.get('authorization')?.replace(/^Bearer /i, '') ?? '';
/** Samo čita token. Potpis proverava Supabase pre funkcije (verify_jwt), a da li sesija još važi proverava `who`. */
export function claims(req: Request): { sub: string; aal?: string } {
  const part = bearer(req).split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(atob(part.padEnd(Math.ceil(part.length / 4) * 4, '=')));
}

export async function who(req: Request): Promise<{ id: string } | Response> {
  const token = bearer(req);
  const { data: { user }, error } = await admin.auth.getUser(token);
  if (error || !user) return reply(401, { error: 'prijava' });
  if (user.factors?.some((f) => f.status === 'verified') && claims(req).aal !== 'aal2') return reply(403, { error: 'kod' });
  return { id: user.id };
}
