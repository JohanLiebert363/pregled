-- Probni režim: dok je uključen, svaki prijavljen korisnik sam bira svoj plan u aplikaciji.
-- Gasi se sa: update public.rezim set probni = false;  Tada probni planovi odmah prestaju da važe, a plaćeni ostaju.
create table public.rezim (jedini boolean primary key default true check (jedini), probni boolean not null default false);
insert into public.rezim (probni) values (true);
alter table public.rezim enable row level security;
revoke all on public.rezim from anon, authenticated;
grant select on public.rezim to anon, authenticated, service_role;
create policy "Rezim vide svi" on public.rezim for select to anon, authenticated using (true);

alter table public.pretplate add column probna boolean not null default false; -- izabrana u probnom režimu, nije plaćena

create function privatno.probni() returns boolean language sql stable security definer set search_path = '' as $$ select coalesce((select r.probni from public.rezim r), false) $$;
revoke all on function privatno.probni() from public, anon;
grant execute on function privatno.probni() to authenticated, service_role;

create or replace function privatno.plan_za(p_user uuid) returns text language sql stable set search_path = '' as $$
  select coalesce((select p.plan from public.pretplate p where p.user_id = p_user and (p.do_kada is null or p.do_kada > now()) and (not p.probna or privatno.probni())), 'free')
$$;
alter policy "Svoju pretplatu" on public.pretplate using (user_id = (select auth.uid()) and (select privatno.siguran()) and (not probna or (select privatno.probni())));

-- Menja samo plan onoga ko zove. Plaćen plan se ovde ne dira.
create function privatno.promeni_plan(p_plan text) returns text language plpgsql security definer set search_path = '' as $$
declare u uuid := (select auth.uid());
begin
  if u is null or not privatno.siguran() then raise exception 'prijava' using errcode = '42501'; end if;
  if not privatno.probni() then raise exception 'nije-probni' using errcode = '42501'; end if;
  if p_plan is null or p_plan not in ('free', 'pro', 'business') then raise exception 'plan' using errcode = '22023'; end if;
  if exists (select 1 from public.pretplate where user_id = u and not probna and (do_kada is null or do_kada > now())) then raise exception 'placen' using errcode = '42501'; end if;
  if p_plan = 'free' then delete from public.pretplate where user_id = u and probna;
  else insert into public.pretplate (user_id, plan, probna) values (u, p_plan, true) on conflict (user_id) do update set plan = excluded.plan, probna = true, do_kada = null; end if;
  return privatno.plan_za(u);
end $$;
revoke all on function privatno.promeni_plan(text) from public, anon;
grant execute on function privatno.promeni_plan(text) to authenticated;
create function public.promeni_plan(p_plan text) returns text language sql set search_path = '' as $$ select privatno.promeni_plan(p_plan) $$;
revoke all on function public.promeni_plan(text) from public, anon;
grant execute on function public.promeni_plan(text) to authenticated;
