import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { getSesion } from "@/lib/config";
import { formatoFecha, formatoPrecio, valorAtributo, estadoEfectivo } from "@/lib/formato";
import Galeria from "@/components/Galeria";
import { ChipTipo, BadgeEstado, fotoUrl } from "@/components/TarjetaPublicacion";
import { AccionesDueno, Denunciar, Moderar } from "@/components/AccionesPublicacion";
import type { Estado, TipoPublicacion } from "@/lib/types";

const cargar = cache(async (id: number) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("publicaciones")
    .select("*, rubros(id, nombre, rubro_atributos(orden, atributos(codigo, etiqueta, tipo, unidad))), perfiles(id, nombre, nombre_negocio, ciudad, barrio), publicacion_fotos(path, orden)")
    .eq("id", id)
    .maybeSingle();
  return data as any;
});

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  if (!/^\d+$/.test(id)) return {};
  const p = await cargar(Number(id));
  if (!p) return { title: "Publicación no encontrada" };
  const foto = [...p.publicacion_fotos].sort((a: any, b: any) => a.orden - b.orden)[0];
  const desc = p.descripcion.slice(0, 155);
  return {
    title: `${p.tipo === "busco" ? "Busco" : "Ofrezco"}: ${p.titulo}`,
    description: desc,
    alternates: { canonical: `/publicacion/${p.id}` },
    openGraph: { title: p.titulo, description: desc, ...(foto ? { images: [{ url: fotoUrl(foto.path) }] } : {}) },
    robots: p.oculta ? { index: false } : undefined,
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const p = await cargar(Number(id));
  if (!p) notFound();
  const { user, perfil } = await getSesion();
  const esDueno = user?.id === p.user_id;

  let contacto: { email: string; telefono: string; whatsapp: string | null; sitio_web: string | null } | null = null;
  if (user) {
    const supabase = await createClient();
    const { data } = await supabase.from("perfiles_contacto").select("email, telefono, whatsapp, sitio_web").eq("id", p.user_id).single();
    contacto = data;
  }

  const fotos = [...p.publicacion_fotos].sort((a: any, b: any) => a.orden - b.orden).map((f: any) => f.path);
  const defs = [...(p.rubros?.rubro_atributos ?? [])].sort((a: any, b: any) => a.orden - b.orden).map((r: any) => r.atributos);
  const detalles = defs
    .map((d: any) => ({ etiqueta: d.etiqueta, valor: valorAtributo(p.atributos?.[d.codigo], d.tipo, d.unidad) }))
    .filter((d: any) => d.valor !== null);
  const autor = p.perfiles?.nombre_negocio || p.perfiles?.nombre;
  const wa = (contacto?.whatsapp || contacto?.telefono || "").replace(/\D/g, "");
  const estado = estadoEfectivo(p.estado as Estado, p.fecha_hasta);

  return (
    <div className="container-page py-8">
      <nav aria-label="Ruta" className="mb-6 text-sm text-muted">
        <Link href="/" className="hover:text-fg">Tablero</Link>
        <span aria-hidden> / </span>
        <Link href={`/?rubro=${p.rubros?.id}`} className="hover:text-fg">{p.rubros?.nombre}</Link>
      </nav>

      {p.oculta && (
        <p className="alert mb-6 border-warning text-warning">
          Esta publicación fue ocultada por un administrador{p.motivo_ocultamiento ? `: ${p.motivo_ocultamiento}` : "."} Solo vos y los administradores la ven.
        </p>
      )}

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-8">
          <header className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <ChipTipo tipo={p.tipo as TipoPublicacion} />
              <span className="eyebrow">{p.rubros?.nombre}</span>
              <BadgeEstado estado={p.estado} fechaHasta={p.fecha_hasta} />
            </div>
            <h1 className="text-3xl font-semibold leading-tight tracking-[-0.02em] text-balance sm:text-4xl">{p.titulo}</h1>
            <p className="font-mono text-2xl font-semibold tabular-nums">{formatoPrecio(p.precio === null ? null : Number(p.precio), p.moneda, p.a_convenir)}</p>
          </header>

          <Galeria fotos={fotos} titulo={p.titulo} />

          <section aria-labelledby="h-desc">
            <h2 id="h-desc" className="eyebrow mb-3">Descripción</h2>
            <p className="whitespace-pre-line leading-7 text-pretty">{p.descripcion}</p>
          </section>

          {(detalles.length > 0 || p.fecha_desde || p.fecha_hasta) && (
            <section aria-labelledby="h-det">
              <h2 id="h-det" className="eyebrow mb-3">Detalles</h2>
              <dl className="grid border-l border-t border-line sm:grid-cols-2">
                {p.fecha_desde && <Fila t="Desde" v={formatoFecha(p.fecha_desde)} />}
                {p.fecha_hasta && <Fila t="Hasta" v={formatoFecha(p.fecha_hasta)} />}
                {detalles.map((d: any) => <Fila key={d.etiqueta} t={d.etiqueta} v={d.valor} />)}
              </dl>
            </section>
          )}
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            <p className="eyebrow">Publicado por</p>
            <p className="mt-2 text-lg font-semibold">{autor}</p>
            <p className="text-sm text-muted">{[p.barrio, p.ciudad].filter(Boolean).join(", ")}</p>
            <p className="mt-1 text-xs text-muted">Publicado el {formatoFecha(p.created_at)}</p>

            <div className="mt-5 border-t border-line pt-5">
              {contacto ? (
                <ul className="flex flex-col gap-2 text-sm">
                  {wa && (
                    <li>
                      <a className="btn btn-primary w-full" href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hola, vi tu publicación "${p.titulo}"`)}`}
                        target="_blank" rel="noopener noreferrer">Escribir por WhatsApp</a>
                    </li>
                  )}
                  {contacto.telefono && <li className="flex justify-between gap-2"><span className="text-muted">Teléfono</span><a className="link font-mono" href={`tel:${contacto.telefono.replace(/[^\d+]/g, "")}`}>{contacto.telefono}</a></li>}
                  <li className="flex justify-between gap-2"><span className="text-muted">Email</span><a className="link truncate" href={`mailto:${contacto.email}`}>{contacto.email}</a></li>
                  {contacto.sitio_web && <li className="flex justify-between gap-2"><span className="text-muted">Web</span><a className="link truncate" href={contacto.sitio_web} target="_blank" rel="noopener noreferrer nofollow ugc">{contacto.sitio_web.replace(/^https?:\/\//, "")}</a></li>}
                </ul>
              ) : (
                <div className="flex flex-col gap-3 text-sm">
                  <p className="text-muted">Los datos de contacto solo se muestran a usuarios registrados.</p>
                  <Link href={`/ingresar?next=/publicacion/${p.id}`} className="btn btn-primary">Ingresar para ver el contacto</Link>
                  <Link href="/registro" className="text-center link">Crear una cuenta gratis</Link>
                </div>
              )}
            </div>
          </div>

          {estado.valor !== "disponible" && (
            <p className="alert text-muted">Estado actual: <strong className="text-fg">{estado.etiqueta}</strong>.</p>
          )}
          {esDueno && <AccionesDueno id={p.id} estado={p.estado} />}
          {perfil?.es_admin && <Moderar id={p.id} oculta={p.oculta} />}
          {user && !esDueno && <Denunciar id={p.id} />}
          <p className="text-xs leading-5 text-muted">
            Nunca pagues por adelantado sin verificar. El sitio no interviene en las operaciones entre usuarios.
          </p>
        </aside>
      </div>
    </div>
  );
}

function Fila({ t, v }: { t: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-r border-line px-4 py-3 text-sm">
      <dt className="text-muted">{t}</dt>
      <dd className="text-right font-medium">{v}</dd>
    </div>
  );
}
