-- Puni spisak mesta za pretragu. Pokreni jednom, posle migracije `mesta`, u SQL Editor-u. Ponovno pokretanje zamenjuje stari spisak.
create extension if not exists http with schema extensions;
begin;
select extensions.http_set_curlopt('CURLOPT_TIMEOUT', '60');
create temp table red on commit drop as
  select string_to_array(l, E'\t') as p from extensions.http_get('https://raw.githubusercontent.com/JohanLiebert363/pregled/c10280c6237cd7f4ffba18533e4f521b3d8b70a9/mesta.tsv') h, regexp_split_to_table(h.content, E'\n') l where h.status = 200 and l <> '';
delete from public.mesta;
insert into public.mesta (id, drzava, oblast, lat, lon, ljudi, ime)
  select p[1]::int, p[2], nullif(p[3], ''), p[4]::real, p[5]::real, p[6]::int, split_part(p[7], '|', 1) from red;
insert into public.mesta_imena (trazi, ime, mesto)
  select trim(regexp_replace(regexp_replace(normalize(replace(replace(lower(i), 'đ', 'dj'), 'ß', 'ss'), nfd), U&'[\0300-\036F]', '', 'g'), '[^[:alnum:]]+', ' ', 'g')), i, p[1]::int from red, unnest(string_to_array(p[7], '|')) i;
commit;
analyze public.mesta, public.mesta_imena;
drop extension http;
select count(*) as mesta, (select count(*) from public.mesta_imena) as imena from public.mesta;
