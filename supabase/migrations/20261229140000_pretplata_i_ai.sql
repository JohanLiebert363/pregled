-- Pretplata. Upisuje je samo server; korisnik vidi samo svoj red.
create table public.pretplate (
  user_id uuid primary key references auth.users (id) on delete cascade,
  do_kada timestamptz, -- null: bez isteka
  napravljeno timestamptz not null default now()
);
alter table public.pretplate enable row level security;
revoke all on public.pretplate from anon, authenticated;
grant select on public.pretplate to authenticated;
create policy "Svoju pretplatu" on public.pretplate for select to authenticated using ((select auth.uid()) = user_id);

-- Koliko je puta ko danas pitao AI. Bez pitanja i odgovora. Bez pravila, pa je vidi samo server.
create table public.ai_dani (
  user_id uuid not null references auth.users (id) on delete cascade,
  dan date not null default (now() at time zone 'utc')::date,
  broj int not null default 0,
  primary key (user_id, dan)
);
alter table public.ai_dani enable row level security;
revoke all on public.ai_dani from anon, authenticated;
create index ai_dani_dan on public.ai_dani (dan);

-- Zauzme jedno pitanje. 'ok', 'licno' (potrošen dnevni broj) ili 'svi' (dostignut zajednički limit, da račun ne poraste).
create function public.ai_zauzmi(p_user uuid, p_free int, p_plus int, p_all int) returns text
language plpgsql set search_path = '' as $$
declare
  d date := (now() at time zone 'utc')::date;
  lim int := case when exists (select 1 from public.pretplate p where p.user_id = p_user and (p.do_kada is null or p.do_kada > now())) then p_plus else p_free end;
  n int;
begin
  if (select coalesce(sum(broj), 0) from public.ai_dani where dan = d) >= p_all then return 'svi'; end if;
  insert into public.ai_dani as a (user_id, dan, broj) values (p_user, d, 1)
    on conflict (user_id, dan) do update set broj = a.broj + 1 where a.broj < lim
    returning broj into n;
  return case when n is null then 'licno' else 'ok' end;
end $$;
revoke all on function public.ai_zauzmi(uuid, int, int, int) from public, anon, authenticated;
grant execute on function public.ai_zauzmi(uuid, int, int, int) to service_role;
grant select, insert, update, delete on public.pretplate, public.ai_dani to service_role;
