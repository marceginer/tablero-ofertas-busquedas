-- Un aviso de un rubro con fotos obligatorias no es visible al público hasta tener al menos una foto.
create or replace function public.cumple_fotos(p_rubro bigint, p_pub bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select r.campos->>'fotos' from public.rubros r where r.id = p_rubro), 'opcional') <> 'obligatorio'
      or exists (select 1 from public.publicacion_fotos f where f.publicacion_id = p_pub);
$$;
revoke execute on function public.cumple_fotos(bigint, bigint) from public;
grant execute on function public.cumple_fotos(bigint, bigint) to anon, authenticated;

drop policy "publicaciones lectura" on public.publicaciones;
create policy "publicaciones lectura" on public.publicaciones for select to anon, authenticated
  using (
    (not oculta and public.cumple_fotos(rubro_id, id))
    or user_id = (select auth.uid())
    or (select public.is_admin())
  );
