import type { Metadata, Viewport } from "next";
import { Instrument_Serif, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif-base", display: "swap" });
const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-sans-base", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono-base", display: "swap" });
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
    { media: "(prefers-color-scheme: light)", color: "#f2efe6" },
    { media: "(prefers-color-scheme: dark)", color: "#121211" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const config = await getConfig();
  return (
    <html lang="es" className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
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
