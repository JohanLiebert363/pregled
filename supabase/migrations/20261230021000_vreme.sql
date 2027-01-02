-- Prognoza preko našeg servera: jedna za sve u istom kraju (oko 10 km), pa hiljade telefona ne traže isto. Radi tek kad postoji ključ OPEN_METEO_KEY.
create table public.vreme_kes (
  mesto text primary key check (length(mesto) <= 20), -- zaokružena širina i dužina, bez podatka ko je pitao
  prognoza jsonb, od_prognoza timestamptz not null default '-infinity',
  vazduh jsonb, od_vazduh timestamptz not null default '-infinity',
  trazi_do timestamptz not null default '-infinity' -- neko je već pošao po novu
);
create table public.vreme_dani (dan date primary key, poziva int not null default 0);
alter table public.vreme_kes enable row level security;
alter table public.vreme_dani enable row level security;
revoke all on public.vreme_kes, public.vreme_dani from anon, authenticated;

/* Broji pozive ka servisu. Netačno znači da je dnevni broj potrošen. Prvi poziv u danu briše staro. */
create function public.vreme_broji(p_n int, p_dnevno int) returns boolean language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'utc')::date; n int;
begin
  insert into public.vreme_dani as v (dan, poziva) values (d, p_n) on conflict (dan) do update set poziva = v.poziva + excluded.poziva where v.poziva < p_dnevno returning poziva into n;
  if n = p_n then delete from public.vreme_kes where greatest(od_prognoza, trazi_do) < now() - interval '1 day'; delete from public.vreme_dani where dan < d - 60; end if;
  return n is not null;
end $$;

/* Vraća sačuvano i da li pozivalac treba da donese novo. Po novo ide samo jedan, a ostali za to vreme dobiju staru. Dnevno najviše p_dnevno poziva ka servisu. */
create function public.vreme_uzmi(p_mesto text, p_dnevno int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.vreme_kes; w boolean; a boolean;
begin
  select * into r from public.vreme_kes where mesto = p_mesto;
  w := coalesce(r.od_prognoza, '-infinity') < now() - interval '1 hour'; a := coalesce(r.od_vazduh, '-infinity') < now() - interval '4 hours';
  if w then
    insert into public.vreme_kes as k (mesto, trazi_do) values (p_mesto, now() + interval '15 seconds')
      on conflict (mesto) do update set trazi_do = excluded.trazi_do where k.trazi_do < now();
    w := found or r.prognoza is null; -- prvi put za ovaj kraj ne čeka se na drugog
  end if;
  w := w and public.vreme_broji(case when a then 3 else 2 end, p_dnevno);
  return jsonb_build_object('prognoza', case when r.od_prognoza > now() - interval '6 hours' then r.prognoza end, 'vazduh', case when r.od_vazduh > now() - interval '1 day' then r.vazduh end, 'donesi', w, 'i_vazduh', w and a);
end $$;
create function public.vreme_upisi(p_mesto text, p_prognoza jsonb, p_vazduh jsonb) returns void language sql security definer set search_path = '' as $$
  insert into public.vreme_kes as k (mesto, prognoza, od_prognoza, vazduh, od_vazduh) values (p_mesto, p_prognoza, now(), p_vazduh, case when p_vazduh is null then '-infinity'::timestamptz else now() end)
    on conflict (mesto) do update set prognoza = excluded.prognoza, od_prognoza = excluded.od_prognoza, trazi_do = '-infinity',
      vazduh = coalesce(excluded.vazduh, k.vazduh), od_vazduh = greatest(excluded.od_vazduh, k.od_vazduh)
$$;
revoke all on function public.vreme_uzmi(text, int), public.vreme_upisi(text, jsonb, jsonb), public.vreme_broji(int, int) from public, anon, authenticated;
grant execute on function public.vreme_uzmi(text, int), public.vreme_upisi(text, jsonb, jsonb), public.vreme_broji(int, int) to service_role;
