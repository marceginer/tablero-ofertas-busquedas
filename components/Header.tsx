import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import { getSesion } from "@/lib/config";
import type { SiteConfig } from "@/lib/types";
import { salir } from "@/app/acciones/auth";
import MenuMovil from "./MenuMovil";
import Marca from "./Marca";
import Avatar from "./Avatar";

export default async function Header({ config }: { config: SiteConfig }) {
  const { user, perfil } = await getSesion();
  const enlaces = [
    { href: "/", label: "Tablero" },
    ...(user ? [{ href: "/mis-publicaciones", label: "Mis publicaciones" }, { href: "/perfil", label: "Mi perfil" }] : []),
    ...(perfil?.es_admin ? [{ href: "/admin", label: "Administración" }] : []),
    { href: "/ayuda", label: "Ayuda" },
  ];
  const nombre = perfil?.nombre || user?.email || "";
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/80 backdrop-blur-md backdrop-saturate-150">
      <div className="container-page flex h-16 items-center gap-4">
        <Link href="/" className="flex min-w-0 items-center gap-2.5 font-semibold tracking-tight">
          {config.logo_url ? (
            <Image src={config.logo_url} alt={`Logo de ${config.titulo}`} width={32} height={32} className="h-8 w-8 rounded-[3px] object-contain" unoptimized />
          ) : (
            <Marca />
          )}
          <span className="truncate text-[15px]">{config.titulo}</span>
        </Link>
        <nav aria-label="Principal" className="ml-auto hidden items-center gap-0.5 md:flex">
          {enlaces.map((e) => (
            <Link key={e.href} href={e.href} className="rounded-[3px] px-3 py-2 text-sm text-muted transition-colors hover:bg-subtle hover:text-fg">
              {e.label}
            </Link>
          ))}
          {user ? (
            <form action={salir} className="ml-1 flex items-center gap-2 border-l border-line pl-3">
              <Avatar nombre={nombre} />
              <button className="rounded-[3px] px-2 py-2 text-sm text-muted hover:text-fg">Salir</button>
            </form>
          ) : (
            <Link href="/ingresar" className="rounded-[3px] px-3 py-2 text-sm text-muted hover:bg-subtle hover:text-fg">Ingresar</Link>
          )}
          <Link href="/publicar" className="btn btn-accent ml-2"><Plus className="h-4 w-4" strokeWidth={2.4} aria-hidden />Publicar</Link>
        </nav>
        <div className="ml-auto flex items-center gap-2 md:hidden">
          <Link href="/publicar" className="btn btn-accent btn-sm"><Plus className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden />Publicar</Link>
          <MenuMovil enlaces={enlaces} logueado={!!user} />
        </div>
      </div>
    </header>
  );
}
