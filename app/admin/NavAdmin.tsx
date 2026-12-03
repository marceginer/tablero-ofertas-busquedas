"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", l: "Resumen" },
  { href: "/admin/rubros", l: "Rubros" },
  { href: "/admin/atributos", l: "Atributos" },
  { href: "/admin/usuarios", l: "Usuarios" },
  { href: "/admin/denuncias", l: "Denuncias" },
  { href: "/admin/configuracion", l: "Configuración" },
];

export default function NavAdmin() {
  const path = usePathname();
  return (
    <nav aria-label="Administración" className="flex gap-1 overflow-x-auto lg:flex-col">
      <p className="eyebrow mb-2 hidden lg:block">Administración</p>
      {items.map((i) => {
        const activo = i.href === "/admin" ? path === "/admin" : path.startsWith(i.href);
        return (
          <Link key={i.href} href={i.href} aria-current={activo ? "page" : undefined}
            className="tab shrink-0 lg:justify-start">{i.l}</Link>
        );
      })}
    </nav>
  );
}
