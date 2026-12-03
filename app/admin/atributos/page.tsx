import { createClient } from "@/lib/supabase/server";
import { FormNuevoAtributo, FilaAtributo } from "./Formularios";

export default async function Page() {
  const sb = await createClient();
  const { data } = await sb.from("atributos").select("id, codigo, etiqueta, tipo, opciones, unidad, ayuda, rubro_atributos(count)").order("etiqueta");
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Atributos</h1>
      <p className="mt-2 text-sm text-muted">Catálogo de campos disponibles. Después se activan por rubro como obligatorios u opcionales.</p>
      <div className="card mt-6 p-5"><FormNuevoAtributo /></div>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {(data ?? []).map((a: any) => <FilaAtributo key={a.id} a={a} usos={a.rubro_atributos?.[0]?.count ?? 0} />)}
      </ul>
    </div>
  );
}
