import type { Metadata } from "next";
import Link from "next/link";
import { getConfig } from "@/lib/config";

export const metadata: Metadata = { title: "Ayuda", description: "Manual de usuario y preguntas frecuentes.", alternates: { canonical: "/ayuda" } };

const faq = [
  { p: "¿Cómo me registro?", r: "Entrá a «Crear cuenta», completá tus datos y confirmá el email que te enviamos. La contraseña debe tener al menos 8 caracteres, con una mayúscula, una minúscula y un número (puede incluir caracteres especiales), y no puede haber aparecido en filtraciones conocidas." },
  { p: "¿Por qué no veo el teléfono de quien publicó?", r: "Los datos de contacto solo se muestran a usuarios con sesión iniciada. Así evitamos que los copien robots." },
  { p: "¿Cómo busco algo?", r: "En el tablero, escribí palabras clave (se buscan en el título y la descripción), filtrá por rubro, por ciudad o por «Ofrecen / Buscan»." },
  { p: "¿Cómo publico?", r: "Tocá «Publicar», elegí si ofrecés o buscás, el rubro y completá los campos. Los campos marcados con * son obligatorios para ese rubro. Podés subir hasta 5 fotos." },
  { p: "¿Es obligatorio poner precio y zona?", r: "En «Ofrezco», sí: precio (o «A convenir») y ciudad. En «Busco» son opcionales: si no indicás presupuesto figura «A convenir» y si no indicás zona figura «Cualquier zona»." },
  { p: "¿Cómo marco algo como vendido o reservado?", r: "En «Mis publicaciones» o en la publicación, cambiá el estado en el selector. Solo vos podés hacerlo." },
  { p: "¿Qué significa «Vencido»?", r: "La fecha «hasta» ya pasó. Editá la publicación para extenderla." },
  { p: "¿Puedo borrar una publicación?", r: "Sí, solo quien la publicó. Se borran también sus fotos." },
  { p: "Vi algo sospechoso", r: "Abrí la publicación y usá «Denunciar publicación». Un administrador la revisa." },
];

export default async function Page() {
  const c = await getConfig();
  return (
    <div className="container-page max-w-3xl py-12">
      <p className="eyebrow">Ayuda</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Centro de ayuda</h1>
      <a href="/manual-usuario.pdf" target="_blank" rel="noopener" className="card mt-8 flex items-center justify-between gap-4 p-5 hover:bg-subtle">
        <div>
          <p className="font-semibold">Manual de usuario (PDF)</p>
          <p className="text-sm text-muted">Guía paso a paso para usuarios y administradores.</p>
        </div>
        <span className="btn btn-primary shrink-0">Descargar</span>
      </a>
      <h2 className="mt-12 text-lg font-semibold">Preguntas frecuentes</h2>
      <div className="mt-4 divide-y divide-line border-y border-line">
        {faq.map((f) => (
          <details key={f.p} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
              {f.p}<span aria-hidden className="font-mono text-muted transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-2 text-sm leading-6 text-muted">{f.r}</p>
          </details>
        ))}
      </div>
      {c.email_contacto && <p className="mt-8 text-sm text-muted">¿Otra consulta? Escribinos a <a className="link" href={`mailto:${c.email_contacto}`}>{c.email_contacto}</a>.</p>}
      <p className="mt-4 text-sm"><Link className="link" href="/terminos">Términos y condiciones</Link> · <Link className="link" href="/privacidad">Política de privacidad</Link></p>
    </div>
  );
}
