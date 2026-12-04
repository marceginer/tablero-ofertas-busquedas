import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import FormRubro from "./FormRubro";
import MatrizAtributos from "./MatrizAtributos";
import MatrizCampos from "./MatrizCampos";
import { InsigniaRubro } from "@/lib/rubro-visual";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const sb = await createClient();
  const [{ data: r }, { data: atributos }, { data: config }] = await Promise.all([
    sb.from("rubros").select("id, nombre, descripcion, activo, orden, icono, color, campos").eq("id", Number(id)).single(),
    sb.from("atributos").select("id, codigo, etiqueta, tipo, unidad").order("etiqueta"),
    sb.from("rubro_atributos").select("atributo_id, modo").eq("rubro_id", Number(id)),
  ]);
  if (!r) notFound();
  const modos = Object.fromEntries((config ?? []).map((c) => [c.atributo_id, c.modo]));
  return (
    <div>
      <Link href="/admin/rubros" className="text-sm text-muted hover:text-fg">← Rubros</Link>
      <h1 className="mt-2 flex items-center gap-3 text-4xl sm:text-5xl"><InsigniaRubro icono={r.icono} color={r.color} />{r.nombre}</h1>
      <div className="card mt-6 p-5"><FormRubro r={r} /></div>
      <h2 className="titulo mt-10 text-3xl">Campos generales</h2>
      <p className="mt-1 text-sm text-muted">Se aplican a todas las publicaciones de este rubro. Los cambios se guardan al instante.</p>
      <MatrizCampos rubroId={r.id} campos={(r as any).campos ?? {}} />
      <h2 className="titulo mt-10 text-3xl">Atributos del rubro</h2>
      <p className="mt-1 text-sm text-muted">Los cambios se guardan al instante. «No mostrar» oculta el campo en el formulario de publicación.</p>
      <MatrizAtributos rubroId={r.id} atributos={atributos ?? []} modos={modos} />
      <p className="mt-4 text-sm text-muted">¿Falta un atributo? <Link href="/admin/atributos" className="link">Crealo en el catálogo</Link>.</p>
    </div>
  );
}
