import type { Metadata } from "next";
import Marco from "@/components/auth/Marco";
import { FormRecuperar } from "@/components/auth/FormRecuperar";

export const metadata: Metadata = { title: "Recuperar contraseña", robots: { index: false } };

export default function Page() {
  return (
    <Marco titulo="Recuperar contraseña" sub="Te enviamos un enlace para crear una nueva.">
      <FormRecuperar />
    </Marco>
  );
}
