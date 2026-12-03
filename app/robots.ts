import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/perfil", "/mis-publicaciones", "/publicar", "/auth/", "/nueva-clave", "/*/editar"] }],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
