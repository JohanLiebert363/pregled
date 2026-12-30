-- Posao: raspored poslova na terenu, ponude i računi, automatika i dnevnik onoga što je poslato ili sklonjeno.
-- Samo dodaje: starija aplikacija radi i dalje, a nova radi i dok ova migracija nije primenjena.
alter table public.firme
  add column adresa text check (length(adresa) <= 300), add column pib text check (length(pib) <= 40), add column ziro text check (length(ziro) <= 60),
  add column automatika jsonb not null default '{}' check (jsonb_typeof(automatika) = 'object' and length(automatika::text) <= 12000);

create table public.poslovi (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  firma_id uuid not null, klijent_id uuid not null, upit_id uuid,
  naziv text not null check (length(btrim(naziv)) between 1 and 160),
  dan date, vreme text check (vreme ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'), minuta int not null default 60 check (minuta between 5 and 1440), -- bez dana: čeka termin
  adresa text check (length(adresa) <= 300), radnik text check (length(radnik) <= 60),
  status text not null default 'zakazan' check (status in ('zakazan', 'put', 'radi', 'gotov', 'otkazan')),
  cena numeric(12, 2) check (cena >= 0), trosak numeric(12, 2) check (trosak >= 0), beleska text check (length(beleska) <= 2000),
  poceto timestamptz, gotovo timestamptz, napravljeno timestamptz not null default now(), izmenjeno timestamptz not null default now(),
  unique (user_id, id),
  foreign key (user_id, firma_id, klijent_id) references public.klijenti (user_id, firma_id, id) on delete cascade,
  foreign key (user_id, upit_id) references public.upiti (user_id, id) on delete set null (upit_id)
);
create table public.dokumenti (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  firma_id uuid not null, klijent_id uuid not null, upit_id uuid, posao_id uuid,
  vrsta text not null check (vrsta in ('ponuda', 'racun')),
  broj text not null check (length(btrim(broj)) between 1 and 30),
  stavke jsonb not null default '[]' check (jsonb_typeof(stavke) = 'array' and jsonb_array_length(stavke) <= 60 and length(stavke::text) <= 30000),
  popust numeric(5, 2) not null default 0 check (popust between 0 and 100), pdv numeric(5, 2) not null default 0 check (pdv between 0 and 100),
  iznos numeric(12, 2) not null default 0 check (iznos >= 0),
  status text not null default 'nacrt' check (status in ('nacrt', 'poslat', 'prihvacen', 'odbijen', 'placen')),
  rok date, napomena text check (length(napomena) <= 1000),
  poslato timestamptz, placeno timestamptz, napravljeno timestamptz not null default now(), izmenjeno timestamptz not null default now(),
  unique (user_id, id), unique (user_id, firma_id, vrsta, broj),
  foreign key (user_id, firma_id, klijent_id) references public.klijenti (user_id, firma_id, id) on delete cascade,
  foreign key (user_id, upit_id) references public.upiti (user_id, id) on delete set null (upit_id),
  foreign key (user_id, posao_id) references public.poslovi (user_id, id) on delete set null (posao_id)
);
-- Koja poruka je za šta već poslata, i koju priliku je korisnik sklonio.
create table public.automatika_dnevnik (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  firma_id uuid not null, kljuc text not null check (length(kljuc) between 1 and 40), meta uuid not null,
  ishod text not null check (ishod in ('poslato', 'preskoceno')), napravljeno timestamptz not null default now(),
  unique (user_id, kljuc, meta),
  foreign key (user_id, firma_id) references public.firme (user_id, id) on delete cascade
);
create index poslovi_klijent on public.poslovi (user_id, firma_id, klijent_id);
create index poslovi_upit on public.poslovi (user_id, upit_id);
create index dokumenti_klijent on public.dokumenti (user_id, firma_id, klijent_id);
create index dokumenti_upit on public.dokumenti (user_id, upit_id);
create index dokumenti_posao on public.dokumenti (user_id, posao_id);
create index dnevnik_firma on public.automatika_dnevnik (user_id, firma_id);

create function privatno.posao_vreme() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.status <> old.status then
    new.gotovo := case when new.status = 'gotov' then now() end;
    new.poceto := case when new.status = 'radi' then coalesce(new.poceto, now()) when new.status = 'gotov' then new.poceto end;
  end if;
  return new;
end $$;
create function privatno.dokument_vreme() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.status <> old.status then
    new.poslato := case when new.status = 'nacrt' then null else coalesce(new.poslato, now()) end;
    new.placeno := case when new.status = 'placen' then now() end;
  end if;
  return new;
end $$;
revoke all on function privatno.posao_vreme(), privatno.dokument_vreme() from public, anon, authenticated;
create trigger vreme before insert or update on public.poslovi for each row execute function privatno.posao_vreme();
create trigger vreme before insert or update on public.dokumenti for each row execute function privatno.dokument_vreme();
create trigger izmena before update on public.poslovi for each row execute function privatno.izmena();
create trigger izmena before update on public.dokumenti for each row execute function privatno.izmena();
create trigger a_cist before insert or update on public.poslovi for each row execute function privatno.cist_red();
create trigger a_cist before insert or update on public.dokumenti for each row execute function privatno.cist_red();
create trigger najvise before insert on public.poslovi for each row execute function privatno.najvise('10000');
create trigger najvise before insert on public.dokumenti for each row execute function privatno.najvise('10000');
create trigger najvise before insert on public.automatika_dnevnik for each row execute function privatno.najvise('50000');

-- Ista pravila kao za klijente: svako svoje, a bez Business plana samo čitanje i brisanje.
do $$
declare t text; svoje text := 'user_id = (select auth.uid()) and (select privatno.siguran())'; pisanje text := svoje || ' and (select privatno.moj_plan()) = ''business''';
begin
  foreach t in array array['poslovi', 'dokumenti', 'automatika_dnevnik'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant select, delete on public.%I to service_role', t);
    execute format('create policy "Čita svoje" on public.%I for select to authenticated using (%s)', t, svoje);
    execute format('create policy "Briše svoje" on public.%I for delete to authenticated using (%s)', t, svoje);
    execute format('create policy "Dodaje svoje" on public.%I for insert to authenticated with check (%s)', t, pisanje);
    execute format('create policy "Menja svoje" on public.%I for update to authenticated using (%s) with check (%s)', t, pisanje, pisanje);
  end loop;
end $$;
