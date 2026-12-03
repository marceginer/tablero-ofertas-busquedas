import Link from "next/link";
import type { SiteConfig } from "@/lib/types";
import BotonCookies from "./BotonCookies";

export default function Footer({ config }: { config: SiteConfig }) {
  return (
    <footer className="mt-16 border-t border-line bg-subtle">
      <div className="container-page py-8 text-sm">
        <p role="note" className="rounded-md border border-line-strong bg-bg p-4 leading-6">
          <strong>Aviso:</strong> {config.titular} no se responsabiliza por ninguna transacción, acuerdo, pago, entrega
          ni prestación entre las partes. El sitio solo publica los anuncios que cargan los usuarios; cada usuario es
          responsable de verificar la información y de las operaciones que realice.
        </p>
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted">
            © {new Date().getFullYear()} {config.titular} · {config.pais}
          </p>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-4 gap-y-2 text-muted">
            <Link href="/privacidad" className="hover:text-fg">Privacidad</Link>
            <Link href="/terminos" className="hover:text-fg">Términos y condiciones</Link>
            <Link href="/ayuda" className="hover:text-fg">Ayuda</Link>
            <BotonCookies />
          </nav>
        </div>
      </div>
    </footer>
  );
}
