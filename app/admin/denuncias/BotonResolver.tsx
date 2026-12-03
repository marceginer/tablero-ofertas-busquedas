"use client";
import { useTransition } from "react";
import { resolverDenuncia } from "@/app/acciones/admin";

export default function BotonResolver({ id }: { id: number }) {
  const [pend, start] = useTransition();
  return (
    <button className="btn btn-sm" disabled={pend} onClick={() => start(async () => { await resolverDenuncia(id); })}>
      {pend ? "Guardando…" : "Descartar (sin acción)"}
    </button>
  );
}
