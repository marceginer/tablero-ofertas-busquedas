import type { Metadata } from "next";
import Marco from "@/components/auth/Marco";
import { FormRecuperar } from "@/components/auth/FormRecuperar";
import AvisoEnlace from "@/components/auth/AvisoEnlace";

export const metadata: Metadata = { title: "Recuperar contraseña", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <Marco titulo="Recuperar contraseña" sub="Te enviamos un enlace para crear una nueva.">
      <div className="mb-4 empty:hidden"><AvisoEnlace inicial={error === "dispositivo" ? "dispositivo" : error === "enlace" ? "enlace" : null} /></div>
      <FormRecuperar />
    </Marco>
  );
}
