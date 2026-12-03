# TableroOfertas — Documento de proyecto

Resumen completo del proyecto: requisitos, decisiones, arquitectura, estado y pendientes.
Sirve como contexto para retomar el trabajo en cualquier sesión (Claude Code, Claude Projects o una persona).

## 1. Objetivo
Sitio web donde personas y negocios publican lo que **ofrecen** o lo que **buscan**, organizado por rubros,
para unir a quien necesita algo con quien lo tiene. El sitio no intermedia: solo conecta.

## 2. Requisitos del cliente (originales)
- Login por usuario; registro con **email único** y contraseña con requisitos estándar.
- Tablero público de publicaciones «ofrezco» / «busco».
- Tabla de **rubros** ampliable (Tiempo Libre, Automotores, Seguros, Gastronomía, Espectáculos, Mascotas, Cuidado de la Salud, etc.).
- Datos del usuario: email, teléfono, ciudad, barrio, nombre del negocio. **Sin dirección exacta.**
- Publicación: descripción, precio, estado (bloqueado, vendido, no disponible…), fecha desde/hasta y atributos.
- **Atributos configurables por rubro** (cada rubro define si se ingresan o no): cantidad de personas, mascotas, pileta,
  kilometraje, color, modelo, combustible, puertas, horario, actores, director, duración, reservar al teléfono, tipo de cocina, etc.
- Solo quien publicó puede **eliminar** su publicación y **cambiar su estado**.
- Diseño siguiendo las reglas de diseño de Vercel (Web Interface Guidelines) con una UI de calidad, no genérica.

## 3. Decisiones tomadas con el cliente
| Tema | Decisión |
|---|---|
| Contacto (email/teléfono/WhatsApp) | Visible **solo con sesión iniciada** |
| Rubros y atributos | Los gestiona un **administrador** |
| Administrador inicial | `marceginer@gmail.com` (automático al registrarse); puede nombrar otros |
| Emparejamiento | Solo **tablero con filtros** (rubro, palabras clave en título/descripción, tipo, ciudad) |
| Fotos | Sí, **hasta 5** por publicación |
| País, título, logo, titular | En **tabla de configuración**; sin logo se muestra solo el título |
| Aviso legal en el pie | «{titular} no se responsabiliza por ninguna transacción entre las partes» |
| Contraseña | **Mín. 8 caracteres, 1 mayúscula, 1 minúscula, 1 número**; especiales permitidos; se rechazan contraseñas filtradas (HaveIBeenPwned) |
| Moderación | Admin puede **ocultar** (no borrar) publicaciones denunciadas |
| Despliegue | **Netlify** + **Supabase** |
| Idioma | Castellano rioplatense (voseo) |

Requisitos permanentes del cliente para toda app web: manual de usuario en PDF accesible desde el menú Ayuda (se actualiza en cada cambio),
privacidad, términos, banner de cookies, HTTPS, metadatos SEO, imagen para compartir, favicon, sitemap/robots, ALT en imágenes,
imágenes comprimidas, contraste AA, mobile, 404 propia, formularios validados, antispam, analytics, un único CTA claro, sin secretos en el frontend.

## 4. Recursos
| Recurso | Valor |
|---|---|
| Sitio | https://tablero-ofertas-busquedas.netlify.app |
| Netlify site ID | `f50f3433-6544-4b1b-b30b-b4950d1f7512` (nombre `tablero-ofertas-busquedas`) |
| Supabase | proyecto `tablero`, ref `mrhgeufqiqxvsgnxdyqz`, región sa-east-1, plan Free |
| GitHub | https://github.com/marceginer/tablero-ofertas-busquedas (rama `main`) |
| Carpeta local del cliente | `C:\Notocar\IA\TableroOfertas` |
| Variables (públicas) | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL` (cargadas en Netlify) |

No se usa la `service_role` key en ningún lugar.

## 5. Arquitectura
- **Next.js 15** (App Router, Server Actions) + **Tailwind 4** + Geist + lucide-react.
- **Supabase**: Auth (email/contraseña con confirmación), Postgres con **RLS**, Storage (`fotos`, `sitio`).
- Netlify con `@netlify/plugin-nextjs`.

### Base de datos (supabase/migrations/0001–0005)
| Tabla | Uso |
|---|---|
| `site_config` | fila única: título, descripción, titular, país, moneda, email contacto, logo, GA4 |
| `perfiles` | datos públicos (nombre, negocio, ciudad, barrio, es_admin) |
| `perfiles_contacto` | email, teléfono, WhatsApp, web — solo `authenticated` |
| `rubros` | nombre, descripción, orden, activo, **icono**, **color** |
| `atributos` | catálogo: código, etiqueta, tipo (texto/número/booleano/lista/fecha/hora), opciones, unidad |
| `rubro_atributos` | rubro × atributo → obligatorio/opcional (sin fila = no corresponde) |
| `publicaciones` | tipo, título, descripción, precio, moneda, a convenir, estado, fechas, ciudad, barrio, atributos JSONB, oculta, tsvector |
| `publicacion_fotos` | hasta 5 por publicación (trigger) |
| `denuncias` | una por usuario y publicación |

Funciones: `is_admin()`, `set_admin()`, `moderar_publicacion()`, trigger `validar_publicacion()` (valida atributos contra el rubro,
límite 20 publicaciones/día), `handle_new_user()` (crea perfil; admin inicial).

### Seguridad verificada (pruebas directas contra la API)
- Anónimos no leen contactos ni denuncias ni pueden publicar.
- Nadie puede auto-asignarse admin ni des-ocultar su publicación.
- **Ni un admin** puede editar, cambiar estado o borrar publicaciones ajenas.
- No se pueden subir fotos a la carpeta de otro usuario.
- Atributos que no corresponden al rubro o faltantes obligatorios se rechazan en la base.

## 6. Configuración de Supabase Auth (hecha por el cliente)
- Site URL `https://tablero-ofertas-busquedas.netlify.app`; Redirect URLs `https://tablero-ofertas-busquedas.netlify.app/**`.
- SMTP: Gmail (`smtp.gmail.com:587`, contraseña de aplicación), remitente «Tablero de Ofertas».
- Contraseña: mínimo 8, «Lowercase, uppercase letters and digits».
- Plantillas en castellano con `token_hash` → `/auth/callback` (funciona aunque el email se abra en otro dispositivo).

## 7. Historial de cambios
1. Construcción inicial (esquema, RLS, tablero, publicaciones, admin, legales, SEO, manual PDF) y despliegue.
2. Correcciones por pruebas: formularios que se borraban al fallar, fotos que no se eliminaban del storage, superposición en tablero.
3. Regla de contraseña 8 + mayúscula + minúscula + número.
4. Confirmación de email desde otro dispositivo: mensaje correcto y token fuera de la URL.
5. Plantillas de email en castellano (verificadas extremo a extremo).
6. **Rediseño visual**: identidad cálida, acento coral, íconos y colores por rubro, portada con actividad real. Manual v1.2.

## 8. Pendientes
- [ ] El cliente se registra con `marceginer@gmail.com` y se verifica que quede como administrador.
- [ ] Completar Administración → Configuración: **Titular** y **Email de contacto** (hoy «El titular del sitio»).
- [ ] Opcional: conectar el repo de GitHub a Netlify para despliegue automático en cada push.
- [ ] Opcional: ID de Google Analytics 4.
- [ ] Opcional: dominio propio y SMTP con Resend en lugar de Gmail.

## 9. Riesgos conocidos
- Supabase Free pausa el proyecto tras 1 semana sin actividad; máximo 2 proyectos activos (club-padel-suite quedó pausado).
- Gmail SMTP ≈ 500 emails/día y el remitente es la cuenta personal.
- Primera visita tras inactividad tarda ~5 s (arranque en frío de Netlify).
- La baja de cuenta se hace a pedido por email (borrar usuarios de Auth requiere la service_role key, que no se expone).

## 10. Cómo trabajar
```bash
npm install
cp .env.example .env.local   # completar con los valores públicos de la sección 4
npm run dev
```
Manual: editar `docs/manual.html` y regenerar `public/manual-usuario.pdf` (Playwright `page.pdf`). Actualizarlo en cada cambio funcional.
