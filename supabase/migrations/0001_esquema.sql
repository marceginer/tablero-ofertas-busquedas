-- =========================================================
-- Tablero de ofertas y búsquedas — esquema inicial
-- =========================================================

-- ---------- Configuración del sitio (fila única) ----------
create table public.site_config (
  id smallint primary key default 1 check (id = 1),
  titulo text not null default 'Tablero de Ofertas y Búsquedas',
  descripcion text not null default 'Conectamos a quienes ofrecen con quienes buscan. Publicá lo que tenés o lo que necesitás.',
  titular text not null default 'El titular del sitio',
  pais text not null default 'Argentina',
  moneda_defecto text not null default 'ARS' check (moneda_defecto ~ '^[A-Z]{3}$'),
  email_contacto text,
  logo_url text,
  ga_id text check (ga_id is null or ga_id ~ '^G-[A-Z0-9]{4,20}$'),
  updated_at timestamptz not null default now()
);
insert into public.site_config default values;

-- ---------- Perfiles ----------
create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null default '' check (char_length(nombre) <= 80),
  nombre_negocio text check (char_length(nombre_negocio) <= 120),
  ciudad text not null default '' check (char_length(ciudad) <= 80),
  barrio text not null default '' check (char_length(barrio) <= 80),
  es_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Datos de contacto: solo visibles para usuarios con sesión iniciada
create table public.perfiles_contacto (
  id uuid primary key references public.perfiles (id) on delete cascade,
  email text not null unique,
  telefono text not null default '' check (char_length(telefono) <= 30),
  whatsapp text check (char_length(whatsapp) <= 30),
  sitio_web text check (char_length(sitio_web) <= 200)
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select es_admin from public.perfiles where id = auth.uid()), false);
$$;

-- Alta automática del perfil al registrarse
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.perfiles (id, nombre, nombre_negocio, ciudad, barrio, es_admin)
  values (
    new.id,
    left(coalesce(m->>'nombre', ''), 80),
    nullif(left(coalesce(m->>'nombre_negocio', ''), 120), ''),
    left(coalesce(m->>'ciudad', ''), 80),
    left(coalesce(m->>'barrio', ''), 80),
    lower(new.email) = 'marceginer@gmail.com'   -- administrador inicial
  );
  insert into public.perfiles_contacto (id, email, telefono, whatsapp)
  values (new.id, lower(new.email), left(coalesce(m->>'telefono', ''), 30),
          nullif(left(coalesce(m->>'whatsapp', ''), 30), ''));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.handle_user_email_change()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.perfiles_contacto set email = lower(new.email) where id = new.id;
  return new;
end $$;

create trigger on_auth_user_email_changed after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

-- Otorgar / quitar administrador (solo administradores)
create or replace function public.set_admin(p_user uuid, p_valor boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Solo un administrador puede cambiar permisos'; end if;
  if not p_valor and (select count(*) from public.perfiles where es_admin) <= 1
     and exists (select 1 from public.perfiles where id = p_user and es_admin) then
    raise exception 'Debe quedar al menos un administrador';
  end if;
  update public.perfiles set es_admin = p_valor where id = p_user;
end $$;

-- ---------- Rubros y atributos ----------
create type public.tipo_atributo as enum ('texto', 'numero', 'booleano', 'lista', 'fecha', 'hora');
create type public.modo_atributo as enum ('obligatorio', 'opcional');

create table public.rubros (
  id bigint generated always as identity primary key,
  nombre text not null unique check (char_length(nombre) between 2 and 60),
  descripcion text check (char_length(descripcion) <= 300),
  activo boolean not null default true,
  orden int not null default 0,
  created_at timestamptz not null default now()
);

create table public.atributos (
  id bigint generated always as identity primary key,
  codigo text not null unique check (codigo ~ '^[a-z][a-z0-9_]{1,39}$'),
  etiqueta text not null check (char_length(etiqueta) between 2 and 60),
  tipo public.tipo_atributo not null,
  opciones text[] check (opciones is null or cardinality(opciones) <= 50),
  unidad text check (char_length(unidad) <= 15),
  ayuda text check (char_length(ayuda) <= 200),
  created_at timestamptz not null default now(),
  check (tipo <> 'lista' or cardinality(opciones) >= 2)
);

-- Si un atributo no tiene fila para un rubro => "no corresponde"
create table public.rubro_atributos (
  rubro_id bigint not null references public.rubros (id) on delete cascade,
  atributo_id bigint not null references public.atributos (id) on delete cascade,
  modo public.modo_atributo not null default 'opcional',
  orden int not null default 0,
  primary key (rubro_id, atributo_id)
);
create index on public.rubro_atributos (atributo_id);

-- ---------- Publicaciones ----------
create type public.tipo_publicacion as enum ('ofrezco', 'busco');
create type public.estado_publicacion as enum ('disponible', 'reservado', 'bloqueado', 'vendido', 'no_disponible');

create table public.publicaciones (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  rubro_id bigint not null references public.rubros (id),
  tipo public.tipo_publicacion not null,
  titulo text not null check (char_length(titulo) between 5 and 120),
  descripcion text not null check (char_length(descripcion) between 10 and 5000),
  precio numeric(14, 2) check (precio >= 0),
  moneda text not null default 'ARS' check (moneda ~ '^[A-Z]{3}$'),
  a_convenir boolean not null default false,
  estado public.estado_publicacion not null default 'disponible',
  fecha_desde date,
  fecha_hasta date,
  ciudad text not null check (char_length(ciudad) between 2 and 80),
  barrio text not null default '' check (char_length(barrio) <= 80),
  atributos jsonb not null default '{}'::jsonb check (jsonb_typeof(atributos) = 'object'),
  oculta boolean not null default false,
  motivo_ocultamiento text,
  busqueda tsvector generated always as
    (to_tsvector('spanish', coalesce(titulo, '') || ' ' || coalesce(descripcion, ''))) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (fecha_desde is null or fecha_hasta is null or fecha_hasta >= fecha_desde)
);
create index on public.publicaciones using gin (busqueda);
create index on public.publicaciones (rubro_id, created_at desc);
create index on public.publicaciones (user_id);
create index on public.publicaciones (created_at desc);

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;

create trigger publicaciones_updated before update on public.publicaciones
  for each row execute function public.touch_updated_at();

-- Valida los atributos dinámicos contra la configuración del rubro
create or replace function public.validar_publicacion()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  k text; v jsonb; def record; limpio jsonb := '{}'::jsonb;
begin
  if tg_op = 'INSERT' or new.rubro_id is distinct from old.rubro_id then
    if not exists (select 1 from public.rubros where id = new.rubro_id and activo) then
      raise exception 'El rubro no existe o no está activo';
    end if;
  end if;

  for k, v in select * from jsonb_each(new.atributos) loop
    continue when v = 'null'::jsonb or v = '""'::jsonb;
    select a.codigo, a.etiqueta, a.tipo, a.opciones into def
      from public.rubro_atributos ra join public.atributos a on a.id = ra.atributo_id
     where ra.rubro_id = new.rubro_id and a.codigo = k;
    if not found then
      raise exception 'El atributo "%" no corresponde a este rubro', k;
    end if;
    case def.tipo
      when 'numero' then
        if jsonb_typeof(v) <> 'number' or (v #>> '{}')::numeric < 0 then
          raise exception '"%" debe ser un número positivo', def.etiqueta; end if;
      when 'booleano' then
        if jsonb_typeof(v) <> 'boolean' then raise exception '"%" debe ser Sí o No', def.etiqueta; end if;
      when 'lista' then
        if jsonb_typeof(v) <> 'string' or not ((v #>> '{}') = any (def.opciones)) then
          raise exception '"%" tiene un valor no permitido', def.etiqueta; end if;
      when 'fecha' then
        if jsonb_typeof(v) <> 'string' or (v #>> '{}') !~ '^\d{4}-\d{2}-\d{2}$' then
          raise exception '"%" debe ser una fecha', def.etiqueta; end if;
        perform (v #>> '{}')::date;
      when 'hora' then
        if jsonb_typeof(v) <> 'string' or (v #>> '{}') !~ '^([01]\d|2[0-3]):[0-5]\d$' then
          raise exception '"%" debe ser una hora HH:MM', def.etiqueta; end if;
      else
        if jsonb_typeof(v) <> 'string' or char_length(v #>> '{}') > 500 then
          raise exception '"%" debe ser un texto de hasta 500 caracteres', def.etiqueta; end if;
    end case;
    limpio := limpio || jsonb_build_object(k, v);
  end loop;

  for def in
    select a.codigo, a.etiqueta from public.rubro_atributos ra
      join public.atributos a on a.id = ra.atributo_id
     where ra.rubro_id = new.rubro_id and ra.modo = 'obligatorio'
  loop
    if not limpio ? def.codigo then
      raise exception 'El campo "%" es obligatorio para este rubro', def.etiqueta;
    end if;
  end loop;

  new.atributos := limpio;
  if new.a_convenir then new.precio := null; end if;

  -- Antispam: máximo 20 publicaciones nuevas por usuario cada 24 h
  if tg_op = 'INSERT' and (select count(*) from public.publicaciones
       where user_id = new.user_id and created_at > now() - interval '24 hours') >= 20 then
    raise exception 'Alcanzaste el límite de 20 publicaciones por día';
  end if;
  return new;
end $$;

create trigger publicaciones_validar before insert or update on public.publicaciones
  for each row execute function public.validar_publicacion();

-- Moderación: solo administradores ocultan/muestran (no borran)
create or replace function public.moderar_publicacion(p_id bigint, p_ocultar boolean, p_motivo text default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Solo un administrador puede moderar'; end if;
  update public.publicaciones
     set oculta = p_ocultar, motivo_ocultamiento = case when p_ocultar then left(p_motivo, 300) end
   where id = p_id;
  if p_ocultar then update public.denuncias set resuelta = true where publicacion_id = p_id; end if;
end $$;

-- ---------- Fotos ----------
create table public.publicacion_fotos (
  id bigint generated always as identity primary key,
  publicacion_id bigint not null references public.publicaciones (id) on delete cascade,
  path text not null unique,
  orden smallint not null default 0,
  created_at timestamptz not null default now()
);
create index on public.publicacion_fotos (publicacion_id);

create or replace function public.limitar_fotos()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.publicacion_fotos where publicacion_id = new.publicacion_id) >= 5 then
    raise exception 'Máximo 5 fotos por publicación';
  end if;
  if split_part(new.path, '/', 1) <> auth.uid()::text then
    raise exception 'Ruta de foto inválida';
  end if;
  return new;
end $$;

create trigger fotos_limite before insert on public.publicacion_fotos
  for each row execute function public.limitar_fotos();

-- ---------- Denuncias ----------
create table public.denuncias (
  id bigint generated always as identity primary key,
  publicacion_id bigint not null references public.publicaciones (id) on delete cascade,
  denunciante_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  motivo text not null check (char_length(motivo) between 5 and 1000),
  resuelta boolean not null default false,
  created_at timestamptz not null default now(),
  unique (publicacion_id, denunciante_id)
);
create index on public.denuncias (denunciante_id);

-- =========================================================
-- Seguridad: RLS + permisos por columna
-- =========================================================
alter table public.site_config enable row level security;
alter table public.perfiles enable row level security;
alter table public.perfiles_contacto enable row level security;
alter table public.rubros enable row level security;
alter table public.atributos enable row level security;
alter table public.rubro_atributos enable row level security;
alter table public.publicaciones enable row level security;
alter table public.publicacion_fotos enable row level security;
alter table public.denuncias enable row level security;

-- site_config
create policy "config lectura" on public.site_config for select to anon, authenticated using (true);
create policy "config admin" on public.site_config for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
revoke insert, delete on public.site_config from anon, authenticated;

-- perfiles (datos públicos: nombre, negocio, ciudad, barrio)
create policy "perfiles lectura" on public.perfiles for select to anon, authenticated using (true);
create policy "perfiles propio" on public.perfiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
revoke insert, update, delete on public.perfiles from anon, authenticated;
grant update (nombre, nombre_negocio, ciudad, barrio) on public.perfiles to authenticated;

-- contacto: solo con sesión iniciada
create policy "contacto logueados" on public.perfiles_contacto for select to authenticated using (true);
create policy "contacto propio" on public.perfiles_contacto for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
revoke all on public.perfiles_contacto from anon;
revoke insert, update, delete on public.perfiles_contacto from authenticated;
grant update (telefono, whatsapp, sitio_web) on public.perfiles_contacto to authenticated;

-- rubros / atributos: lectura pública, escritura admin
create policy "rubros lectura" on public.rubros for select to anon, authenticated using (true);
create policy "rubros admin" on public.rubros for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "atributos lectura" on public.atributos for select to anon, authenticated using (true);
create policy "atributos admin" on public.atributos for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "rubro_atributos lectura" on public.rubro_atributos for select to anon, authenticated using (true);
create policy "rubro_atributos admin" on public.rubro_atributos for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- publicaciones
create policy "publicaciones lectura" on public.publicaciones for select to anon, authenticated
  using (not oculta or user_id = (select auth.uid()) or (select public.is_admin()));
create policy "publicaciones alta" on public.publicaciones for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "publicaciones edicion propia" on public.publicaciones for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "publicaciones baja propia" on public.publicaciones for delete to authenticated
  using (user_id = (select auth.uid()));
revoke insert, update on public.publicaciones from anon, authenticated;
grant insert (rubro_id, tipo, titulo, descripcion, precio, moneda, a_convenir, estado,
              fecha_desde, fecha_hasta, ciudad, barrio, atributos) on public.publicaciones to authenticated;
grant update (rubro_id, tipo, titulo, descripcion, precio, moneda, a_convenir, estado,
              fecha_desde, fecha_hasta, ciudad, barrio, atributos) on public.publicaciones to authenticated;

-- fotos
create policy "fotos lectura" on public.publicacion_fotos for select to anon, authenticated
  using (exists (select 1 from public.publicaciones p where p.id = publicacion_id));
create policy "fotos alta propia" on public.publicacion_fotos for insert to authenticated
  with check (exists (select 1 from public.publicaciones p
                      where p.id = publicacion_id and p.user_id = (select auth.uid())));
create policy "fotos baja propia" on public.publicacion_fotos for delete to authenticated
  using (exists (select 1 from public.publicaciones p
                 where p.id = publicacion_id and p.user_id = (select auth.uid())));
revoke update on public.publicacion_fotos from anon, authenticated;

-- denuncias
create policy "denuncias alta" on public.denuncias for insert to authenticated
  with check (denunciante_id = (select auth.uid()));
create policy "denuncias admin lectura" on public.denuncias for select to authenticated
  using ((select public.is_admin()));
create policy "denuncias admin edicion" on public.denuncias for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.denuncias from anon;

revoke execute on function public.set_admin(uuid, boolean) from anon, public;
revoke execute on function public.moderar_publicacion(bigint, boolean, text) from anon, public;
revoke execute on function public.handle_new_user() from anon, authenticated, public;
revoke execute on function public.handle_user_email_change() from anon, authenticated, public;

-- =========================================================
-- Storage: fotos de publicaciones y logo del sitio
-- =========================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 2097152, array['image/webp', 'image/jpeg', 'image/png']),
       ('sitio', 'sitio', true, 1048576, array['image/webp', 'image/jpeg', 'image/png', 'image/svg+xml'])
on conflict (id) do nothing;

create policy "fotos subir propias" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "fotos borrar propias" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "sitio subir admin" on storage.objects for insert to authenticated
  with check (bucket_id = 'sitio' and (select public.is_admin()));
create policy "sitio actualizar admin" on storage.objects for update to authenticated
  using (bucket_id = 'sitio' and (select public.is_admin()));
create policy "sitio borrar admin" on storage.objects for delete to authenticated
  using (bucket_id = 'sitio' and (select public.is_admin()));
