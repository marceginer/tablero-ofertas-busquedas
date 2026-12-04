-- En "busco" la ciudad (y el barrio) son opcionales; en "ofrezco" la ciudad sigue siendo obligatoria.
alter table public.publicaciones drop constraint publicaciones_ciudad_check;
alter table public.publicaciones alter column ciudad set default '';
alter table public.publicaciones add constraint publicaciones_ciudad_check check (char_length(ciudad) <= 80);
alter table public.publicaciones add constraint publicaciones_ciudad_ofrezco_check
  check (tipo = 'busco' or char_length(btrim(ciudad)) >= 2);
