-- Campos generales configurables por rubro: obligatorio | opcional | no (no mostrar)
create or replace function public.campos_validos(c jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select jsonb_typeof(c) = 'object'
     and coalesce((select bool_and(e.value in ('"obligatorio"'::jsonb, '"opcional"'::jsonb, '"no"'::jsonb)
                                   and e.key in ('precio','fecha_desde','fecha_hasta','ciudad','barrio','fotos'))
                   from jsonb_each(c) e), true);
$$;

alter table public.rubros add column campos jsonb not null default
  '{"precio":"obligatorio","fecha_desde":"opcional","fecha_hasta":"opcional","ciudad":"obligatorio","barrio":"opcional","fotos":"opcional"}'::jsonb
  check (public.campos_validos(campos));

-- La regla de ciudad pasa a depender del rubro (se valida en el trigger)
alter table public.publicaciones drop constraint if exists publicaciones_ciudad_ofrezco_check;

create or replace function public.validar_publicacion()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  k text; v jsonb; def record; limpio jsonb := '{}'::jsonb; cfg jsonb;
  es_busco boolean := new.tipo = 'busco';  -- en "busco" precio, ciudad y barrio nunca son obligatorios
begin
  if tg_op = 'INSERT' or new.rubro_id is distinct from old.rubro_id then
    if not exists (select 1 from public.rubros where id = new.rubro_id and activo) then
      raise exception 'El rubro no existe o no está activo';
    end if;
  end if;
  select campos into cfg from public.rubros where id = new.rubro_id;
  cfg := coalesce(cfg, '{}'::jsonb);

  -- Campos generales según la configuración del rubro
  if cfg->>'precio' = 'no' then new.precio := null; new.a_convenir := false;
  elsif cfg->>'precio' = 'obligatorio' and not es_busco and new.precio is null and not new.a_convenir then
    raise exception 'Ingresá un precio o marcá «A convenir»';
  end if;
  if new.a_convenir then new.precio := null; end if;

  if cfg->>'fecha_desde' = 'no' then new.fecha_desde := null;
  elsif cfg->>'fecha_desde' = 'obligatorio' and new.fecha_desde is null then
    raise exception 'La fecha «Desde» es obligatoria para este rubro'; end if;
  if cfg->>'fecha_hasta' = 'no' then new.fecha_hasta := null;
  elsif cfg->>'fecha_hasta' = 'obligatorio' and new.fecha_hasta is null then
    raise exception 'La fecha «Hasta» es obligatoria para este rubro'; end if;

  new.ciudad := btrim(coalesce(new.ciudad, '')); new.barrio := btrim(coalesce(new.barrio, ''));
  if cfg->>'ciudad' = 'no' then new.ciudad := '';
  elsif cfg->>'ciudad' = 'obligatorio' and not es_busco and char_length(new.ciudad) < 2 then
    raise exception 'Ingresá la ciudad'; end if;
  if cfg->>'barrio' = 'no' then new.barrio := '';
  elsif cfg->>'barrio' = 'obligatorio' and not es_busco and char_length(new.barrio) < 2 then
    raise exception 'Ingresá el barrio'; end if;

  -- Atributos del catálogo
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

  if tg_op = 'INSERT' and (select count(*) from public.publicaciones
       where user_id = new.user_id and created_at > now() - interval '24 hours') >= 20 then
    raise exception 'Alcanzaste el límite de 20 publicaciones por día';
  end if;
  return new;
end $$;
revoke execute on function public.validar_publicacion() from anon, authenticated, public;
