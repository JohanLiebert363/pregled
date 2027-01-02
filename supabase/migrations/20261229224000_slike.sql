-- Pregled 2.7: lista ili račun sa fotografije. Slika se ne čuva, broji se samo koliko ih je pročitano.
alter table public.planovi add column slike int not null default 0 check (slike >= 0);
update public.planovi set slike = case kod when 'free' then 3 when 'pro' then 20 else 60 end;
alter table public.ai_dani drop constraint ai_dani_vrsta_check, add constraint ai_dani_vrsta_check check (vrsta in ('poruka', 'predlog', 'alat', 'posta', 'slika'));

create or replace function public.ai_zauzmi(p_user uuid, p_vrsta text, p_all integer) returns jsonb language plpgsql set search_path = '' as $$
declare
  d date := (now() at time zone 'utc')::date;
  k text := privatno.plan_za(p_user);
  p public.planovi;
  lim int; n int; ukupno int;
begin
  select * into strict p from public.planovi where kod = k;
  lim := case p_vrsta when 'poruka' then p.poruke when 'predlog' then p.predlozi when 'alat' then p.alati when 'posta' then p.posta when 'slika' then p.slike end;
  if lim is null then raise exception 'nepoznata vrsta'; end if;
  if lim = 0 then return jsonb_build_object('ishod', 'plan', 'plan', k); end if;
  select coalesce(sum(broj), 0) into ukupno from public.ai_dani where dan = d;
  if k = 'free' then p_all := p_all * 6 / 10; end if;
  if ukupno >= p_all then return jsonb_build_object('ishod', 'svi', 'plan', k); end if;
  insert into public.ai_dani as a (user_id, dan, vrsta, broj) values (p_user, d, p_vrsta, 1)
    on conflict (user_id, dan, vrsta) do update set broj = a.broj + 1 where a.broj < lim
    returning broj into n;
  return jsonb_build_object('ishod', case when n is null then 'licno' else 'ok' end, 'plan', k, 'znakova', p.znakova, 'izlaz', p.izlaz, 'ostalo', lim - coalesce(n, lim));
end $$;
revoke all on function public.ai_zauzmi(uuid, text, integer) from public, anon, authenticated;
grant execute on function public.ai_zauzmi(uuid, text, integer) to service_role;
