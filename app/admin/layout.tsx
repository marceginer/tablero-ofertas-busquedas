import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSesion } from "@/lib/config";
import NavAdmin from "./NavAdmin";

export const metadata: Metadata = { title: "Administración", robots: { index: false } };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { user, perfil } = await getSesion();
  if (!user) redirect("/ingresar?next=/admin");
  if (!perfil?.es_admin) redirect("/");
  return (
    <div className="container-page grid gap-8 py-10 lg:grid-cols-[200px_minmax(0,1fr)]">
      <NavAdmin />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
