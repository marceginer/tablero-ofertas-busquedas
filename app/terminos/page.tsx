import type { Metadata } from "next";
import { getConfig } from "@/lib/config";

export const metadata: Metadata = { title: "Términos y condiciones", description: "Condiciones de uso del tablero.", alternates: { canonical: "/terminos" } };

export default async function Page() {
  const c = await getConfig();
  return (
    <article className="container-page max-w-3xl py-12 prose-legal">
      <p className="eyebrow">Legal</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Términos y condiciones</h1>
      <p className="mt-4">Estos términos regulan el uso de «{c.titulo}», cuyo titular es <strong className="text-fg">{c.titular}</strong> ({c.pais}). Al registrarte los aceptás.</p>

      <h2>1. Qué es el sitio</h2>
      <p>Un tablero donde los usuarios publican lo que ofrecen o lo que buscan para que otros los contacten. El sitio no vende, no compra, no cobra, no intermedia pagos y no garantiza ninguna operación.</p>

      <h2>2. Exención de responsabilidad</h2>
      <p><strong className="text-fg">{c.titular} no se responsabiliza por ninguna transacción entre las partes</strong>, ni por la veracidad, calidad, seguridad, legalidad o disponibilidad de lo publicado, ni por pagos, entregas, reservas, prestaciones, daños o incumplimientos derivados de acuerdos entre usuarios. Cada usuario es el único responsable de verificar la información y de las operaciones que realice.</p>

      <h2>3. Cuenta</h2>
      <ul>
        <li>Cada cuenta se asocia a un email único y verificado. Sos responsable de mantener tu contraseña en secreto.</li>
        <li>Los datos que cargues deben ser verdaderos. No publiques tu dirección exacta.</li>
        <li>Podemos suspender cuentas que incumplan estos términos.</li>
      </ul>

      <h2>4. Publicaciones</h2>
      <ul>
        <li>Solo quien creó una publicación puede editarla, cambiar su estado o eliminarla.</li>
        <li>Está prohibido publicar contenido ilegal, engañoso, ofensivo, discriminatorio, armas, drogas, contenido sexual, datos de terceros sin autorización o spam.</li>
        <li>Los administradores pueden ocultar publicaciones denunciadas o que incumplan estas reglas, sin obligación de aviso previo.</li>
        <li>Límite: 20 publicaciones nuevas por día y 5 fotos por publicación.</li>
        <li>Al subir fotos declarás tener derecho a usarlas y nos autorizás a mostrarlas en el sitio.</li>
      </ul>

      <h2>5. Recomendaciones de seguridad</h2>
      <ul>
        <li>No pagues por adelantado sin verificar a la otra parte.</li>
        <li>Encontrate en lugares públicos y concurridos.</li>
        <li>Denunciá cualquier publicación sospechosa con el botón «Denunciar publicación».</li>
      </ul>

      <h2>6. Cambios y ley aplicable</h2>
      <p>Podemos modificar estos términos publicando la nueva versión en el sitio. Se aplican las leyes de {c.pais}.</p>
      <p>Última actualización: diciembre de 2026.</p>
    </article>
  );
}
