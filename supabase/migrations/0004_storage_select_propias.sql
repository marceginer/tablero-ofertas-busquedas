-- Storage exige SELECT además de DELETE para poder borrar objetos
create policy "fotos ver propias" on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "sitio ver admin" on storage.objects for select to authenticated
  using (bucket_id = 'sitio' and (select public.is_admin()));
