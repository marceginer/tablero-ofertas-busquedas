"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { salir } from "@/app/acciones/auth";

export default function MenuMovil({ enlaces, logueado }: { enlaces: { href: string; label: string }[]; logueado: boolean }) {
  const [abierto, setAbierto] = useState(false);
  const path = usePathname();
  useEffect(() => setAbierto(false), [path]);
  return (
    <>
      <button className="btn btn-sm h-9 w-9 px-0" aria-expanded={abierto} aria-controls="menu-movil"
        aria-label={abierto ? "Cerrar menú" : "Abrir menú"} onClick={() => setAbierto((v) => !v)}>
        {abierto ? <X className="h-4 w-4" aria-hidden /> : <Menu className="h-4 w-4" aria-hidden />}
      </button>
      {abierto && (
        <nav id="menu-movil" aria-label="Menú móvil" className="absolute inset-x-0 top-16 border-b border-line bg-surface p-3 shadow-lg">
          <ul className="flex flex-col">
            {enlaces.map((e) => (
              <li key={e.href}>
                <Link href={e.href} aria-current={path === e.href ? "page" : undefined}
                  className="block rounded-[3px] px-3 py-3 text-base hover:bg-subtle aria-[current=page]:font-semibold">{e.label}</Link>
              </li>
            ))}
            <li className="mt-1 border-t border-line pt-1">
              {logueado ? (
                <form action={salir}><button className="w-full rounded-[3px] px-3 py-3 text-left text-base text-muted hover:bg-subtle">Salir</button></form>
              ) : (
                <Link href="/ingresar" className="block rounded-[3px] px-3 py-3 text-base font-medium hover:bg-subtle">Ingresar</Link>
              )}
            </li>
          </ul>
        </nav>
      )}
    </>
  );
}
