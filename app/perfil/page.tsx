import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSesion } from "@/lib/config";
import FormPerfil from "@/components/FormPerfil";

export const metadata: Metadata = { title: "Mi perfil", robots: { index: false } };

export default async function Page() {
  const { user, perfil } = await getSesion();
  if (!user || !perfil) redirect("/ingresar?next=/perfil");
  const supabase = await createClient();
  const { data: c } = await supabase.from("perfiles_contacto").select("email, telefono, whatsapp, sitio_web").eq("id", user.id).single();
  return (
    <div className="container-page max-w-2xl py-10">
      <p className="eyebrow">Tu cuenta{perfil.es_admin ? " · Administrador" : ""}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Mi perfil</h1>
      <p className="mt-2 text-sm text-muted">Nombre, negocio, ciudad y barrio son públicos. Email, teléfono y WhatsApp solo los ven usuarios registrados. No guardamos tu dirección exacta.</p>
      <div className="card mt-8 p-6">
        <FormPerfil d={{ ...perfil, email: c?.email ?? user.email ?? "", telefono: c?.telefono ?? "", whatsapp: c?.whatsapp ?? null, sitio_web: c?.sitio_web ?? null }} />
      </div>
      <div className="mt-6 flex flex-wrap gap-4 text-sm">
        <Link href="/nueva-clave" className="link">Cambiar contraseña</Link>
        <Link href="/privacidad#derechos" className="link text-muted">Eliminar mi cuenta</Link>
      </div>
    </div>
  );
}
