"use client";
import Script from "next/script";
import Link from "next/link";
import { useEffect, useState } from "react";

const CLAVE = "consentimiento-cookies";
type Consent = "aceptadas" | "rechazadas" | null;

function leer(): Consent {
  try {
    return (localStorage.getItem(CLAVE) as Consent) ?? null;
  } catch {
    return null;
  }
}

export default function CookieBanner({ gaId }: { gaId: string | null }) {
  const [consent, setConsent] = useState<Consent | "cargando">("cargando");

  useEffect(() => {
    setConsent(leer());
    const abrir = () => setConsent(null);
    window.addEventListener("abrir-cookies", abrir);
    return () => window.removeEventListener("abrir-cookies", abrir);
  }, []);

  const guardar = (v: Exclude<Consent, null>) => {
    try {
      localStorage.setItem(CLAVE, v);
    } catch {}
    setConsent(v);
    if (v === "rechazadas") {
      document.cookie.split(";").forEach((c) => {
        const n = c.split("=")[0].trim();
        if (n.startsWith("_ga")) document.cookie = `${n}=; Max-Age=0; path=/; domain=.${location.hostname}`;
      });
    }
  };

  return (
    <>
      {consent === "aceptadas" && gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {consent === null && (
        <div role="dialog" aria-live="polite" aria-label="Consentimiento de cookies"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg p-4 shadow-[0_-4px_16px_rgba(0,0,0,.06)]">
          <div className="container-page flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted">
              Usamos cookies necesarias para iniciar sesión y, si lo aceptás, cookies de analítica para medir visitas.{" "}
              <Link href="/privacidad#cookies" className="link">Más información</Link>.
            </p>
            <div className="flex shrink-0 gap-2">
              <button className="btn btn-sm" onClick={() => guardar("rechazadas")}>Solo necesarias</button>
              <button className="btn btn-primary btn-sm" onClick={() => guardar("aceptadas")}>Aceptar todas</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
