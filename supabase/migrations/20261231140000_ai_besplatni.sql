-- Više besplatnih modela. Svi preskaču onog ko ne radi, a kad se potroši novac za danas, besplatni i dalje odgovaraju.
create or replace function public.ai_preskoci(p_ko text, p_sekundi int) returns void language sql set search_path = '' as $$
  update public.ai_stanje set preskoci = preskoci || jsonb_build_object(p_ko, to_jsonb(now() + make_interval(secs => least(greatest(p_sekundi, 1), 3600))))
  where p_ko in ('claude', 'gemini', 'gemini-jaci', 'gemini-stariji', 'mistral', 'openrouter', 'or-besplatni', 'cf-gemma', 'cf-oss', 'groq-oss', 'groq-oss-mali', 'groq-qwen')
    and coalesce((preskoci ->> p_ko)::timestamptz, '-infinity') < now()
$$;

-- p_besplatni: server ima bar jedan besplatan model za ovo pitanje. Tada odgovor `samo_besplatni` znači da se plaćeni više ne smeju pitati danas.
create function public.ai_uzmi(p_user uuid, p_vrsta text, p_besplatni boolean) returns jsonb language plpgsql set search_path = '' as $$
declare
  d date := (now() at time zone 'utc')::date;
  k text := privatno.plan_za(p_user);
  p public.planovi; s public.ai_stanje;
  lim int; n int; sme bigint; potroseno bigint;
begin
  select * into strict p from public.planovi where kod = k;
  select * into strict s from public.ai_stanje;
  lim := case p_vrsta when 'poruka' then p.poruke when 'predlog' then p.predlozi when 'alat' then p.alati when 'posta' then p.posta when 'slika' then p.slike end;
  if lim is null then raise exception 'nepoznata vrsta'; end if;
  if lim = 0 then return jsonb_build_object('ishod', 'plan', 'plan', k); end if;
  select z.sme, z.potroseno into sme, potroseno from privatno.ai_za_danas() z;
  if k = 'free' then sme := sme * s.za_besplatne / 100; end if;
  if potroseno >= sme and not p_besplatni then return jsonb_build_object('ishod', 'svi', 'plan', k); end if;
  insert into public.ai_dani as a (user_id, dan, vrsta, broj) values (p_user, d, p_vrsta, 1)
    on conflict (user_id, dan, vrsta) do update set broj = a.broj + 1 where a.broj < lim
    returning broj into n;
  return jsonb_build_object('ishod', case when n is null then 'licno' else 'ok' end, 'plan', k, 'znakova', p.znakova, 'izlaz', p.izlaz, 'ostalo', lim - coalesce(n, lim), 'preskoci', s.preskoci, 'samo_besplatni', potroseno >= sme);
end $$;
revoke all on function public.ai_uzmi(uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.ai_uzmi(uuid, text, boolean) to service_role;

-- Stara verzija servera zove funkciju sa dva podatka.
create or replace function public.ai_uzmi(p_user uuid, p_vrsta text) returns jsonb language sql set search_path = '' as $$ select public.ai_uzmi(p_user, p_vrsta, false) $$;
