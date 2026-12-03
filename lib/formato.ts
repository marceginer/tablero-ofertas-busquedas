import type { Estado } from "@/lib/types";
import { ESTADOS } from "@/lib/types";

export function formatoPrecio(precio: number | null, moneda: string, aConvenir: boolean) {
  if (aConvenir || precio === null) return "A convenir";
  try {
    return new Intl.NumberFormat("es-AR", { style: "currency", currency: moneda, minimumFractionDigits: precio % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(precio);
  } catch {
    return `${moneda} ${precio}`;
  }
}

export function formatoFecha(f: string | null) {
  if (!f) return "";
  const [y, m, d] = f.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

export function hoyISO() {
  return new Date().toISOString().slice(0, 10);
}

/** Estado mostrado: una publicación disponible con fecha "hasta" pasada figura como Vencida. */
export function estadoEfectivo(estado: Estado, fechaHasta: string | null): { valor: string; etiqueta: string } {
  if (estado === "disponible" && fechaHasta && fechaHasta < hoyISO()) return { valor: "vencido", etiqueta: "Vencido" };
  return { valor: estado, etiqueta: ESTADOS.find((e) => e.valor === estado)?.etiqueta ?? estado };
}

export function valorAtributo(v: unknown, tipo: string, unidad: string | null) {
  if (v === null || v === undefined || v === "") return null;
  if (tipo === "booleano") return v ? "Sí" : "No";
  if (tipo === "fecha") return formatoFecha(String(v));
  if (tipo === "numero") return `${new Intl.NumberFormat("es-AR").format(Number(v))}${unidad ? " " + unidad : ""}`;
  return String(v);
}

export function errorAmigable(msg: string | undefined) {
  if (!msg) return "Ocurrió un error inesperado. Probá de nuevo.";
  if (msg.includes("row-level security") || msg.includes("permission denied")) return "No tenés permiso para realizar esta acción.";
  if (msg.includes("duplicate key")) return "Ese valor ya existe.";
  if (msg.includes("violates check constraint")) return "Algún dato no cumple el formato requerido.";
  return msg;
}
