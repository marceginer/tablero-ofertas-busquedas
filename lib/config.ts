import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { SiteConfig } from "@/lib/types";

const DEFECTO: SiteConfig = {
  titulo: "Tablero de Ofertas y Búsquedas",
  descripcion: "Conectamos a quienes ofrecen con quienes buscan.",
  titular: "El titular del sitio",
  pais: "Argentina",
  moneda_defecto: "ARS",
  email_contacto: null,
  logo_url: null,
  ga_id: null,
};

export const getConfig = cache(async (): Promise<SiteConfig> => {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("site_config")
      .select("titulo, descripcion, titular, pais, moneda_defecto, email_contacto, logo_url, ga_id")
      .eq("id", 1)
      .single();
    return data ?? DEFECTO;
  } catch {
    return DEFECTO;
  }
});

export const getSesion = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { user: null, perfil: null };
  const { data: perfil } = await supabase
    .from("perfiles")
    .select("id, nombre, nombre_negocio, ciudad, barrio, es_admin")
    .eq("id", data.user.id)
    .single();
  return { user: data.user, perfil };
});

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
