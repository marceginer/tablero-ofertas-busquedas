import Link from "next/link";
import Image from "next/image";
import { MapPin, Clock, CalendarRange } from "lucide-react";
import { estadoEfectivo, formatoPrecio, formatoFecha, haceCuanto } from "@/lib/formato";
import { IconoRubro, estiloRubro } from "@/lib/rubro-visual";
import Avatar from "./Avatar";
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
  rubros: { nombre: string; icono?: string; color?: string } | null;
  perfiles: { nombre: string; nombre_negocio: string | null } | null;
  publicacion_fotos: { path: string; orden: number }[];
}

export const fotoUrl = (path: string) =>
  `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/fotos/${path}`;

export function ChipTipo({ tipo, className = "" }: { tipo: TipoPublicacion; className?: string }) {
  return (
    <span className={`chip-tipo ${tipo === "ofrezco" ? "chip-ofrezco" : "chip-busco"} ${className}`}>
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
      {tipo === "ofrezco" ? "Ofrezco" : "Busco"}
    </span>
  );
}

export function BadgeEstado({ estado, fechaHasta, className = "" }: { estado: Estado; fechaHasta: string | null; className?: string }) {
  const e = estadoEfectivo(estado, fechaHasta);
  if (e.valor === "disponible") return null;
  return <span className={`badge text-muted ${className}`}>{e.etiqueta}</span>;
}

export default function TarjetaPublicacion({ p }: { p: PubResumen }) {
  const foto = [...(p.publicacion_fotos ?? [])].sort((a, b) => a.orden - b.orden)[0];
  const autor = p.perfiles?.nombre_negocio || p.perfiles?.nombre || "";
  const inactiva = estadoEfectivo(p.estado, p.fecha_hasta).valor !== "disponible";
  const estilo = estiloRubro(p.rubros?.color);
  return (
    <article className={`card card-hover group relative flex flex-col overflow-hidden ${inactiva ? "opacity-75" : ""}`}>
      <div className={`relative overflow-hidden ${foto ? "aspect-[16/10]" : "aspect-[16/6] sm:aspect-[16/10]"}`} style={foto ? undefined : estilo}>
        {foto ? (
          <Image src={fotoUrl(foto.path)} alt={`Foto de ${p.titulo}`} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <IconoRubro icono={p.rubros?.icono} className="h-12 w-12 opacity-80 sm:h-16 sm:w-16 transition-transform duration-500 group-hover:scale-110" strokeWidth={1.3} />
            <span aria-hidden className="absolute -bottom-6 -right-6 h-28 w-28 rounded-full bg-current opacity-[0.07]" />
            <span aria-hidden className="absolute -left-4 -top-8 h-20 w-20 rounded-full bg-current opacity-[0.05]" />
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <ChipTipo tipo={p.tipo} className="shadow-sm" />
          <BadgeEstado estado={p.estado} fechaHasta={p.fecha_hasta} className="shadow-sm" />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-4 sm:p-5">
        <p className="flex items-center gap-1.5 text-xs font-medium" style={{ color: estilo.color }}>
          <IconoRubro icono={p.rubros?.icono} className="h-3.5 w-3.5" />
          {p.rubros?.nombre}
        </p>
        <h2 className="text-[17px] font-semibold leading-snug tracking-tight">
          <Link href={`/publicacion/${p.id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {p.titulo}
          </Link>
        </h2>
        <p className="line-clamp-2 text-sm leading-6 text-muted">{p.descripcion}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" aria-hidden />{[p.barrio, p.ciudad].filter(Boolean).join(", ")}</span>
          {(p.fecha_desde || p.fecha_hasta) && (
            <span className="inline-flex items-center gap-1 tabular-nums">
              <CalendarRange className="h-3.5 w-3.5" aria-hidden />{formatoFecha(p.fecha_desde) || "…"} – {formatoFecha(p.fecha_hasta) || "…"}
            </span>
          )}
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-3.5">
          <div className="flex min-w-0 items-center gap-2">
            <Avatar nombre={autor} />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-xs font-medium">{autor}</p>
              <p className="inline-flex items-center gap-1 text-[11px] text-muted"><Clock className="h-3 w-3" aria-hidden />{haceCuanto(p.created_at)}</p>
            </div>
          </div>
          <p className="shrink-0 text-lg font-semibold tracking-tight tabular-nums">
            {formatoPrecio(p.precio, p.moneda, p.a_convenir)}
          </p>
        </div>
      </div>
    </article>
  );
}
