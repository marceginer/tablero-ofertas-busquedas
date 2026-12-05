import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { getSesion } from "@/lib/config";
import { formatoFecha, formatoPrecio, valorAtributo, estadoEfectivo, haceCuanto, zona } from "@/lib/formato";
import Galeria from "@/components/Galeria";
import Avatar from "@/components/Avatar";
import { InsigniaRubro, IconoRubro, estiloRubro } from "@/lib/rubro-visual";
import { MapPin, Clock, MessageCircle, Phone, Mail, Globe, ChevronRight, ShieldAlert } from "lucide-react";
import { ChipTipo, BadgeEstado, fotoUrl } from "@/components/TarjetaPublicacion";
import { AccionesDueno, Denunciar, Moderar } from "@/components/AccionesPublicacion";
import type { Estado, TipoPublicacion } from "@/lib/types";

const cargar = cache(async (id: number) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("publicaciones")
    .select("*, rubros(id, nombre, icono, color, campos, rubro_atributos(orden, atributos(codigo, etiqueta, tipo, unidad))), perfiles(id, nombre, nombre_negocio, ciudad, barrio), publicacion_fotos(path, orden)")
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
      <nav aria-label="Ruta" className="mb-6 flex items-center gap-1 text-sm text-muted">
        <Link href="/" className="hover:text-fg">Tablero</Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        <Link href={`/?rubro=${p.rubros?.id}#tablero`} className="inline-flex items-center gap-1.5 hover:text-fg">
          <IconoRubro icono={p.rubros?.icono} className="h-3.5 w-3.5" />{p.rubros?.nombre}
        </Link>
      </nav>

      {esDueno && p.rubros?.campos?.fotos === "obligatorio" && fotos.length === 0 && (
        <p className="alert mb-6 border-warning text-warning">
          Este aviso <strong>no se muestra en el tablero</strong> porque el rubro {p.rubros?.nombre} requiere al menos una foto.{" "}
          <Link href={`/publicacion/${p.id}/editar`} className="link">Agregá una foto</Link> para publicarlo.
        </p>
      )}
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
              <span className="inline-flex items-center gap-1.5 rounded-[3px] px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wide" style={estiloRubro(p.rubros?.color)}>
                <IconoRubro icono={p.rubros?.icono} className="h-3.5 w-3.5" />{p.rubros?.nombre}
              </span>
              <BadgeEstado estado={p.estado} fechaHasta={p.fecha_hasta} />
            </div>
            <h1 className="text-4xl leading-[1.05] text-balance sm:text-6xl">{p.titulo}</h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" aria-hidden />{zona(p.barrio, p.ciudad)}</span>
              <span className="inline-flex items-center gap-1"><Clock className="h-4 w-4" aria-hidden />Publicado {haceCuanto(p.created_at)}</span>
            </div>
            <p className="text-3xl font-bold tabular-nums">{formatoPrecio(p.precio === null ? null : Number(p.precio), p.moneda, p.a_convenir)}</p>
          </header>

          {fotos.length > 0 ? <Galeria fotos={fotos} titulo={p.titulo} /> : (
            <div className="relative flex aspect-[16/7] items-center justify-center overflow-hidden rounded-[3px]" style={estiloRubro(p.rubros?.color)}>
              <IconoRubro icono={p.rubros?.icono} className="h-20 w-20 opacity-80" strokeWidth={1.2} />
              <span aria-hidden className="bg-puntos absolute inset-0 opacity-40 [mask-image:linear-gradient(135deg,transparent_35%,#000)]" />
            </div>
          )}

          <section aria-labelledby="h-desc" className="card p-6">
            <h2 id="h-desc" className="eyebrow mb-3">Descripción</h2>
            <p className="whitespace-pre-line text-[15px] leading-7 text-pretty">{p.descripcion}</p>
          </section>

          {(detalles.length > 0 || p.fecha_desde || p.fecha_hasta) && (
            <section aria-labelledby="h-det" className="card overflow-hidden">
              <h2 id="h-det" className="eyebrow px-6 pb-3 pt-6">Detalles</h2>
              <dl className="grid border-t border-line sm:grid-cols-2">
                {p.fecha_desde && <Fila t="Desde" v={formatoFecha(p.fecha_desde)} />}
                {p.fecha_hasta && <Fila t="Hasta" v={formatoFecha(p.fecha_hasta)} />}
                {detalles.map((d: any) => <Fila key={d.etiqueta} t={d.etiqueta} v={d.valor} />)}
              </dl>
            </section>
          )}
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <p className="eyebrow">Publicado por</p>
            <div className="mt-3 flex items-center gap-3">
              <Avatar nombre={autor ?? ""} size="md" />
              <div className="min-w-0">
                <p className="truncate font-semibold">{autor}</p>
                <p className="text-sm text-muted">{[p.perfiles?.barrio, p.perfiles?.ciudad].filter(Boolean).join(", ")}</p>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted">Publicado el {formatoFecha(p.created_at)}</p>

            <div className="mt-5 border-t border-line pt-5">
              {contacto ? (
                <ul className="flex flex-col gap-2 text-sm">
                  {wa && (
                    <li>
                      <a className="btn btn-accent min-h-11 w-full" href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hola, vi tu publicación "${p.titulo}"`)}`}
                        target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4" aria-hidden />Escribir por WhatsApp</a>
                    </li>
                  )}
                  {contacto.telefono && <li className="flex items-center justify-between gap-2 pt-2"><span className="inline-flex items-center gap-1.5 text-muted"><Phone className="h-4 w-4" aria-hidden />Teléfono</span><a className="link tabular-nums" href={`tel:${contacto.telefono.replace(/[^\d+]/g, "")}`}>{contacto.telefono}</a></li>}
                  <li className="flex items-center justify-between gap-2"><span className="inline-flex items-center gap-1.5 text-muted"><Mail className="h-4 w-4" aria-hidden />Email</span><a className="link truncate" href={`mailto:${contacto.email}`}>{contacto.email}</a></li>
                  {contacto.sitio_web && <li className="flex items-center justify-between gap-2"><span className="inline-flex items-center gap-1.5 text-muted"><Globe className="h-4 w-4" aria-hidden />Web</span><a className="link truncate" href={contacto.sitio_web} target="_blank" rel="noopener noreferrer nofollow ugc">{contacto.sitio_web.replace(/^https?:\/\//, "")}</a></li>}
                </ul>
              ) : (
                <div className="flex flex-col gap-3 text-sm">
                  <p className="text-muted">Los datos de contacto solo se muestran a usuarios registrados.</p>
                  <Link href={`/ingresar?next=/publicacion/${p.id}`} className="btn btn-accent min-h-11">Ingresar para ver el contacto</Link>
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
          <p className="flex gap-2 text-xs leading-5 text-muted">
            <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden />
            Nunca pagues por adelantado sin verificar. El sitio no interviene en las operaciones entre usuarios.
          </p>
        </aside>
      </div>
    </div>
  );
}

function Fila({ t, v }: { t: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-line px-6 py-3.5 text-sm sm:odd:border-r">
      <dt className="text-muted">{t}</dt>
      <dd className="text-right font-medium">{v}</dd>
    </div>
  );
}
