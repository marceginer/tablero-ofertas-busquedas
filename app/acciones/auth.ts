"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { validarPassword } from "@/lib/password";
import { siteUrl } from "@/lib/config";

export type Estado = { error?: string; ok?: string; campos?: Record<string, string> } | undefined;

const destinoSeguro = (n: unknown) => (typeof n === "string" && n.startsWith("/") && !n.startsWith("//") ? n : "/");

const registroSchema = z.object({
  email: z.string().trim().toLowerCase().email("Ingresá un email válido.").max(254),
  password: z.string(),
  confirmar: z.string(),
  nombre: z.string().trim().min(2, "Ingresá tu nombre.").max(80),
  nombre_negocio: z.string().trim().max(120).optional(),
  telefono: z.string().trim().regex(/^[+\d][\d\s()-]{6,24}$/, "Ingresá un teléfono válido (solo números, espacios, +, - o paréntesis)."),
  ciudad: z.string().trim().min(2, "Ingresá tu ciudad.").max(80),
  barrio: z.string().trim().min(2, "Ingresá tu barrio.").max(80),
  acepto: z.literal("on", { message: "Tenés que aceptar los Términos y la Política de Privacidad." }),
});

export async function registrar(_: Estado, fd: FormData): Promise<Estado> {
  const campos = Object.fromEntries(
    ["email", "nombre", "nombre_negocio", "telefono", "ciudad", "barrio"].map((k) => [k, String(fd.get(k) ?? "")]),
  );
  if (fd.get("sitio")) return { ok: "Revisá tu email para confirmar la cuenta." }; // honeypot antispam
  const p = registroSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message, campos };
  const d = p.data;
  if (d.password !== d.confirmar) return { error: "Las contraseñas no coinciden.", campos };
  const errPw = await validarPassword(d.password, d.email);
  if (errPw) return { error: errPw, campos };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: d.email,
    password: d.password,
    options: {
      emailRedirectTo: `${siteUrl()}/auth/callback?next=/perfil`,
      data: { nombre: d.nombre, nombre_negocio: d.nombre_negocio ?? "", telefono: d.telefono, ciudad: d.ciudad, barrio: d.barrio },
    },
  });
  if (error) {
    if (error.message.toLowerCase().includes("already")) return { error: "Ese email ya está registrado.", campos };
    return { error: "No pudimos crear la cuenta: " + error.message, campos };
  }
  // Con confirmación por email activa, Supabase devuelve identities vacío si el email ya existe.
  if (data.user && data.user.identities?.length === 0) return { error: "Ese email ya está registrado.", campos };
  if (data.session) redirect("/perfil");
  return { ok: "Cuenta creada. Te enviamos un email para confirmar tu dirección antes de ingresar." };
}

export async function ingresar(_: Estado, fd: FormData): Promise<Estado> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: "Completá email y contraseña.", campos: { email } };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    const msg = error.message.includes("Email not confirmed")
      ? "Tenés que confirmar tu email. Revisá tu bandeja de entrada (y la de spam)."
      : "Email o contraseña incorrectos.";
    return { error: msg, campos: { email } };
  }
  redirect(destinoSeguro(fd.get("next")));
}

export async function salir() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function recuperar(_: Estado, fd: FormData): Promise<Estado> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  if (!z.string().email().safeParse(email).success) return { error: "Ingresá un email válido." };
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${siteUrl()}/auth/callback?next=/nueva-clave` });
  // Mismo mensaje exista o no la cuenta (evita revelar emails registrados).
  return { ok: "Si el email está registrado, vas a recibir un enlace para crear una contraseña nueva." };
}

export async function nuevaClave(_: Estado, fd: FormData): Promise<Estado> {
  const password = String(fd.get("password") ?? "");
  if (password !== String(fd.get("confirmar") ?? "")) return { error: "Las contraseñas no coinciden." };
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "La sesión expiró. Pedí un nuevo enlace." };
  const errPw = await validarPassword(password, data.user.email);
  if (errPw) return { error: errPw };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "No se pudo actualizar: " + error.message };
  return { ok: "Contraseña actualizada." };
}
