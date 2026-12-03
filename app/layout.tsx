import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { getConfig, siteUrl } from "@/lib/config";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CookieBanner from "@/components/CookieBanner";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getConfig();
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: c.titulo, template: `%s · ${c.titulo}` },
    description: c.descripcion,
    openGraph: { type: "website", siteName: c.titulo, title: c.titulo, description: c.descripcion, locale: "es_AR" },
    twitter: { card: "summary_large_image", title: c.titulo, description: c.descripcion },
    alternates: { canonical: "/" },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const config = await getConfig();
  return (
    <html lang="es" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 btn">
          Saltar al contenido
        </a>
        <Header config={config} />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <Footer config={config} />
        <CookieBanner gaId={config.ga_id} />
      </body>
    </html>
  );
}
