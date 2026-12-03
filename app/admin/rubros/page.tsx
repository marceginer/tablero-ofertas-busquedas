import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import FormNuevoRubro from "./FormNuevoRubro";
import { InsigniaRubro } from "@/lib/rubro-visual";

export default async function Page() {
  const sb = await createClient();
  const { data } = await sb.from("rubros").select("id, nombre, descripcion, activo, orden, icono, color, rubro_atributos(count), publicaciones(count)").order("orden").order("nombre");
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Rubros</h1>
      <p className="mt-2 text-sm text-muted">Entrá a un rubro para definir qué atributos son obligatorios, opcionales o no corresponden.</p>
      <div className="card mt-6 p-5"><FormNuevoRubro /></div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line">
            <tr className="eyebrow"><th className="py-2 pr-4 font-normal">Rubro</th><th className="py-2 pr-4 font-normal">Atributos</th><th className="py-2 pr-4 font-normal">Publicaciones</th><th className="py-2 pr-4 font-normal">Estado</th><th /></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {(data ?? []).map((r: any) => (
              <tr key={r.id}>
                <td className="py-3 pr-4"><div className="flex items-center gap-3"><InsigniaRubro icono={r.icono} color={r.color} size="sm" /><div><p className="font-medium">{r.nombre}</p><p className="text-xs text-muted">{r.descripcion}</p></div></div></td>
                <td className="py-3 pr-4 font-mono tabular-nums">{r.rubro_atributos?.[0]?.count ?? 0}</td>
                <td className="py-3 pr-4 font-mono tabular-nums">{r.publicaciones?.[0]?.count ?? 0}</td>
                <td className="py-3 pr-4">{r.activo ? <span className="badge text-success">Activo</span> : <span className="badge text-muted">Inactivo</span>}</td>
                <td className="py-3 text-right"><Link href={`/admin/rubros/${r.id}`} className="btn btn-sm">Configurar</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
