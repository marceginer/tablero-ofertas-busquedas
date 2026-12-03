import { createClient } from "@/lib/supabase/server";
import { getSesion } from "@/lib/config";
import { formatoFecha } from "@/lib/formato";
import BotonAdmin from "./BotonAdmin";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const { user } = await getSesion();
  const sb = await createClient();
  let consulta = sb.from("perfiles")
    .select("id, nombre, nombre_negocio, ciudad, barrio, es_admin, created_at, perfiles_contacto(email, telefono), publicaciones(count)")
    .order("created_at", { ascending: false }).limit(200);
  const filtro = (q ?? "").trim().replace(/[%_,()]/g, "");
  if (filtro) consulta = consulta.or(`nombre.ilike.%${filtro}%,nombre_negocio.ilike.%${filtro}%,ciudad.ilike.%${filtro}%`);
  const { data } = await consulta;
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Usuarios</h1>
      <form className="mt-6 flex gap-2" role="search">
        <label htmlFor="q" className="sr-only">Buscar usuario</label>
        <input id="q" name="q" type="search" defaultValue={q} placeholder="Nombre, negocio o ciudad" className="input max-w-sm" />
        <button className="btn">Buscar</button>
      </form>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line"><tr className="eyebrow">
            <th className="py-2 pr-4 font-normal">Usuario</th><th className="py-2 pr-4 font-normal">Contacto</th>
            <th className="py-2 pr-4 font-normal">Zona</th><th className="py-2 pr-4 font-normal">Pub.</th><th className="py-2 pr-4 font-normal">Alta</th><th className="py-2 font-normal">Rol</th>
          </tr></thead>
          <tbody className="divide-y divide-line">
            {(data ?? []).map((u: any) => {
              const c = Array.isArray(u.perfiles_contacto) ? u.perfiles_contacto[0] : u.perfiles_contacto;
              return (
                <tr key={u.id}>
                  <td className="py-3 pr-4"><p className="font-medium">{u.nombre || "—"}</p><p className="text-xs text-muted">{u.nombre_negocio}</p></td>
                  <td className="py-3 pr-4"><p>{c?.email}</p><p className="font-mono text-xs text-muted">{c?.telefono}</p></td>
                  <td className="py-3 pr-4 text-muted">{[u.barrio, u.ciudad].filter(Boolean).join(", ")}</td>
                  <td className="py-3 pr-4 font-mono tabular-nums">{u.publicaciones?.[0]?.count ?? 0}</td>
                  <td className="py-3 pr-4 font-mono text-xs">{formatoFecha(u.created_at)}</td>
                  <td className="py-3"><BotonAdmin id={u.id} esAdmin={u.es_admin} yo={u.id === user?.id} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
