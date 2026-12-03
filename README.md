# Tablero de Ofertas y Búsquedas

Next.js 15 (App Router) + Supabase (Auth, Postgres con RLS, Storage) desplegado en Netlify.

- Producción: https://tablero-ofertas-busquedas.netlify.app
- Supabase: proyecto `tablero` (sa-east-1, ref `mrhgeufqiqxvsgnxdyqz`)
- Manual de usuario: `public/manual-usuario.pdf` (fuente: `docs/manual.html`, se regenera con Playwright)

## Variables de entorno (todas públicas, sin secretos)
Ver `.env.example`. No se usa la `service_role` key en ningún lado.

## Seguridad (en la base, no solo en la UI)
- `perfiles_contacto` (email, teléfono) solo es legible con sesión iniciada.
- Publicaciones: insertar, editar, cambiar estado y borrar **solo el dueño** (RLS + permisos por columna). Los administradores no pueden editarlas; solo ocultarlas con `moderar_publicacion()`.
- Atributos dinámicos validados por el trigger `validar_publicacion()` contra `rubro_atributos` (obligatorio / opcional / sin fila = no corresponde).
- Máx. 5 fotos por publicación, 20 publicaciones/día por usuario, honeypot en formularios.
- Administrador inicial: el email configurado en `handle_new_user()`; luego `set_admin()`.

## Migraciones
`supabase/migrations/0001..0004` (ya aplicadas en el proyecto).

## Desarrollo
```bash
npm install && npm run dev
```
