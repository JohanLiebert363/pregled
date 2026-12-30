-- Pozovi prijatelje: ko dovede troje novih korisnika, jednom dobija popust na plan. Sam popust je ponuda u Google Play-u, a ovde se samo broji.
-- Prijatelj se računa kad: dođe preko linka, ima nov nalog sa potvrđenim mejlom, na telefonu koji nije već brojan i nije onaj koji poziva, i vrati se bar 20 sati kasnije.
create table public.pozivi_kodovi (
  user_id uuid primary key references auth.users (id) on delete cascade,
  kod text not null unique check (kod ~ '^[A-HJ-NP-Z2-9]{8}$'),
  uredjaj text check (uredjaj ~ '^[0-9a-f]{64}$'), -- otisak telefona koji poziva, da ne pozove sam sebe
  osvojeno timestamptz, -- ostaje i ako prijatelj kasnije obriše nalog
  iskorisceno text -- oznaka kupovine na koju je popust otišao
);
create table public.pozivi (
  pozvani uuid primary key references auth.users (id) on delete cascade, -- jedan nalog se računa jednom
  pozvao uuid not null references public.pozivi_kodovi (user_id) on delete cascade,
  uredjaj text not null unique check (uredjaj ~ '^[0-9a-f]{64}$'), -- jedan telefon se računa jednom
  napravljeno timestamptz not null default now(),
  priznat timestamptz,
  check (pozvani <> pozvao)
);
create index pozivi_pozvao on public.pozivi (pozvao);
alter table public.pozivi_kodovi enable row level security;
alter table public.pozivi enable row level security;
revoke all on public.pozivi_kodovi, public.pozivi from anon, authenticated;

-- Moj kod i dokle sam stigao. Ko su prijatelji se ne otkriva.
create function privatno.poziv_moj(p_uredjaj text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := (select auth.uid()); k public.pozivi_kodovi; slova text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; b bytea;
begin
  if u is null or not privatno.siguran() then raise exception 'prijava' using errcode = '42501'; end if;
  if p_uredjaj is not null and p_uredjaj !~ '^[0-9a-f]{64}$' then raise exception 'uredjaj' using errcode = '22023'; end if;
  while not exists (select 1 from public.pozivi_kodovi x where x.user_id = u) loop
    b := decode(replace(gen_random_uuid()::text, '-', ''), 'hex');
    insert into public.pozivi_kodovi (user_id, kod, uredjaj)
      values (u, (select string_agg(substr(slova, get_byte(b, i) % 32 + 1, 1), '') from unnest(array[0, 1, 2, 3, 4, 5, 10, 11]) i), p_uredjaj) on conflict do nothing; -- bajtovi 6 i 8 nisu slučajni
  end loop;
  update public.pozivi_kodovi x set uredjaj = p_uredjaj where x.user_id = u and p_uredjaj is not null and x.uredjaj is distinct from p_uredjaj;
  select * into k from public.pozivi_kodovi x where x.user_id = u;
  return jsonb_build_object('kod', k.kod, 'treba', 3, 'osvojeno', k.osvojeno is not null, 'iskorisceno', k.iskorisceno is not null,
    'priznato', (select count(*) from public.pozivi p where p.pozvao = u and p.priznat is not null),
    'ceka', (select count(*) from public.pozivi p where p.pozvao = u and p.priznat is null));
end $$;

-- Javlja telefon prijatelja: prvi put upiše poziv, a posle 20 sati ga prizna. 'ceka' (javi se opet), 'priznat' ili 'ne-vazi'.
create function privatno.poziv_javi(p_kod text, p_uredjaj text) returns text language plpgsql security definer set search_path = '' as $$
declare u uuid := (select auth.uid()); k public.pozivi_kodovi; p public.pozivi;
begin
  if u is null or not privatno.siguran() then raise exception 'prijava' using errcode = '42501'; end if;
  if p_uredjaj is null or p_uredjaj !~ '^[0-9a-f]{64}$' then raise exception 'uredjaj' using errcode = '22023'; end if;
  select * into p from public.pozivi x where x.pozvani = u;
  if not found then
    select * into k from public.pozivi_kodovi x where x.kod = p_kod;
    if not found or k.user_id = u or k.uredjaj is not distinct from p_uredjaj then return 'ne-vazi'; end if;
    -- Telefon sa kog neko već poziva nije nov korisnik.
    if exists (select 1 from public.pozivi_kodovi x where x.uredjaj = p_uredjaj and x.user_id <> u) then return 'ne-vazi'; end if;
    if not exists (select 1 from auth.users a where a.id = u and a.email_confirmed_at is not null and a.created_at > now() - interval '7 days') then return 'ne-vazi'; end if;
    insert into public.pozivi (pozvani, pozvao, uredjaj) values (u, k.user_id, p_uredjaj) on conflict do nothing;
    return case when found then 'ceka' else 'ne-vazi' end;
  end if;
  if p.priznat is not null then return 'priznat'; end if;
  if p.napravljeno > now() - interval '20 hours' then return 'ceka'; end if;
  perform 1 from public.pozivi_kodovi x where x.user_id = p.pozvao for update; -- da se dva prijatelja istovremeno ne prebroje pogrešno
  -- Ako je u međuvremenu sa istog telefona počeo da poziva onaj ko je poslao link, to je isti čovek.
  if exists (select 1 from public.pozivi_kodovi x where x.user_id = p.pozvao and x.uredjaj = p.uredjaj) then return 'ne-vazi'; end if;
  update public.pozivi x set priznat = now() where x.pozvani = u;
  update public.pozivi_kodovi x set osvojeno = now() where x.user_id = p.pozvao and x.osvojeno is null and (select count(*) from public.pozivi q where q.pozvao = p.pozvao and q.priznat is not null) >= 3;
  return 'priznat';
end $$;
revoke all on function privatno.poziv_moj(text), privatno.poziv_javi(text, text) from public, anon;
grant execute on function privatno.poziv_moj(text), privatno.poziv_javi(text, text) to authenticated;
create function public.poziv_moj(p_uredjaj text default null) returns jsonb language sql set search_path = '' as $$ select privatno.poziv_moj(p_uredjaj) $$;
create function public.poziv_javi(p_kod text, p_uredjaj text) returns text language sql set search_path = '' as $$ select privatno.poziv_javi(p_kod, p_uredjaj) $$;
revoke all on function public.poziv_moj(text), public.poziv_javi(text, text) from public, anon;
grant execute on function public.poziv_moj(text), public.poziv_javi(text, text) to authenticated;

-- Za funkciju `placanje`: sme li ova kupovina da ima popust. Uz p_upisi popust se potroši na nju. Ista kupovina sme da pita više puta.
create function public.poziv_popust(p_user uuid, p_token text, p_upisi boolean) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if p_upisi then update public.pozivi_kodovi x set iskorisceno = p_token where x.user_id = p_user and x.osvojeno is not null and x.iskorisceno is null; end if;
  return exists (select 1 from public.pozivi_kodovi x where x.user_id = p_user and x.osvojeno is not null and (x.iskorisceno is null or x.iskorisceno = p_token));
end $$;
revoke all on function public.poziv_popust(uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.poziv_popust(uuid, text, boolean) to service_role;
