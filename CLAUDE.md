# TableroOfertas

Leé `docs/PROYECTO.md` antes de trabajar: contiene requisitos, decisiones del cliente, recursos (Supabase, Netlify, GitHub), arquitectura y pendientes.

Reglas del proyecto:
- Idioma de la UI y textos: castellano rioplatense (voseo).
- Toda regla de permisos va en la base (RLS, permisos por columna, triggers), no solo en la UI. Solo el dueño edita, cambia estado o borra sus publicaciones.
- Nunca usar ni exponer la `service_role` key; el frontend usa solo la publishable key.
- Cada cambio funcional actualiza el manual: `docs/manual.html` → `public/manual-usuario.pdf`.
- Migraciones nuevas en `supabase/migrations/` con numeración correlativa.
- Antes de desplegar: `npx tsc --noEmit` y `npx next build`.
- Respetar el sistema visual de `app/globals.css` (tokens, `.card`, `.btn-accent`, colores de rubro `--r-*`) y `lib/rubro-visual.tsx`.
