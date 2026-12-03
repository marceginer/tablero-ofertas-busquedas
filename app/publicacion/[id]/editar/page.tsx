import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getConfig, getSesion } from "@/lib/config";
import { getRubrosConAtributos } from "@/lib/rubros";
import FormPublicacion from "@/components/FormPublicacion";

export const metadata: Metadata = { title: "Editar publicación", robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const { user, perfil } = await getSesion();
  if (!user) redirect(`/ingresar?next=/publicacion/${id}/editar`);
  const supabase = await createClient();
  const { data: p } = await supabase
    .from("publicaciones")
    .select("id, user_id, rubro_id, tipo, titulo, descripcion, precio, moneda, a_convenir, estado, fecha_desde, fecha_hasta, ciudad, barrio, atributos, publicacion_fotos(id, path, orden)")
    .eq("id", Number(id))
    .single();
  if (!p) notFound();
  if (p.user_id !== user.id) redirect(`/publicacion/${id}`);
  const [rubros, config] = await Promise.all([getRubrosConAtributos(false), getConfig()]);
  const visibles = rubros.filter((r) => r.activo || r.id === p.rubro_id);
  const fotos = [...(p.publicacion_fotos ?? [])].sort((a, b) => a.orden - b.orden).map(({ id, path }) => ({ id, path }));
  return (
    <div className="container-page max-w-3xl py-10">
      <p className="eyebrow">Editar publicación #{p.id}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance">{p.titulo}</h1>
      <div className="mt-8">
        <FormPublicacion rubros={visibles} userId={user.id}
          inicial={{ ...p, precio: p.precio === null ? null : Number(p.precio), fotos } as any}
          defectos={{ ciudad: perfil?.ciudad ?? "", barrio: perfil?.barrio ?? "", moneda: config.moneda_defecto }} />
      </div>
    </div>
  );
}
