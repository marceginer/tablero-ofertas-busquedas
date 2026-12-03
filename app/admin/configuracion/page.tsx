import { createClient } from "@/lib/supabase/server";
import FormConfig from "./FormConfig";

export default async function Page() {
  const sb = await createClient();
  const { data } = await sb.from("site_config").select("*").eq("id", 1).single();
  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-semibold tracking-tight">Configuración del sitio</h1>
      <p className="mt-2 text-sm text-muted">El titular aparece en el aviso de responsabilidad del pie, en los Términos y en la Política de privacidad.</p>
      <div className="card mt-6 p-6"><FormConfig c={data} /></div>
    </div>
  );
}
