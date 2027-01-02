-- Pregled 2.12: AI za hiljade korisnika. Umesto broja pitanja za sve, troši se mesečni budžet u dolarima, a pitanje više ne sabira tuđe redove.
-- Budžet se menja bez nove verzije: update public.ai_stanje set mesecno_dolara = 200;
alter table public.ai_stanje add column mesecno_dolara numeric not null default 30 check (mesecno_dolara >= 0),
  add column za_besplatne int not null default 60 check (za_besplatne between 0 and 100), -- posle ovog dela dnevnog novca AI imaju samo Pro i Business
  add column preskoci jsonb not null default '{}'; -- {"gemini": do kada je svi preskaču}

-- Jedan red po danu: koliko je potrošeno, u milionitim delovima dolara. Bez podataka o korisniku.
create table public.ai_potrosnja (dan date primary key, mikro bigint not null default 0 check (mikro >= 0), pitanja int not null default 0);
alter table public.ai_potrosnja enable row level security;
revoke all on public.ai_potrosnja from anon, authenticated;
grant select, insert, update, delete on public.ai_potrosnja to service_role;

/* Koliko sme danas: ostatak mesečnog novca podeljen na preostale dane, pa mirniji dani ostavljaju više za kasnije. */
create function privatno.ai_za_danas() returns table (sme bigint, potroseno bigint) language sql stable set search_path = '' as $$
  with d as (select (now() at time zone 'utc')::date as dan), m as (
    select coalesce(sum(p.mikro) filter (where p.dan < d.dan), 0) as ranije, coalesce(sum(p.mikro) filter (where p.dan = d.dan), 0) as danas
    from d left join public.ai_potrosnja p on p.dan >= date_trunc('month', d.dan)::date and p.dan <= d.dan)
  select (greatest(s.mesecno_dolara * 1000000 - m.ranije, 0) / ((date_trunc('month', d.dan) + interval '1 month')::date - d.dan))::bigint, m.danas::bigint from d, m, public.ai_stanje s
$$;
revoke all on function privatno.ai_za_danas() from public, anon, authenticated;
grant execute on function privatno.ai_za_danas() to service_role;

create function public.ai_uzmi(p_user uuid, p_vrsta text) returns jsonb language plpgsql set search_path = '' as $$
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
  if potroseno >= sme then return jsonb_build_object('ishod', 'svi', 'plan', k); end if;
  insert into public.ai_dani as a (user_id, dan, vrsta, broj) values (p_user, d, p_vrsta, 1)
    on conflict (user_id, dan, vrsta) do update set broj = a.broj + 1 where a.broj < lim
    returning broj into n;
  return jsonb_build_object('ishod', case when n is null then 'licno' else 'ok' end, 'plan', k, 'znakova', p.znakova, 'izlaz', p.izlaz, 'ostalo', lim - coalesce(n, lim), 'preskoci', s.preskoci);
end $$;

-- Posle odgovora. Prvi odgovor u danu briše brojeve starije od nedelju dana, da baza ne raste sa brojem korisnika.
create function public.ai_plati(p_mikro bigint) returns void language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'utc')::date; novo boolean;
begin
  insert into public.ai_potrosnja as a (dan, mikro, pitanja) values (d, greatest(p_mikro, 0), 1)
    on conflict (dan) do update set mikro = a.mikro + excluded.mikro, pitanja = a.pitanja + 1 returning pitanja = 1 into novo;
  if novo then
    delete from public.ai_dani where dan < d - 7;
    delete from public.kupovine_dani where dan < d - 7;
  end if;
end $$;

-- Kompanija koja ne radi ili kasni. Upis samo kad nešto menja, da hiljade istovremenih grešaka ne čekaju isti red.
create function public.ai_preskoci(p_ko text, p_sekundi int) returns void language sql set search_path = '' as $$
  update public.ai_stanje set preskoci = preskoci || jsonb_build_object(p_ko, to_jsonb(now() + make_interval(secs => least(greatest(p_sekundi, 1), 3600))))
  where p_ko in ('claude', 'gemini', 'gemini-jaci', 'mistral') and coalesce((preskoci ->> p_ko)::timestamptz, '-infinity') < now()
$$;
revoke all on function public.ai_uzmi(uuid, text), public.ai_plati(bigint), public.ai_preskoci(text, int) from public, anon, authenticated;
grant execute on function public.ai_uzmi(uuid, text), public.ai_plati(bigint), public.ai_preskoci(text, int) to service_role;
