import Link from "next/link";
import Image from "next/image";
import { getSesion } from "@/lib/config";
import type { SiteConfig } from "@/lib/types";
import { salir } from "@/app/acciones/auth";
import MenuMovil from "./MenuMovil";

export default async function Header({ config }: { config: SiteConfig }) {
  const { user, perfil } = await getSesion();
  const enlaces = [
    { href: "/", label: "Tablero" },
    ...(user ? [{ href: "/mis-publicaciones", label: "Mis publicaciones" }, { href: "/perfil", label: "Mi perfil" }] : []),
    ...(perfil?.es_admin ? [{ href: "/admin", label: "Administración" }] : []),
    { href: "/ayuda", label: "Ayuda" },
  ];
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
      <div className="container-page flex h-16 items-center gap-4">
        <Link href="/" className="flex min-w-0 items-center gap-2 font-semibold tracking-tight">
          {config.logo_url && (
            <Image src={config.logo_url} alt={`Logo de ${config.titulo}`} width={32} height={32} className="h-8 w-8 rounded object-contain" unoptimized />
          )}
          <span className="truncate">{config.titulo}</span>
        </Link>
        <nav aria-label="Principal" className="ml-auto hidden items-center gap-1 md:flex">
          {enlaces.map((e) => (
            <Link key={e.href} href={e.href} className="rounded-md px-3 py-2 text-sm text-muted hover:bg-subtle hover:text-fg">
              {e.label}
            </Link>
          ))}
          {user ? (
            <form action={salir}>
              <button className="rounded-md px-3 py-2 text-sm text-muted hover:bg-subtle hover:text-fg">Salir</button>
            </form>
          ) : (
            <Link href="/ingresar" className="rounded-md px-3 py-2 text-sm text-muted hover:bg-subtle hover:text-fg">
              Ingresar
            </Link>
          )}
          <Link href="/publicar" className="btn btn-primary ml-2">Publicar</Link>
        </nav>
        <div className="ml-auto flex items-center gap-2 md:hidden">
          <Link href="/publicar" className="btn btn-primary btn-sm">Publicar</Link>
          <MenuMovil enlaces={enlaces} logueado={!!user} />
        </div>
      </div>
    </header>
  );
}
