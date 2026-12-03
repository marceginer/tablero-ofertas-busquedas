import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getConfig, getSesion } from "@/lib/config";
import { getRubrosConAtributos } from "@/lib/rubros";
import FormPublicacion from "@/components/FormPublicacion";

export const metadata: Metadata = { title: "Publicar", robots: { index: false } };

export default async function Page() {
  const { user, perfil } = await getSesion();
  if (!user) redirect("/ingresar?next=/publicar");
  const [rubros, config] = await Promise.all([getRubrosConAtributos(), getConfig()]);
  return (
    <div className="container-page max-w-3xl py-10">
      <p className="eyebrow">Nueva publicación</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">¿Qué tenés o qué buscás?</h1>
      <p className="mt-2 text-sm text-muted">Los campos dependen del rubro que elijas. Los marcados con * son obligatorios.</p>
      <div className="mt-8">
        <FormPublicacion rubros={rubros} userId={user.id}
          defectos={{ ciudad: perfil?.ciudad ?? "", barrio: perfil?.barrio ?? "", moneda: config.moneda_defecto }} />
      </div>
    </div>
  );
}
