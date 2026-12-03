import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatoFecha } from "@/lib/formato";
import { Moderar } from "@/components/AccionesPublicacion";
import BotonResolver from "./BotonResolver";

export default async function Page({ searchParams }: { searchParams: Promise<{ ver?: string }> }) {
  const { ver } = await searchParams;
  const sb = await createClient();
  let q = sb.from("denuncias")
    .select("id, motivo, resuelta, created_at, publicacion_id, publicaciones(id, titulo, oculta), perfiles(nombre)")
    .order("created_at", { ascending: false }).limit(200);
  if (ver !== "todas") q = q.eq("resuelta", false);
  const { data } = await q;
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">Denuncias</h1>
        <Link href={ver === "todas" ? "/admin/denuncias" : "/admin/denuncias?ver=todas"} className="link text-sm">
          {ver === "todas" ? "Ver solo pendientes" : "Ver también resueltas"}
        </Link>
      </div>
      <p className="mt-2 text-sm text-muted">Ocultar una publicación no la borra: la decisión de eliminarla es de quien la publicó.</p>
      {(data ?? []).length === 0 ? (
        <p className="card mt-8 border-dashed p-10 text-center text-muted">No hay denuncias pendientes.</p>
      ) : (
        <ul className="mt-6 flex flex-col gap-4">
          {(data ?? []).map((d: any) => (
            <li key={d.id} className="card flex flex-col gap-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link href={`/publicacion/${d.publicacion_id}`} className="font-medium hover:underline">{d.publicaciones?.titulo}</Link>
                <span className="font-mono text-xs text-muted">{formatoFecha(d.created_at)} · {d.perfiles?.nombre}</span>
              </div>
              <p className="whitespace-pre-line text-sm">{d.motivo}</p>
              <div className="flex flex-wrap items-center gap-2">
                <Moderar id={d.publicacion_id} oculta={!!d.publicaciones?.oculta} />
                {!d.resuelta && <BotonResolver id={d.id} />}
                {d.resuelta && <span className="badge text-success">Resuelta</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
