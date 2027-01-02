-- Pregled 2.0: tri plana, beleške o korisniku po nalogu i Posao (firme, klijenti, upiti), po uzoru na LeadFlow.
create schema if not exists privatno; -- nije izložena kroz API
revoke all on schema privatno from public, anon;
grant usage on schema privatno to authenticated, service_role;

-- ---- Planovi --------------------------------------------------------------
-- Dnevni brojevi se menjaju ovde, bez nove verzije aplikacije.
create table public.planovi (
  kod text primary key check (kod in ('free', 'pro', 'business')),
  poruke int not null check (poruke >= 0),     -- pitanja asistentu
  predlozi int not null check (predlozi >= 0), -- rezime dana i saveti koji se prave sami
  alati int not null check (alati >= 0),       -- plan nedelje, pisanje, sažimanje, prevod
  posta int not null check (posta >= 0),       -- čitanja nove pošte
  znakova int not null, izlaz int not null     -- dužina pitanja i odgovora
);
insert into public.planovi values ('free', 5, 10, 0, 0, 12000, 700), ('pro', 10, 30, 10, 0, 24000, 2000), ('business', 30, 60, 30, 60, 24000, 2000);
alter table public.planovi enable row level security;
revoke all on public.planovi from anon, authenticated;
grant select on public.planovi to anon, authenticated;
create policy "Planove vide svi" on public.planovi for select to anon, authenticated using (true);

alter table public.pretplate add column plan text not null default 'pro' check (plan in ('pro', 'business'));
alter table public.ai_dani add column vrsta text not null default 'poruka' check (vrsta in ('poruka', 'predlog', 'alat', 'posta'));
alter table public.ai_dani drop constraint ai_dani_pkey, add primary key (user_id, dan, vrsta);

create function privatno.plan_za(p_user uuid) returns text language sql stable set search_path = '' as $$
  select coalesce((select p.plan from public.pretplate p where p.user_id = p_user and (p.do_kada is null or p.do_kada > now())), 'free')
$$;
revoke all on function privatno.plan_za(uuid) from public, anon, authenticated;
grant execute on function privatno.plan_za(uuid) to service_role;

-- Zauzme jedno AI pitanje. Ishod: ok, plan (nije u paketu), licno (potrošen dnevni broj) ili svi (zajednički limit).
create function public.ai_zauzmi(p_user uuid, p_vrsta text, p_all int) returns jsonb language plpgsql set search_path = '' as $$
declare
  d date := (now() at time zone 'utc')::date;
  k text := privatno.plan_za(p_user);
  p public.planovi;
  lim int; n int; ukupno int;
begin
  select * into strict p from public.planovi where kod = k;
  lim := case p_vrsta when 'poruka' then p.poruke when 'predlog' then p.predlozi when 'alat' then p.alati when 'posta' then p.posta end;
  if lim is null then raise exception 'nepoznata vrsta'; end if;
  if lim = 0 then return jsonb_build_object('ishod', 'plan', 'plan', k); end if;
  -- Besplatni nalozi dobijaju najviše 60% zajedničkog limita, da ih mnogo ne bi potrošilo pitanja onih koji plaćaju.
  select coalesce(sum(broj), 0) into ukupno from public.ai_dani where dan = d;
  if k = 'free' then p_all := p_all * 6 / 10; end if;
  if ukupno >= p_all then return jsonb_build_object('ishod', 'svi', 'plan', k); end if;
  insert into public.ai_dani as a (user_id, dan, vrsta, broj) values (p_user, d, p_vrsta, 1)
    on conflict (user_id, dan, vrsta) do update set broj = a.broj + 1 where a.broj < lim
    returning broj into n;
  return jsonb_build_object('ishod', case when n is null then 'licno' else 'ok' end, 'plan', k, 'znakova', p.znakova, 'izlaz', p.izlaz, 'ostalo', lim - coalesce(n, lim));
end $$;
-- Vrati zauzeto pitanje kad AI nije odgovorio.
create function public.ai_vrati(p_user uuid, p_vrsta text) returns void language sql set search_path = '' as $$
  update public.ai_dani set broj = greatest(broj - 1, 0) where user_id = p_user and dan = (now() at time zone 'utc')::date and vrsta = p_vrsta
$$;
revoke all on function public.ai_zauzmi(uuid, text, int), public.ai_vrati(uuid, text) from public, anon, authenticated;
grant execute on function public.ai_zauzmi(uuid, text, int), public.ai_vrati(uuid, text) to service_role;
grant select on public.planovi to service_role;

-- ---- Ko sme šta -----------------------------------------------------------
create function privatno.moj_plan() returns text language sql stable security definer set search_path = '' as $$ select privatno.plan_za((select auth.uid())) $$;
-- Ako je uključena prijava u dva koraka, sama lozinka nije dovoljna ni za čitanje podataka.
create function privatno.siguran() returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2' or not exists (select 1 from auth.mfa_factors f where f.user_id = (select auth.uid()) and f.status = 'verified')
$$;
revoke all on function privatno.moj_plan(), privatno.siguran() from public, anon;
grant execute on function privatno.moj_plan(), privatno.siguran() to authenticated;

drop policy "Svoju pretplatu" on public.pretplate;
create policy "Svoju pretplatu" on public.pretplate for select to authenticated using (user_id = (select auth.uid()) and (select privatno.siguran()));

-- ---- Beleške o korisniku --------------------------------------------------
create table public.profili (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  ime text not null default '' check (length(ime) <= 24),
  o_meni text not null default '' check (length(o_meni) <= 1500),
  pamti text[] not null default '{}' check (cardinality(pamti) <= 40 and length(array_to_string(pamti, '')) <= 12000),
  izmenjeno timestamptz not null default now()
);

-- ---- Posao ----------------------------------------------------------------
-- Strani ključevi nose i user_id, jer provera stranog ključa u Postgresu ne gleda pravila za redove.
create table public.firme (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  naziv text not null check (length(btrim(naziv)) between 1 and 120),
  mejl text check (length(mejl) <= 254), telefon text check (length(telefon) <= 40),
  valuta text not null default 'RSD' check (valuta in ('RSD', 'EUR', 'HUF', 'USD')),
  napravljeno timestamptz not null default now(), izmenjeno timestamptz not null default now(),
  unique (user_id, id)
);
create table public.klijenti (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  firma_id uuid not null,
  ime text not null check (length(btrim(ime)) between 1 and 120),
  mejl text check (length(mejl) <= 254 and mejl = lower(mejl)), telefon text check (length(telefon) <= 40),
  adresa text check (length(adresa) <= 300), beleska text check (length(beleska) <= 2000),
  napravljeno timestamptz not null default now(), izmenjeno timestamptz not null default now(),
  unique (user_id, id), unique (user_id, firma_id, id),
  foreign key (user_id, firma_id) references public.firme (user_id, id) on delete cascade
);
create table public.upiti (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  firma_id uuid not null, klijent_id uuid not null,
  posao text not null check (length(btrim(posao)) between 1 and 160),
  poruka text check (length(poruka) <= 4000),
  izvor text not null default 'telefon' check (izvor in ('telefon', 'mejl', 'viber', 'whatsapp', 'instagram', 'facebook', 'preporuka', 'sajt', 'drugo')),
  faza text not null default 'nov' check (faza in ('nov', 'kontakt', 'ponuda', 'dogovor', 'dobijen', 'izgubljen')),
  vrednost numeric(12, 2) check (vrednost >= 0),
  razlog text check (length(razlog) <= 300),
  podseti date, podseti_sta text check (length(podseti_sta) <= 200),
  javljeno timestamptz, zatvoreno timestamptz,
  napravljeno timestamptz not null default now(), izmenjeno timestamptz not null default now(),
  unique (user_id, id),
  foreign key (user_id, firma_id, klijent_id) references public.klijenti (user_id, firma_id, id) on delete cascade
);
create table public.istorija (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  upit_id uuid not null,
  vrsta text not null default 'beleska' check (vrsta in ('beleska', 'faza', 'kontakt')),
  tekst text not null check (length(btrim(tekst)) between 1 and 2000),
  napravljeno timestamptz not null default now(),
  foreign key (user_id, upit_id) references public.upiti (user_id, id) on delete cascade
);
create index klijenti_firma on public.klijenti (user_id, firma_id);
create index upiti_klijent on public.upiti (user_id, firma_id, klijent_id);
create index istorija_upit on public.istorija (user_id, upit_id, napravljeno);

create function privatno.izmena() returns trigger language plpgsql set search_path = '' as $$ begin new.izmenjeno := now(); return new; end $$;
-- Vreme prvog javljanja i zatvaranja prati fazu, kao u LeadFlow-u.
create function privatno.faza() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.faza <> old.faza then
    new.zatvoreno := case when new.faza in ('dobijen', 'izgubljen') then now() end;
    if new.faza not in ('nov', 'izgubljen') then new.javljeno := coalesce(new.javljeno, now()); end if;
    if new.faza <> 'izgubljen' then new.razlog := null; end if;
    if new.zatvoreno is not null then new.podseti := null; new.podseti_sta := null; end if;
  end if;
  return new;
end $$;
create function privatno.zapisi_fazu() returns trigger language plpgsql set search_path = '' as $$
begin insert into public.istorija (user_id, upit_id, vrsta, tekst) values (new.user_id, new.id, 'faza', new.faza); return null; end $$;
-- Gornja granica po korisniku, da jedan nalog ne napuni bazu.
create function privatno.najvise() returns trigger language plpgsql security definer set search_path = '' as $$
declare n bigint;
begin
  execute format('select count(*) from public.%I where user_id = $1', tg_table_name) into n using new.user_id;
  if n >= tg_argv[0]::bigint then raise exception 'previse' using errcode = 'P0001'; end if;
  return new;
end $$;
revoke all on function privatno.izmena(), privatno.faza(), privatno.zapisi_fazu(), privatno.najvise() from public, anon, authenticated;

create trigger izmena before update on public.profili for each row execute function privatno.izmena();
create trigger izmena before update on public.firme for each row execute function privatno.izmena();
create trigger izmena before update on public.klijenti for each row execute function privatno.izmena();
create trigger izmena before update on public.upiti for each row execute function privatno.izmena();
create trigger faza before insert or update on public.upiti for each row execute function privatno.faza();
create trigger zapisi after update of faza on public.upiti for each row when (old.faza is distinct from new.faza) execute function privatno.zapisi_fazu();
create trigger najvise before insert on public.firme for each row execute function privatno.najvise('20');
create trigger najvise before insert on public.klijenti for each row execute function privatno.najvise('5000');
create trigger najvise before insert on public.upiti for each row execute function privatno.najvise('10000');
create trigger najvise before insert on public.istorija for each row execute function privatno.najvise('50000');

-- Svako vidi i menja samo svoje. Posle isteka Business plana podaci mogu da se čitaju i brišu, ali ne i dopunjuju.
do $$
declare t text; pisanje text;
begin
  foreach t in array array['profili', 'firme', 'klijenti', 'upiti', 'istorija'] loop
    pisanje := case when t = 'profili' then '' else ' and (select privatno.moj_plan()) = ''business''' end;
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant select, delete on public.%I to service_role', t);
    execute format('create policy "Čita svoje" on public.%I for select to authenticated using (user_id = (select auth.uid()) and (select privatno.siguran()))', t);
    execute format('create policy "Briše svoje" on public.%I for delete to authenticated using (user_id = (select auth.uid()) and (select privatno.siguran()))', t);
    execute format('create policy "Dodaje svoje" on public.%I for insert to authenticated with check (user_id = (select auth.uid()) and (select privatno.siguran())%s)', t, pisanje);
    execute format('create policy "Menja svoje" on public.%I for update to authenticated using (user_id = (select auth.uid()) and (select privatno.siguran())%s) with check (user_id = (select auth.uid()) and (select privatno.siguran())%s)', t, pisanje, pisanje);
  end loop;
end $$;
revoke update on public.istorija from authenticated; -- istorija se dopunjuje, ne prepravlja
