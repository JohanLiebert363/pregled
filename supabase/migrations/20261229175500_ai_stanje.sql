-- Do kada se jači model preskače jer ga Google trenutno drži u redu. Zajedničko za sve, jer se funkcija često pali iznova i sama to zaboravi.
create table public.ai_stanje (jedini boolean primary key default true check (jedini), spor_do timestamptz not null default now());
insert into public.ai_stanje default values;
alter table public.ai_stanje enable row level security;
revoke all on public.ai_stanje from anon, authenticated;
grant select, update on public.ai_stanje to service_role;
