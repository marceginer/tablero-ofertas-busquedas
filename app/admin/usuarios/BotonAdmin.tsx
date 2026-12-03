"use client";
import { useState, useTransition } from "react";
import { setAdmin } from "@/app/acciones/admin";

export default function BotonAdmin({ id, esAdmin, yo }: { id: string; esAdmin: boolean; yo: boolean }) {
  const [pend, start] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className="flex items-center gap-2">
      {esAdmin && <span className="badge">Admin</span>}
      <button className="btn btn-sm" disabled={pend}
        onClick={() => {
          const texto = esAdmin ? (yo ? "¿Quitarte el permiso de administrador? Vas a perder acceso a este panel." : "¿Quitar permiso de administrador?") : "¿Dar permiso de administrador a este usuario?";
          if (confirm(texto)) start(async () => { const r = await setAdmin(id, !esAdmin); setErr(r?.error ?? null); });
        }}>
        {esAdmin ? "Quitar admin" : "Hacer admin"}
      </button>
      {err && <span className="text-xs text-danger" role="alert">{err}</span>}
    </div>
  );
}
