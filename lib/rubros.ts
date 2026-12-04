import { createClient } from "@/lib/supabase/server";
import type { RubroConAtributos } from "@/lib/types";

export async function getRubrosConAtributos(soloActivos = true): Promise<RubroConAtributos[]> {
  const supabase = await createClient();
  let q = supabase
    .from("rubros")
    .select("id, nombre, icono, color, campos, activo, rubro_atributos(modo, orden, atributos(id, codigo, etiqueta, tipo, opciones, unidad, ayuda))")
    .order("orden")
    .order("nombre");
  if (soloActivos) q = q.eq("activo", true);
  const { data } = await q;
  return (data ?? []).map((r: any) => ({
    id: r.id,
    nombre: r.nombre,
    icono: r.icono,
    campos: r.campos ?? {},
    color: r.color,
    activo: r.activo,
    atributos: (r.rubro_atributos ?? [])
      .map((ra: any) => ({ ...ra.atributos, modo: ra.modo, orden: ra.orden }))
      .sort((a: any, b: any) => a.orden - b.orden),
  }));
}
