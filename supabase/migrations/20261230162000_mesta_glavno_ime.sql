-- Prvo mesto koje se baš tako zove („Nis” je Niš, pa tek onda Nica), a za deo imena se vraća glavno ime umesto najkraćeg stranog.
create or replace function public.mesta_trazi(p_ime text) returns table (ime text, lat real, lon real, drzava text, oblast text) language sql stable security definer set search_path = '' as $$
  select x.ime, x.lat, x.lon, x.drzava, x.oblast from (
    select distinct on (m.id) m.lat, m.lon, m.drzava, m.oblast, m.ljudi, i.ime, i.trazi = p_ime as bas, i.ime = m.ime as glavno
    from public.mesta_imena i join public.mesta m on m.id = i.mesto
    where i.trazi like replace(replace(replace(p_ime, '\', '\\'), '%', '\%'), '_', '\_') || '%' and length(p_ime) between 2 and 60
    order by m.id, i.trazi = p_ime desc, i.ime = m.ime desc, length(i.ime), i.ime
  ) x order by x.bas and x.glavno desc, x.bas desc, x.ljudi desc limit 5
$$;
