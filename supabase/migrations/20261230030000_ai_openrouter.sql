-- Besplatan plan odgovara preko OpenRouter-a, pa i njega svi preskaču kad ne radi.
create or replace function public.ai_preskoci(p_ko text, p_sekundi int) returns void language sql set search_path = '' as $$
  update public.ai_stanje set preskoci = preskoci || jsonb_build_object(p_ko, to_jsonb(now() + make_interval(secs => least(greatest(p_sekundi, 1), 3600))))
  where p_ko in ('claude', 'gemini', 'gemini-jaci', 'mistral', 'openrouter') and coalesce((preskoci ->> p_ko)::timestamptz, '-infinity') < now()
$$;
