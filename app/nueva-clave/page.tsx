import type { Metadata } from "next";
import Marco from "@/components/auth/Marco";
import { FormNuevaClave } from "@/components/auth/FormRecuperar";

export const metadata: Metadata = { title: "Nueva contraseña", robots: { index: false } };

export default function Page() {
  return (
    <Marco titulo="Nueva contraseña">
      <FormNuevaClave />
    </Marco>
  );
}
