import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import type { SiteConfig } from "@/lib/types";
import BotonCookies from "./BotonCookies";
import Marca from "./Marca";

export default function Footer({ config }: { config: SiteConfig }) {
  return (
    <footer className="mt-20 bg-ink text-ink-fg">
      <div className="container-page py-12">
        <div role="note" className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-sm leading-6">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden />
          <p>
            <strong className="font-semibold">Aviso:</strong> {config.titular} no se responsabiliza por ninguna transacción, acuerdo, pago,
            entrega ni prestación entre las partes. El sitio solo publica los anuncios que cargan los usuarios; cada usuario es
            responsable de verificar la información y de las operaciones que realice.
          </p>
        </div>
        <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-3">
            <Marca className="h-9 w-9" invertida />
            <div>
              <p className="font-semibold">{config.titulo}</p>
              <p className="text-sm text-ink-fg/60">© {new Date().getFullYear()} {config.titular} · {config.pais}</p>
            </div>
          </div>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-fg/70">
            <Link href="/privacidad" className="hover:text-ink-fg">Privacidad</Link>
            <Link href="/terminos" className="hover:text-ink-fg">Términos y condiciones</Link>
            <Link href="/ayuda" className="hover:text-ink-fg">Ayuda</Link>
            <BotonCookies />
          </nav>
        </div>
      </div>
    </footer>
  );
}
