import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { siteUrl } from "@/lib/config";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const fijas: MetadataRoute.Sitemap = ["", "/registro", "/ayuda", "/privacidad", "/terminos"].map((p) => ({
    url: `${base}${p}`, changeFrequency: p ? "monthly" : "hourly", priority: p ? 0.3 : 1,
  }));
  try {
    const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
    const [{ data: pubs }, { data: rubros }] = await Promise.all([
      sb.from("publicaciones").select("id, updated_at").eq("oculta", false).order("updated_at", { ascending: false }).limit(5000),
      sb.from("rubros").select("id").eq("activo", true),
    ]);
    return [
      ...fijas,
      ...(rubros ?? []).map((r) => ({ url: `${base}/?rubro=${r.id}`, changeFrequency: "daily" as const, priority: 0.6 })),
      ...(pubs ?? []).map((p) => ({ url: `${base}/publicacion/${p.id}`, lastModified: p.updated_at, changeFrequency: "weekly" as const, priority: 0.7 })),
    ];
  } catch {
    return fijas;
  }
}
