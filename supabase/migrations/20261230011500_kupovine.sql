-- Pretplate kupljene u Google Play-u. Upisuje ih samo funkcija `placanje`, pošto kupovinu proveri kod Google-a.
create table public.kupovine (
  user_id uuid primary key references auth.users (id) on delete cascade,
  token text not null unique check (length(token) between 20 and 1000), -- jedna kupovina važi za jedan nalog
  plan text not null check (plan in ('pro', 'business')),
  stanje text not null check (stanje in ('aktivna', 'odlozena', 'otkazana', 'stala', 'pauza', 'istekla')),
  istice timestamptz not null,
  obnavlja boolean not null,
  proba boolean not null default false, -- kupovina test naloga, bez naplate
  provereno timestamptz not null default now()
);
alter table public.kupovine enable row level security;
revoke all on public.kupovine from anon, authenticated;
grant select (plan, stanje, istice, obnavlja) on public.kupovine to authenticated; -- token ne izlazi sa servera
grant select on public.kupovine to service_role;
create policy "Svoju kupovinu" on public.kupovine for select to authenticated using (user_id = (select auth.uid()) and (select privatno.siguran()));

alter table public.pretplate add column play boolean not null default false; -- plaćena preko Google Play-a

-- Koliko je puta ko danas tražio proveru, da niko ne potroši ograničenje kod Google-a. Vidi samo server.
create table public.kupovine_dani (
  user_id uuid not null references auth.users (id) on delete cascade,
  dan date not null default (now() at time zone 'utc')::date,
  broj int not null default 0,
  primary key (user_id, dan)
);
alter table public.kupovine_dani enable row level security;
revoke all on public.kupovine_dani from anon, authenticated;

create function public.kupovina_sme(p_user uuid) returns boolean language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'utc')::date; n int;
begin
  delete from public.kupovine_dani where user_id = p_user and dan < d;
  insert into public.kupovine_dani as k (user_id, dan, broj) values (p_user, d, 1)
    on conflict (user_id, dan) do update set broj = k.broj + 1 where k.broj < 100 returning broj into n;
  return n is not null;
end $$;

-- Upiše šta je Google rekao o kupovini. 'ok', 'ne-vazi', 'tudje' (pripada drugom nalogu) ili 'vec-ima' (već važi druga pretplata).
-- Plan važi najviše tri dana od provere, pa povraćaj novca i otkazivanje stignu i bez obaveštenja od Google-a.
create function public.kupovina_upisi(p_user uuid, p_token text, p_stari text, p_vlasnik text, p_plan text, p_stanje text, p_istice timestamptz, p_obnavlja boolean, p_proba boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare
  k public.kupovine;
  vazi boolean := p_stanje in ('aktivna', 'odlozena', 'otkazana') and p_istice > now();
  kraj timestamptz;
begin
  perform pg_advisory_xact_lock(hashtextextended('kupovina', 0)); -- jedna po jedna, da dva naloga ne upišu isto
  -- Kupljeno za drugi nalog. Ako je taj nalog obrisan, kupac sme da je prenese na novi.
  if p_vlasnik is not null and p_vlasnik <> p_user::text and exists (select 1 from auth.users u where u.id::text = p_vlasnik) then return 'tudje'; end if;
  if exists (select 1 from public.kupovine x where x.token = p_token and x.user_id <> p_user) then return 'tudje'; end if;

  select * into k from public.kupovine x where x.user_id = p_user;
  if found and k.token <> p_token then
    if not vazi then return 'ne-vazi'; end if; -- stara, već zamenjena kupovina
    if k.stanje in ('aktivna', 'odlozena', 'otkazana') and k.istice > now() and k.token is distinct from p_stari and (k.plan = 'business' or p_plan = 'pro') then return 'vec-ima'; end if;
  elsif not found and not vazi then return 'ne-vazi';
  end if;

  insert into public.kupovine (user_id, token, plan, stanje, istice, obnavlja, proba, provereno) values (p_user, p_token, p_plan, p_stanje, p_istice, p_obnavlja, p_proba, now())
    on conflict (user_id) do update set token = excluded.token, plan = excluded.plan, stanje = excluded.stanje, istice = excluded.istice, obnavlja = excluded.obnavlja, proba = excluded.proba, provereno = now();

  if not vazi then
    delete from public.pretplate where user_id = p_user and play;
    return 'ne-vazi';
  end if;
  -- Obnavljanje ume da kasni koji sat, pa pretplata koja se obnavlja dobija dan više.
  kraj := least(p_istice + case when p_obnavlja and not p_proba then interval '1 day' else interval '0' end, now() + interval '3 days');
  -- Plan koji je vlasnik sam dodelio se ne dira.
  insert into public.pretplate as p (user_id, plan, do_kada, probna, play) values (p_user, p_plan, kraj, false, true)
    on conflict (user_id) do update set plan = excluded.plan, do_kada = excluded.do_kada, probna = false, play = true where p.play or p.probna or p.do_kada <= now();
  return 'ok';
end $$;
revoke all on function public.kupovina_sme(uuid) from public, anon, authenticated;
revoke all on function public.kupovina_upisi(uuid, text, text, text, text, text, timestamptz, boolean, boolean) from public, anon, authenticated;
grant execute on function public.kupovina_sme(uuid) to service_role;
grant execute on function public.kupovina_upisi(uuid, text, text, text, text, text, timestamptz, boolean, boolean) to service_role;

-- Kao ranije, a probni plan izabran posle istekle kupovine više nije kupljen.
create or replace function privatno.promeni_plan(p_plan text) returns text language plpgsql security definer set search_path = '' as $$
declare u uuid := (select auth.uid());
begin
  if u is null or not privatno.siguran() then raise exception 'prijava' using errcode = '42501'; end if;
  if not privatno.probni() then raise exception 'nije-probni' using errcode = '42501'; end if;
  if p_plan is null or p_plan not in ('free', 'pro', 'business') then raise exception 'plan' using errcode = '22023'; end if;
  if exists (select 1 from public.pretplate where user_id = u and not probna and (do_kada is null or do_kada > now())) then raise exception 'placen' using errcode = '42501'; end if;
  if p_plan = 'free' then delete from public.pretplate where user_id = u and probna;
  else insert into public.pretplate (user_id, plan, probna) values (u, p_plan, true) on conflict (user_id) do update set plan = excluded.plan, probna = true, play = false, do_kada = null; end if;
  return privatno.plan_za(u);
end $$;
