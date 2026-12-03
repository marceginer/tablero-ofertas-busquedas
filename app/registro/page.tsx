import type { Metadata } from "next";
import Marco from "@/components/auth/Marco";
import FormRegistro from "@/components/auth/FormRegistro";

export const metadata: Metadata = { title: "Crear cuenta", description: "Registrate para publicar ofertas y búsquedas." };

export default function Page() {
  return (
    <Marco titulo="Crear cuenta" sub="Tus datos de contacto solo los ven usuarios registrados.">
      <FormRegistro />
    </Marco>
  );
}
