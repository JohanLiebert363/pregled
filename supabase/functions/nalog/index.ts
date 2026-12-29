// Briše nalog onoga ko zove. Pretplata i brojači se brišu sa njim.
import { admin, reply, who } from './ko.ts';

Deno.serve(async (req) => {
  if (req.method !== 'DELETE') return reply(405, { error: 'metod' });
  const me = await who(req);
  if (me instanceof Response) return me;
  const { error } = await admin.auth.admin.deleteUser(me.id);
  if (error) { console.error('nalog', error.message); return reply(500, { error: 'brisanje' }); }
  return reply(200, { ok: true });
});
