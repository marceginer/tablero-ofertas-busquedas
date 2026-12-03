import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function Page() {
  const sb = await createClient();
  const c = async (t: string, f?: (q: any) => any) => {
    let q = sb.from(t).select("*", { count: "exact", head: true });
    if (f) q = f(q);
    return (await q).count ?? 0;
  };
  const [usuarios, pubs, activas, denuncias, rubros] = await Promise.all([
    c("perfiles"), c("publicaciones"), c("publicaciones", (q) => q.eq("estado", "disponible").eq("oculta", false)),
    c("denuncias", (q) => q.eq("resuelta", false)), c("rubros", (q) => q.eq("activo", true)),
  ]);
  const tarjetas = [
    { l: "Usuarios", v: usuarios, h: "/admin/usuarios" },
    { l: "Publicaciones", v: pubs, h: "/" },
    { l: "Disponibles", v: activas, h: "/" },
    { l: "Denuncias pendientes", v: denuncias, h: "/admin/denuncias" },
    { l: "Rubros activos", v: rubros, h: "/admin/rubros" },
  ];
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Resumen</h1>
      <dl className="mt-8 grid border-l border-t border-line sm:grid-cols-2 xl:grid-cols-3">
        {tarjetas.map((t) => (
          <Link key={t.l} href={t.h} className="border-b border-r border-line p-5 hover:bg-subtle">
            <dt className="eyebrow">{t.l}</dt>
            <dd className={`mt-2 font-mono text-3xl font-semibold tabular-nums ${t.l.startsWith("Denuncias") && t.v > 0 ? "text-danger" : ""}`}>{t.v}</dd>
          </Link>
        ))}
      </dl>
    </div>
  );
}
