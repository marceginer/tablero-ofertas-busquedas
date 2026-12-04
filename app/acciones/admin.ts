"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { errorAmigable } from "@/lib/formato";

export type R = { error?: string; ok?: string } | undefined;

async function admin() {
  const supabase = await createClient();
  const { data } = await supabase.rpc("is_admin");
  if (!data) throw new Error("Solo administradores.");
  return supabase;
}

const rubroS = z.object({
  nombre: z.string().trim().min(2, "Nombre muy corto.").max(60),
  descripcion: z.string().trim().max(300).default(""),
  orden: z.coerce.number().int().min(0).max(9999).default(0),
  icono: z.string().regex(/^[a-z_]{2,30}$/).default("paquete"),
  color: z.enum(["verde", "azul", "violeta", "naranja", "rosa", "ambar", "cian", "rojo", "lima", "gris"]).default("gris"),
});

export async function crearRubro(_: R, fd: FormData): Promise<R> {
  const p = rubroS.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const sb = await admin();
  const { error } = await sb.from("rubros").insert({ ...p.data, descripcion: p.data.descripcion || null });
  if (error) return { error: errorAmigable(error.message) };
  revalidatePath("/admin/rubros");
  revalidatePath("/");
  return { ok: `Rubro «${p.data.nombre}» creado.` };
}

export async function actualizarRubro(id: number, _: R, fd: FormData): Promise<R> {
  const p = rubroS.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const sb = await admin();
  const { error } = await sb.from("rubros")
    .update({ ...p.data, descripcion: p.data.descripcion || null, activo: fd.get("activo") === "on" })
    .eq("id", id);
  if (error) return { error: errorAmigable(error.message) };
  revalidatePath("/admin/rubros");
  revalidatePath("/");
  return { ok: "Rubro guardado." };
}

/** modo: "obligatorio" | "opcional" | "no" (no corresponde) */
export async function configurarAtributo(rubroId: number, atributoId: number, modo: string): Promise<R> {
  const sb = await admin();
  if (modo === "no") {
    const { error } = await sb.from("rubro_atributos").delete().match({ rubro_id: rubroId, atributo_id: atributoId });
    if (error) return { error: errorAmigable(error.message) };
  } else if (modo === "obligatorio" || modo === "opcional") {
    const { error } = await sb.from("rubro_atributos")
      .upsert({ rubro_id: rubroId, atributo_id: atributoId, modo }, { onConflict: "rubro_id,atributo_id" });
    if (error) return { error: errorAmigable(error.message) };
  } else return { error: "Modo inválido." };
  revalidatePath(`/admin/rubros/${rubroId}`);
  return { ok: "Guardado." };
}

const atributoS = z.object({
  etiqueta: z.string().trim().min(2, "Etiqueta muy corta.").max(60),
  codigo: z.string().trim().toLowerCase().regex(/^[a-z][a-z0-9_]{1,39}$/, "Código: minúsculas, números y _ (ej.: tipo_cocina)."),
  tipo: z.enum(["texto", "numero", "booleano", "lista", "fecha", "hora"]),
  opciones: z.string().default(""),
  unidad: z.string().trim().max(15).default(""),
  ayuda: z.string().trim().max(200).default(""),
});

function opcionesDe(tipo: string, raw: string) {
  if (tipo !== "lista") return { opciones: null };
  const ops = [...new Set(raw.split(/[\n,]/).map((s) => s.trim()).filter(Boolean))];
  if (ops.length < 2) return { error: "Una lista necesita al menos 2 opciones separadas por coma." };
  return { opciones: ops.slice(0, 50) };
}

export async function crearAtributo(_: R, fd: FormData): Promise<R> {
  const p = atributoS.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const o = opcionesDe(p.data.tipo, p.data.opciones);
  if ("error" in o) return { error: o.error };
  const sb = await admin();
  const { error } = await sb.from("atributos").insert({
    codigo: p.data.codigo, etiqueta: p.data.etiqueta, tipo: p.data.tipo, opciones: o.opciones,
    unidad: p.data.unidad || null, ayuda: p.data.ayuda || null,
  });
  if (error) return { error: errorAmigable(error.message) };
  revalidatePath("/admin/atributos");
  return { ok: `Atributo «${p.data.etiqueta}» creado. Activalo en los rubros que corresponda.` };
}

export async function actualizarAtributo(id: number, _: R, fd: FormData): Promise<R> {
  const p = atributoS.omit({ codigo: true, tipo: true }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const tipo = String(fd.get("tipo_actual"));
  const o = opcionesDe(tipo, p.data.opciones);
  if ("error" in o) return { error: o.error };
  const sb = await admin();
  const { error } = await sb.from("atributos")
    .update({ etiqueta: p.data.etiqueta, opciones: o.opciones, unidad: p.data.unidad || null, ayuda: p.data.ayuda || null })
    .eq("id", id);
  if (error) return { error: errorAmigable(error.message) };
  revalidatePath("/admin/atributos");
  return { ok: "Atributo guardado." };
}

export async function setAdmin(userId: string, valor: boolean): Promise<R> {
  const sb = await admin();
  const { error } = await sb.rpc("set_admin", { p_user: userId, p_valor: valor });
  if (error) return { error: errorAmigable(error.message) };
  revalidatePath("/admin/usuarios");
  return { ok: valor ? "Ahora es administrador." : "Se quitó el permiso de administrador." };
}

export async function resolverDenuncia(id: number): Promise<R> {
  const sb = await admin();
  const { error } = await sb.from("denuncias").update({ resuelta: true }).eq("id", id);
  if (error) return { error: errorAmigable(error.message) };
  revalidatePath("/admin/denuncias");
  return { ok: "Marcada como resuelta." };
}

const configS = z.object({
  titulo: z.string().trim().min(2, "Ingresá el título del sitio.").max(80),
  descripcion: z.string().trim().min(10, "La descripción debe tener al menos 10 caracteres.").max(200),
  titular: z.string().trim().min(2, "Ingresá el nombre del titular.").max(120),
  pais: z.string().trim().min(2).max(60),
  moneda_defecto: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Moneda: código de 3 letras (ARS, USD…)."),
  email_contacto: z.union([z.literal(""), z.string().trim().email("Email de contacto inválido.")]),
  ga_id: z.union([z.literal(""), z.string().trim().toUpperCase().regex(/^G-[A-Z0-9]{4,20}$/, "ID de Google Analytics: formato G-XXXXXXX.")]),
});

export async function guardarConfig(_: R, fd: FormData): Promise<R> {
  const p = configS.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const sb = await admin();
  const cambios: Record<string, unknown> = {
    ...p.data, email_contacto: p.data.email_contacto || null, ga_id: p.data.ga_id || null, updated_at: new Date().toISOString(),
  };
  const logo = fd.get("logo");
  if (fd.get("quitar_logo") === "on") cambios.logo_url = null;
  else if (logo instanceof File && logo.size > 0) {
    if (logo.size > 1_000_000) return { error: "El logo debe pesar menos de 1 MB." };
    if (!["image/png", "image/jpeg", "image/webp", "image/svg+xml"].includes(logo.type)) return { error: "Formato de logo no permitido." };
    const ext = logo.type === "image/svg+xml" ? "svg" : logo.type.split("/")[1];
    const path = `logo-${Date.now()}.${ext}`;
    const up = await sb.storage.from("sitio").upload(path, logo, { contentType: logo.type, upsert: true });
    if (up.error) return { error: "No se pudo subir el logo: " + up.error.message };
    cambios.logo_url = sb.storage.from("sitio").getPublicUrl(path).data.publicUrl;
  }
  const { error } = await sb.from("site_config").update(cambios).eq("id", 1);
  if (error) return { error: errorAmigable(error.message) };
  revalidatePath("/", "layout");
  return { ok: "Configuración guardada." };
}

export async function configurarCampo(rubroId: number, campo: string, modo: string): Promise<R> {
  if (!["precio", "fecha_desde", "fecha_hasta", "ciudad", "barrio", "fotos"].includes(campo)) return { error: "Campo inválido." };
  if (!["obligatorio", "opcional", "no"].includes(modo)) return { error: "Modo inválido." };
  const sb = await admin();
  const { data, error: e1 } = await sb.from("rubros").select("campos").eq("id", rubroId).single();
  if (e1 || !data) return { error: errorAmigable(e1?.message) };
  const { error } = await sb.from("rubros").update({ campos: { ...(data.campos ?? {}), [campo]: modo } }).eq("id", rubroId);
  if (error) return { error: errorAmigable(error.message) };
  revalidatePath(`/admin/rubros/${rubroId}`);
  revalidatePath("/publicar");
  return { ok: "Guardado." };
}
