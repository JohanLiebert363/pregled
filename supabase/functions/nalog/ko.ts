// Ko zove: proverena sesija, i drugi korak prijave ako ga je korisnik uključio.
import { createClient } from 'npm:@supabase/supabase-js@2.121.0';

export const admin = createClient(Deno.env.get('SUPABASE_URL')!, JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!).default, { auth: { persistSession: false, autoRefreshToken: false } });
export const reply = (status: number, body: unknown) => Response.json(body, { status });

export async function who(req: Request): Promise<{ id: string } | Response> {
  const token = req.headers.get('authorization')?.replace(/^Bearer /i, '') ?? '';
  const { data: { user }, error } = await admin.auth.getUser(token);
  if (error || !user) return reply(401, { error: 'prijava' });
  // Token je već proveren iznad, pa se ovde samo čita.
  const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  const { aal } = JSON.parse(atob(part.padEnd(Math.ceil(part.length / 4) * 4, '=')));
  if (user.factors?.some((f) => f.status === 'verified') && aal !== 'aal2') return reply(403, { error: 'kod' });
  return { id: user.id };
}
