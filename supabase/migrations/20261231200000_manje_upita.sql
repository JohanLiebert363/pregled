-- Manje upita. Samo dodaje i zamenjuje okidač: starija aplikacija radi i dalje, a nova radi i dok ova migracija nije primenjena.

-- Granica od 3000 stavki se proveravala za svaki red posebno, pa je slanje 300 novih stavki 300 puta brojalo sve stavke korisnika.
-- Sada se broji jednom po upisu. Kad je previše, brišu se stare obrisane, a ako ni to nije dovoljno, ceo upis se odbija kao i do sada.
create or replace function privatno.stavka() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.podaci := case when new.obrisano then '{}'::jsonb else privatno.ocisti(new.podaci::text)::jsonb end;
  new.izmenjeno := clock_timestamp(); -- sat servera, jer satovi telefona umeju da se razlikuju
  return new;
end $$;
create function privatno.stavke_najvise() returns trigger language plpgsql security definer set search_path = '' as $$
declare u uuid;
begin
  for u in select distinct n.user_id from novi n loop
    if (select count(*) from public.stavke s where s.user_id = u) > 3000 then
      delete from public.stavke s where s.user_id = u and s.obrisano and s.izmenjeno < now() - interval '60 days';
      if (select count(*) from public.stavke s where s.user_id = u) > 3000 then raise exception 'previse' using errcode = 'P0001'; end if;
    end if;
  end loop;
  return null;
end $$;
revoke all on function privatno.stavke_najvise() from public, anon, authenticated;
create trigger najvise after insert on public.stavke referencing new table as novi for each statement execute function privatno.stavke_najvise();

-- Otisak svake tabele za Posao: broj redova i zbir vremena izmene. Svako dodavanje, izmena i brisanje ga menja, pa telefon preuzima samo ono što se promenilo.
-- Radi sa pravima onoga ko zove, pa pravila za redove važe i ovde.
create function public.posao_otisak() returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'firme', (select count(*) || ' ' || coalesce(sum(extract(epoch from izmenjeno)), 0) from public.firme),
    'klijenti', (select count(*) || ' ' || coalesce(sum(extract(epoch from izmenjeno)), 0) from public.klijenti),
    'upiti', (select count(*) || ' ' || coalesce(sum(extract(epoch from izmenjeno)), 0) from public.upiti),
    'poslovi', (select count(*) || ' ' || coalesce(sum(extract(epoch from izmenjeno)), 0) from public.poslovi),
    'dokumenti', (select count(*) || ' ' || coalesce(sum(extract(epoch from izmenjeno)), 0) from public.dokumenti),
    'automatika_dnevnik', (select count(*) || ' ' || coalesce(sum(extract(epoch from napravljeno)), 0) from public.automatika_dnevnik))
$$;
revoke all on function public.posao_otisak() from public, anon;
grant execute on function public.posao_otisak() to authenticated;
