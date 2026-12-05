import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSesion } from "@/lib/config";
import { formatoFecha, formatoPrecio } from "@/lib/formato";
import { ChipTipo, BadgeEstado } from "@/components/TarjetaPublicacion";
import { AccionesDueno } from "@/components/AccionesPublicacion";

export const metadata: Metadata = { title: "Mis publicaciones", robots: { index: false } };

export default async function Page() {
  const { user } = await getSesion();
  if (!user) redirect("/ingresar?next=/mis-publicaciones");
  const supabase = await createClient();
  const { data } = await supabase
    .from("publicaciones")
    .select("id, tipo, titulo, precio, moneda, a_convenir, estado, fecha_hasta, oculta, created_at, rubros(nombre, campos), publicacion_fotos(count)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  const pubs = (data ?? []) as any[];

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Tu cuenta</p>
          <h1 className="mt-2 text-4xl sm:text-5xl">Mis publicaciones</h1>
        </div>
        <Link href="/publicar" className="btn btn-primary">Nueva publicación</Link>
      </div>
      {pubs.length === 0 ? (
        <div className="card mt-8 border-dashed px-6 py-14 text-center">
          <p className="font-medium">Todavía no publicaste nada.</p>
          <p className="mt-1 text-sm text-muted">Contá qué ofrecés o qué estás buscando.</p>
        </div>
      ) : (
        <ul className="card mt-8 divide-y divide-line px-5">
          {pubs.map((p) => (
            <li key={p.id} className="flex flex-col gap-3 py-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <ChipTipo tipo={p.tipo} />
                  <span className="eyebrow">{p.rubros?.nombre}</span>
                  <BadgeEstado estado={p.estado} fechaHasta={p.fecha_hasta} />
                  {p.oculta && <span className="badge border-warning text-warning">Oculta por moderación</span>}
                  {p.rubros?.campos?.fotos === "obligatorio" && !(p.publicacion_fotos?.[0]?.count > 0) && <span className="badge border-warning text-warning">Sin foto: no visible</span>}
                </div>
                <Link href={`/publicacion/${p.id}`} className="mt-1 block truncate font-medium hover:underline">{p.titulo}</Link>
                <p className="text-xs text-muted">
                  <span className="font-mono tabular-nums">{formatoPrecio(p.precio === null ? null : Number(p.precio), p.moneda, p.a_convenir)}</span>
                  {" · "}Publicada el {formatoFecha(p.created_at)}
                </p>
              </div>
              <AccionesDueno id={p.id} estado={p.estado} compacto />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
