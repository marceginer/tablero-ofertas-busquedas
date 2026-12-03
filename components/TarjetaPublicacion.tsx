import Link from "next/link";
import Image from "next/image";
import { estadoEfectivo, formatoPrecio, formatoFecha } from "@/lib/formato";
import type { Estado, TipoPublicacion } from "@/lib/types";

export interface PubResumen {
  id: number;
  tipo: TipoPublicacion;
  titulo: string;
  descripcion: string;
  precio: number | null;
  moneda: string;
  a_convenir: boolean;
  estado: Estado;
  fecha_desde: string | null;
  fecha_hasta: string | null;
  ciudad: string;
  barrio: string;
  created_at: string;
  rubros: { nombre: string } | null;
  perfiles: { nombre: string; nombre_negocio: string | null } | null;
  publicacion_fotos: { path: string; orden: number }[];
}

export const fotoUrl = (path: string) =>
  `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/fotos/${path}`;

export function ChipTipo({ tipo }: { tipo: TipoPublicacion }) {
  return (
    <span className={`chip-tipo ${tipo === "ofrezco" ? "chip-ofrezco" : "chip-busco"}`}>
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
      {tipo === "ofrezco" ? "Ofrezco" : "Busco"}
    </span>
  );
}

export function BadgeEstado({ estado, fechaHasta }: { estado: Estado; fechaHasta: string | null }) {
  const e = estadoEfectivo(estado, fechaHasta);
  if (e.valor === "disponible") return null;
  return <span className="badge font-mono text-[11px] uppercase tracking-wider text-muted">{e.etiqueta}</span>;
}

export default function TarjetaPublicacion({ p }: { p: PubResumen }) {
  const foto = [...(p.publicacion_fotos ?? [])].sort((a, b) => a.orden - b.orden)[0];
  const autor = p.perfiles?.nombre_negocio || p.perfiles?.nombre || "";
  const inactiva = estadoEfectivo(p.estado, p.fecha_hasta).valor !== "disponible";
  return (
    <article className={`group relative flex flex-col bg-bg transition-colors hover:bg-subtle ${inactiva ? "opacity-70" : ""}`}>
      {foto ? (
        <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-subtle">
          <Image src={fotoUrl(foto.path)} alt={`Foto de ${p.titulo}`} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
        </div>
      ) : null}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <ChipTipo tipo={p.tipo} />
          <span className="eyebrow">{p.rubros?.nombre}</span>
          <BadgeEstado estado={p.estado} fechaHasta={p.fecha_hasta} />
        </div>
        <h2 className="text-[17px] font-semibold leading-snug tracking-tight text-balance">
          <Link href={`/publicacion/${p.id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {p.titulo}
          </Link>
        </h2>
        {!foto && <p className="line-clamp-3 text-sm leading-6 text-muted">{p.descripcion}</p>}
        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <div className="min-w-0 text-xs text-muted">
            <p className="truncate">{[p.barrio, p.ciudad].filter(Boolean).join(", ")}</p>
            {autor && <p className="truncate">{autor}</p>}
            {(p.fecha_desde || p.fecha_hasta) && (
              <p className="font-mono">
                {formatoFecha(p.fecha_desde) || "…"} → {formatoFecha(p.fecha_hasta) || "…"}
              </p>
            )}
          </div>
          <p className="shrink-0 font-mono text-base font-semibold tabular-nums">
            {formatoPrecio(p.precio, p.moneda, p.a_convenir)}
          </p>
        </div>
      </div>
    </article>
  );
}
