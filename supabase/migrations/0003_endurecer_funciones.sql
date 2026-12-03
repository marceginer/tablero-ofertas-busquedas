-- Funciones de trigger: no deben poder invocarse por la API
revoke execute on function public.validar_publicacion() from anon, authenticated, public;
revoke execute on function public.limitar_fotos() from anon, authenticated, public;
revoke execute on function public.touch_updated_at() from anon, authenticated, public;
