-- Usklađivanje između telefona, samo za one koji ga uključe: obaveze, datumi, kupovina, navike, računi i ljudi.
-- Red je jedna stavka. Obrisana stavka ostaje kao prazan red, da i drugi telefon sazna da je obrisana.
create table public.stavke (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  vrsta text not null check (vrsta in ('obaveza', 'datum', 'kupovina', 'navika', 'racun', 'covek')),
  id text not null check (id ~ '^[A-Za-z0-9._-]{1,60}$'),
  podaci jsonb not null default '{}'::jsonb check (jsonb_typeof(podaci) = 'object' and octet_length(podaci::text) <= 8000),
  obrisano boolean not null default false,
  izmenjeno timestamptz not null default now(),
  primary key (user_id, vrsta, id)
);
create index stavke_novo on public.stavke (user_id, izmenjeno);
alter table public.stavke enable row level security;
revoke all on public.stavke from anon, authenticated;
grant select, delete on public.stavke to authenticated;
grant insert (vrsta, id, podaci, obrisano), update (vrsta, id, podaci, obrisano) on public.stavke to authenticated;
create policy "Čita svoje" on public.stavke for select to authenticated using (user_id = (select auth.uid()) and (select privatno.siguran()));
create policy "Briše svoje" on public.stavke for delete to authenticated using (user_id = (select auth.uid()) and (select privatno.siguran()));
create policy "Dodaje svoje" on public.stavke for insert to authenticated with check (user_id = (select auth.uid()) and (select privatno.siguran()));
create policy "Menja svoje" on public.stavke for update to authenticated using (user_id = (select auth.uid()) and (select privatno.siguran())) with check (user_id = (select auth.uid()) and (select privatno.siguran()));

create function privatno.stavka() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' and not exists (select 1 from public.stavke s where s.user_id = new.user_id and s.vrsta = new.vrsta and s.id = new.id)
    and (select count(*) from public.stavke s where s.user_id = new.user_id) >= 3000 then
    delete from public.stavke s where s.user_id = new.user_id and s.obrisano and s.izmenjeno < now() - interval '60 days';
    if (select count(*) from public.stavke s where s.user_id = new.user_id) >= 3000 then raise exception 'previse' using errcode = 'P0001'; end if;
  end if;
  new.podaci := case when new.obrisano then '{}'::jsonb else privatno.ocisti(new.podaci::text)::jsonb end;
  new.izmenjeno := clock_timestamp(); -- sat servera, jer satovi telefona umeju da se razlikuju
  return new;
end $$;
revoke all on function privatno.stavka() from public, anon, authenticated;
create trigger a_stavka before insert or update on public.stavke for each row execute function privatno.stavka();
