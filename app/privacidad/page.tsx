import type { Metadata } from "next";
import { getConfig } from "@/lib/config";

export const metadata: Metadata = { title: "Política de privacidad", description: "Cómo tratamos tus datos personales.", alternates: { canonical: "/privacidad" } };

export default async function Page() {
  const c = await getConfig();
  const contacto = c.email_contacto ?? "el email de contacto publicado en el sitio";
  const esAR = c.pais.toLowerCase().includes("argentin");
  return (
    <article className="container-page max-w-3xl py-12 prose-legal">
      <p className="eyebrow">Legal</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Política de privacidad</h1>
      <p className="mt-4">Responsable del tratamiento: <strong className="text-fg">{c.titular}</strong> ({c.pais}). Contacto: {contacto}.</p>

      <h2>1. Qué datos recolectamos</h2>
      <ul>
        <li>De la cuenta: email (identificador único), contraseña (guardada cifrada; nunca la vemos), nombre, nombre del negocio, teléfono, WhatsApp y sitio web opcionales, ciudad y barrio.</li>
        <li>No pedimos ni guardamos dirección exacta.</li>
        <li>De las publicaciones: textos, precio, fechas, atributos del rubro y hasta 5 fotos.</li>
        <li>Técnicos: cookies de sesión necesarias y, solo si lo aceptás, datos anónimos de navegación (Google Analytics).</li>
      </ul>

      <h2>2. Para qué los usamos</h2>
      <ul>
        <li>Crear y proteger tu cuenta, y permitirte publicar.</li>
        <li>Mostrar tus datos de contacto a otros usuarios registrados para que puedan comunicarse con vos.</li>
        <li>Moderar contenido denunciado y prevenir spam o fraude.</li>
      </ul>

      <h2>3. Quién ve tus datos</h2>
      <ul>
        <li>Público general: nombre, nombre del negocio, ciudad, barrio y tus publicaciones.</li>
        <li>Solo usuarios registrados: email, teléfono, WhatsApp y sitio web.</li>
        <li>Proveedores: Supabase (base de datos y archivos) y Netlify (alojamiento), que actúan como encargados del tratamiento. Los datos pueden alojarse fuera de {c.pais}.</li>
        <li>No vendemos ni cedemos tus datos con fines comerciales.</li>
      </ul>

      <h2 id="cookies">4. Cookies</h2>
      <ul>
        <li><strong className="text-fg">Necesarias:</strong> mantienen tu sesión iniciada. No se pueden desactivar.</li>
        <li><strong className="text-fg">Analítica (opcional):</strong> Google Analytics con IP anonimizada. Se cargan solo si las aceptás. Podés cambiar tu elección en «Preferencias de cookies», al pie de cada página.</li>
      </ul>

      <h2>5. Conservación</h2>
      <p>Conservamos los datos mientras tu cuenta esté activa. Al eliminar una publicación se borran sus fotos. Al eliminar la cuenta se borran tu perfil y tus publicaciones.</p>

      <h2 id="derechos">6. Tus derechos</h2>
      <p>Podés acceder, rectificar y actualizar tus datos desde «Mi perfil». Para eliminar tu cuenta o ejercer otros derechos, escribí a {contacto} desde el email registrado. Respondemos dentro de los 10 días hábiles.</p>
      {esAR && (
        <p>
          La AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA, en su carácter de Órgano de Control de la Ley N.º 25.326, tiene la
          atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por
          incumplimiento de las normas vigentes en materia de protección de datos personales.
        </p>
      )}

      <h2>7. Seguridad</h2>
      <p>Usamos conexiones cifradas (HTTPS), contraseñas con hash, verificación de email y reglas de acceso a nivel de base de datos. Ningún sistema es infalible: avisanos si detectás un problema.</p>

      <h2>8. Cambios</h2>
      <p>Si modificamos esta política lo vamos a informar en el sitio. Última actualización: diciembre de 2026.</p>
    </article>
  );
}
