"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { errorAmigable } from "@/lib/formato";
import { ESTADOS, MONEDAS } from "@/lib/types";
import { modoCampo, type CampoGeneral } from "@/lib/campos";

export type Resultado = { error?: string; ok?: string; id?: number };

const fecha = z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida")]).optional();

const schema = z.object({
  rubro_id: z.coerce.number().int().positive("Elegí un rubro."),
  tipo: z.enum(["ofrezco", "busco"], { message: "Indicá si ofrecés o buscás." }),
  titulo: z.string().trim().min(5, "El título debe tener al menos 5 caracteres.").max(120),
  descripcion: z.string().trim().min(10, "La descripción debe tener al menos 10 caracteres.").max(5000),
  precio: z.string().trim().optional(),
  moneda: z.enum(MONEDAS as [string, ...string[]]),
  a_convenir: z.string().optional(),
  estado: z.enum(ESTADOS.map((e) => e.valor) as [string, ...string[]]).default("disponible"),
  fecha_desde: fecha,
  fecha_hasta: fecha,
  ciudad: z.string().trim().max(80).default(""),
  barrio: z.string().trim().max(80).default(""),
});

async function leer(fd: FormData) {
  if (fd.get("web")) return { error: "Solicitud rechazada." } as const; // honeypot
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message } as const;
  const d = p.data;
  const aConvenir = d.a_convenir === "on";
  let precio: number | null = null;
  // Campos generales según la configuración del rubro (la base vuelve a validarlo).
  const supabase = await createClient();
  const { data: rub } = await supabase.from("rubros").select("campos").eq("id", d.rubro_id).single();
  const modo = (c: CampoGeneral) => modoCampo(rub?.campos, c, d.tipo);
  if (modo("precio") !== "no" && !aConvenir && d.precio) {
    const n = Number(d.precio.replace(/\./g, "").replace(",", "."));
    if (!Number.isFinite(n) || n < 0) return { error: "El precio debe ser un número válido." } as const;
    precio = n;
  } else if (modo("precio") === "obligatorio" && !aConvenir) {
    return { error: "Ingresá un precio o marcá «A convenir»." } as const;
  }
  if (modo("fecha_desde") === "obligatorio" && !d.fecha_desde) return { error: "La fecha «Desde» es obligatoria para este rubro." } as const;
  if (modo("fecha_hasta") === "obligatorio" && !d.fecha_hasta) return { error: "La fecha «Hasta» es obligatoria para este rubro." } as const;
  if (modo("ciudad") === "obligatorio" && d.ciudad.length < 2) return { error: "Ingresá la ciudad." } as const;
  if (modo("barrio") === "obligatorio" && d.barrio.length < 2) return { error: "Ingresá el barrio." } as const;
  if (d.fecha_desde && d.fecha_hasta && d.fecha_hasta < d.fecha_desde)
    return { error: "La fecha «hasta» no puede ser anterior a «desde»." } as const;

  // Atributos dinámicos: se convierten según su tipo; la base valida obligatorios y valores.
  const { data: defs } = await supabase
    .from("rubro_atributos")
    .select("atributos(codigo, tipo)")
    .eq("rubro_id", d.rubro_id);
  const atributos: Record<string, unknown> = {};
  for (const r of (defs ?? []) as any[]) {
    const { codigo, tipo } = r.atributos;
    const raw = String(fd.get(`attr_${codigo}`) ?? "").trim();
    if (!raw) continue;
    if (tipo === "numero") {
      const n = Number(raw.replace(",", "."));
      if (!Number.isFinite(n)) return { error: `Valor numérico inválido en «${codigo}».` } as const;
      atributos[codigo] = n;
    } else if (tipo === "booleano") atributos[codigo] = raw === "si";
    else atributos[codigo] = raw.slice(0, 500);
  }
  return {
    supabase,
    fila: {
      rubro_id: d.rubro_id, tipo: d.tipo, titulo: d.titulo, descripcion: d.descripcion,
      precio, moneda: d.moneda, a_convenir: aConvenir, estado: d.estado,
      fecha_desde: d.fecha_desde || null, fecha_hasta: d.fecha_hasta || null,
      ciudad: d.ciudad, barrio: d.barrio, atributos,
    },
  } as const;
}

export async function guardarPublicacion(id: number | null, fd: FormData): Promise<Resultado> {
  const r = await leer(fd);
  if ("error" in r) return { error: r.error };
  const { supabase, fila } = r;
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return { error: "Tu sesión expiró. Volvé a ingresar." };

  if (id) {
    const { data, error } = await supabase.from("publicaciones").update(fila).eq("id", id).eq("user_id", u.user.id).select("id").single();
    if (error || !data) return { error: errorAmigable(error?.message ?? "No podés editar esta publicación.") };
    revalidatePath(`/publicacion/${id}`);
    return { id };
  }
  const { data, error } = await supabase.from("publicaciones").insert(fila).select("id").single();
  if (error) return { error: errorAmigable(error.message) };
  revalidatePath("/");
  return { id: data.id };
}

export async function cambiarEstado(id: number, estado: string): Promise<Resultado> {
  if (!ESTADOS.some((e) => e.valor === estado)) return { error: "Estado inválido." };
  const supabase = await createClient();
  const { data, error } = await supabase.from("publicaciones").update({ estado }).eq("id", id).select("id");
  if (error || !data?.length) return { error: errorAmigable(error?.message ?? "Solo quien publicó puede cambiar el estado.") };
  revalidatePath(`/publicacion/${id}`);
  revalidatePath("/mis-publicaciones");
  revalidatePath("/");
  return { ok: "Estado actualizado." };
}

export async function eliminarPublicacion(id: number, volverA = "/mis-publicaciones"): Promise<Resultado> {
  const supabase = await createClient();
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return { error: "Tu sesión expiró." };
  const { data: fotos } = await supabase.from("publicacion_fotos").select("path").eq("publicacion_id", id);
  const { data, error } = await supabase.from("publicaciones").delete().eq("id", id).eq("user_id", u.user.id).select("id");
  if (error || !data?.length) return { error: errorAmigable(error?.message ?? "Solo quien publicó puede eliminarla.") };
  if (fotos?.length) await supabase.storage.from("fotos").remove(fotos.map((f) => f.path));
  revalidatePath("/");
  revalidatePath("/mis-publicaciones");
  redirect(volverA);
}

export async function denunciar(id: number, motivo: string): Promise<Resultado> {
  const m = motivo.trim();
  if (m.length < 5) return { error: "Contanos brevemente el motivo (mínimo 5 caracteres)." };
  const supabase = await createClient();
  const { error } = await supabase.from("denuncias").insert({ publicacion_id: id, motivo: m.slice(0, 1000) });
  if (error?.message.includes("duplicate")) return { ok: "Ya habías denunciado esta publicación. La estamos revisando." };
  if (error) return { error: errorAmigable(error.message) };
  return { ok: "Gracias. Un administrador va a revisar la publicación." };
}

export async function moderar(id: number, ocultar: boolean, motivo?: string): Promise<Resultado> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("moderar_publicacion", { p_id: id, p_ocultar: ocultar, p_motivo: motivo ?? null });
  if (error) return { error: errorAmigable(error.message) };
  revalidatePath(`/publicacion/${id}`);
  revalidatePath("/admin/denuncias");
  revalidatePath("/");
  return { ok: ocultar ? "Publicación ocultada." : "Publicación visible nuevamente." };
}
