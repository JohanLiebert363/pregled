-- Spisak mesta za pretragu, umesto plaćenog servisa. Podaci: GeoNames (CC BY 4.0), mesta sa bar 500 stanovnika. Puni se iz fajla mesta.tsv na grani `podaci`, vidi README.
create table public.mesta (
  id int primary key, ime text not null, drzava text not null, oblast text, -- oblast samo za SAD, gde se imena često ponavljaju
  lat real not null, lon real not null, ljudi int not null
);
create table public.mesta_imena (
  trazi text not null, -- mala slova bez kvačica, kao `plain` u supabase/functions/vreme/upit.ts
  ime text not null, mesto int not null references public.mesta (id) on delete cascade
);
create index mesta_imena_trazi on public.mesta_imena (trazi text_pattern_ops);
create index mesta_imena_mesto on public.mesta_imena (mesto);
alter table public.mesta enable row level security;
alter table public.mesta_imena enable row level security;
revoke all on public.mesta, public.mesta_imena from anon, authenticated;

/* Do pet mesta čije ime počinje ovako, prvo ona sa baš tim imenom, pa najveća. Vraća ime na jeziku na kom je traženo. */
create function public.mesta_trazi(p_ime text) returns table (ime text, lat real, lon real, drzava text, oblast text) language sql stable security definer set search_path = '' as $$
  select x.ime, m.lat, m.lon, m.drzava, m.oblast from (
    select distinct on (i.mesto) i.mesto, i.ime, i.trazi = p_ime as bas from public.mesta_imena i
    where i.trazi like replace(replace(replace(p_ime, '\', '\\'), '%', '\%'), '_', '\_') || '%' and length(p_ime) between 2 and 60
    order by i.mesto, i.trazi = p_ime desc, length(i.ime), i.ime
  ) x join public.mesta m on m.id = x.mesto order by x.bas desc, m.ljudi desc limit 5
$$;
revoke all on function public.mesta_trazi(text) from public, anon, authenticated;
grant execute on function public.mesta_trazi(text) to service_role;
