-- Najviše 5 dolara mesečno za AI dok nema mnogo korisnika. To je oko 12.000 pitanja. Kad dođu pretplate, povećati.
update public.ai_stanje set mesecno_dolara = 5;
alter table public.ai_stanje alter column mesecno_dolara set default 5;
