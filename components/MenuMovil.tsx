"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { salir } from "@/app/acciones/auth";

export default function MenuMovil({ enlaces, logueado }: { enlaces: { href: string; label: string }[]; logueado: boolean }) {
  const [abierto, setAbierto] = useState(false);
  const path = usePathname();
  useEffect(() => setAbierto(false), [path]);
  return (
    <>
      <button
        className="btn btn-sm"
        aria-expanded={abierto}
        aria-controls="menu-movil"
        onClick={() => setAbierto((v) => !v)}
      >
        {abierto ? "Cerrar" : "Menú"}
      </button>
      {abierto && (
        <nav id="menu-movil" aria-label="Menú móvil" className="absolute inset-x-0 top-16 border-b border-line bg-bg p-4 shadow-sm">
          <ul className="flex flex-col">
            {enlaces.map((e) => (
              <li key={e.href}>
                <Link href={e.href} className="block rounded-md px-3 py-3 text-base hover:bg-subtle">{e.label}</Link>
              </li>
            ))}
            <li>
              {logueado ? (
                <form action={salir}>
                  <button className="w-full rounded-md px-3 py-3 text-left text-base hover:bg-subtle">Salir</button>
                </form>
              ) : (
                <Link href="/ingresar" className="block rounded-md px-3 py-3 text-base hover:bg-subtle">Ingresar</Link>
              )}
            </li>
          </ul>
        </nav>
      )}
    </>
  );
}
