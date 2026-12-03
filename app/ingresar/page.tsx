import type { Metadata } from "next";
import Marco from "@/components/auth/Marco";
import FormIngresar from "@/components/auth/FormIngresar";

export const metadata: Metadata = { title: "Ingresar", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; error?: string; verificado?: string }> }) {
  const sp = await searchParams;
  return (
    <Marco titulo="Ingresar" sub="Necesitás una cuenta para publicar y ver los datos de contacto.">
      <FormIngresar next={sp.next ?? "/"} aviso={sp.verificado ? "verificado" : sp.error === "enlace" ? "enlace" : null} />
    </Marco>
  );
}
