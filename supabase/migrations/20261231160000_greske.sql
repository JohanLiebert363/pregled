-- Greške iz aplikacije: jedan red za istu grešku u istoj verziji, sa brojem ponavljanja. Bez podatka ko je poslao.
create table public.greske (
  otisak text not null check (otisak ~ '^[0-9a-f]{24}$'), verzija text not null check (length(verzija) <= 60),
  vrsta text not null check (vrsta in ('rusenje', 'ekran')),
  poruka text not null check (length(poruka) <= 300), trag text not null check (length(trag) <= 1500), deo text not null check (length(deo) <= 400),
  sistem text not null check (length(sistem) <= 60), telefon text not null check (length(telefon) <= 60), -- poslednji na kom se desila
  broj int not null default 1, prva timestamptz not null default now(), poslednja timestamptz not null default now(),
  primary key (otisak, verzija)
);
create table public.greske_dani (dan date primary key, prijava int not null default 0, novih int not null default 0);
alter table public.greske enable row level security;
alter table public.greske_dani enable row level security;
revoke all on public.greske, public.greske_dani from anon, authenticated;

/* Dnevno prima najviše p_dnevno prijava i 200 različitih grešaka. Prva prijava u danu briše ono što se nije ponovilo 90 dana. */
create function public.greske_upisi(p_greske jsonb, p_dnevno int) returns void language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'utc')::date; g jsonb; r public.greske_dani;
begin
  insert into public.greske_dani (dan) values (d) on conflict (dan) do nothing;
  if found then delete from public.greske where poslednja < now() - interval '90 days'; delete from public.greske_dani where dan < d - 90; end if;
  select * into r from public.greske_dani where dan = d for update;
  for g in select value from jsonb_array_elements(p_greske) limit 5 loop
    exit when r.prijava >= p_dnevno;
    r.prijava := r.prijava + 1;
    update public.greske set broj = broj + 1, poslednja = now(), sistem = g->>'sistem', telefon = g->>'telefon' where otisak = g->>'otisak' and verzija = g->>'verzija';
    if not found and r.novih < 200 then
      insert into public.greske (otisak, verzija, vrsta, poruka, trag, deo, sistem, telefon) values (g->>'otisak', g->>'verzija', g->>'vrsta', g->>'poruka', g->>'trag', g->>'deo', g->>'sistem', g->>'telefon');
      r.novih := r.novih + 1;
    end if;
  end loop;
  update public.greske_dani set prijava = r.prijava, novih = r.novih where dan = d;
end $$;
revoke all on function public.greske_upisi(jsonb, int) from public, anon, authenticated;
grant execute on function public.greske_upisi(jsonb, int) to service_role;
