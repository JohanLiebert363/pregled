-- Nevidljivi i upravljački znakovi se skidaju i na serveru, za slučaj da neko zaobiđe aplikaciju. Isto radi src/unos.ts na telefonu.
-- SQL injection ovim ne postaje nemoguć, nego već jeste: tekst stiže kao podatak (PostgREST parametri), a RLS pušta samo svoje redove.
create function privatno.ocisti(p text) returns text language sql immutable strict set search_path = '' as $$
  select regexp_replace(regexp_replace(p,
    '[\u0001-\u0008\u000b-\u001f\u007f-\u009f\u00ad\u034f\u061c\u115f\u1160\u17b4\u17b5\u180b-\u180f\u200b\u200c\u200e\u200f\u2028-\u202e\u2060-\u206f\u3164\ue000-\uf8ff\ufeff\uffa0\ufff0-\uffff\U000e0000-\U0010ffff]', '', 'g'),
    '([\u0300-\u036f\u0483-\u0489\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20ff\ufe20-\ufe2f]{2})[\u0300-\u036f\u0483-\u0489\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20ff\ufe20-\ufe2f]+', '\1', 'g')
$$;
create function privatno.cist_red() returns trigger language plpgsql set search_path = '' as $$
begin
  return jsonb_populate_record(new, (
    select coalesce(jsonb_object_agg(e.key, case jsonb_typeof(e.value)
      when 'string' then to_jsonb(privatno.ocisti(e.value #>> '{}'))
      when 'array' then (select coalesce(jsonb_agg(case when jsonb_typeof(a) = 'string' then to_jsonb(privatno.ocisti(a #>> '{}')) else a end order by i), '[]'::jsonb) from jsonb_array_elements(e.value) with ordinality as x(a, i))
      end), '{}'::jsonb)
    from jsonb_each(to_jsonb(new)) e where jsonb_typeof(e.value) in ('string', 'array')));
end $$;
revoke all on function privatno.ocisti(text), privatno.cist_red() from public, anon;
grant execute on function privatno.ocisti(text) to authenticated, service_role;
-- Ime počinje sa „a", pa se čisti pre ostalih okidača i pre provere dužine.
create trigger a_cist before insert or update on public.profili for each row execute function privatno.cist_red();
create trigger a_cist before insert or update on public.firme for each row execute function privatno.cist_red();
create trigger a_cist before insert or update on public.klijenti for each row execute function privatno.cist_red();
create trigger a_cist before insert or update on public.upiti for each row execute function privatno.cist_red();
create trigger a_cist before insert on public.istorija for each row execute function privatno.cist_red();
