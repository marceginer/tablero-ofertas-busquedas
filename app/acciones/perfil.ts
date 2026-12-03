"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { errorAmigable } from "@/lib/formato";

type R = { error?: string; ok?: string } | undefined;

const s = z.object({
  nombre: z.string().trim().min(2, "Ingresá tu nombre.").max(80),
  nombre_negocio: z.string().trim().max(120),
  ciudad: z.string().trim().min(2, "Ingresá tu ciudad.").max(80),
  barrio: z.string().trim().min(2, "Ingresá tu barrio.").max(80),
  telefono: z.string().trim().regex(/^[+\d][\d\s()-]{6,24}$/, "Teléfono inválido."),
  whatsapp: z.union([z.literal(""), z.string().trim().regex(/^[+\d][\d\s()-]{6,24}$/, "WhatsApp inválido.")]),
  sitio_web: z.union([z.literal(""), z.string().trim().url("La web debe empezar con https://").max(200).refine((u) => /^https?:\/\//.test(u), "La web debe empezar con https://")]),
});

export async function guardarPerfil(_: R, fd: FormData): Promise<R> {
  const p = s.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const d = p.data;
  const supabase = await createClient();
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return { error: "Tu sesión expiró." };
  const a = await supabase.from("perfiles")
    .update({ nombre: d.nombre, nombre_negocio: d.nombre_negocio || null, ciudad: d.ciudad, barrio: d.barrio })
    .eq("id", u.user.id);
  if (a.error) return { error: errorAmigable(a.error.message) };
  const b = await supabase.from("perfiles_contacto")
    .update({ telefono: d.telefono, whatsapp: d.whatsapp || null, sitio_web: d.sitio_web || null })
    .eq("id", u.user.id);
  if (b.error) return { error: errorAmigable(b.error.message) };
  revalidatePath("/", "layout");
  return { ok: "Perfil actualizado." };
}

