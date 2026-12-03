"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { cambiarEstado, eliminarPublicacion, denunciar, moderar } from "@/app/acciones/publicaciones";
import { ESTADOS, type Estado } from "@/lib/types";

export function AccionesDueno({ id, estado, compacto = false }: { id: number; estado: Estado; compacto?: boolean }) {
  const [pend, start] = useTransition();
  const [msg, setMsg] = useState<{ error?: string; ok?: string }>({});
  return (
    <div className={`flex flex-wrap items-center gap-2 ${compacto ? "" : "rounded-lg border border-line p-4"}`}>
      {!compacto && <p className="eyebrow w-full">Solo vos ves estas opciones</p>}
      <label htmlFor={`estado-${id}`} className="sr-only">Estado</label>
      <select id={`estado-${id}`} className="input w-auto min-w-44" defaultValue={estado} disabled={pend}
        onChange={(e) => start(async () => setMsg(await cambiarEstado(id, e.target.value)))}>
        {ESTADOS.map((e) => <option key={e.valor} value={e.valor}>{e.etiqueta}</option>)}
      </select>
      <Link href={`/publicacion/${id}/editar`} className="btn">Editar</Link>
      <button className="btn btn-danger" disabled={pend}
        onClick={() => {
          if (confirm("¿Eliminar esta publicación y sus fotos? No se puede deshacer."))
            start(async () => { const r = await eliminarPublicacion(id); if (r?.error) setMsg(r); });
        }}>
        Eliminar
      </button>
      <span aria-live="polite" className={`text-sm ${msg.error ? "text-danger" : "text-success"}`}>{msg.error ?? msg.ok}</span>
    </div>
  );
}

export function Denunciar({ id }: { id: number }) {
  const [abierto, setAbierto] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [pend, start] = useTransition();
  const [msg, setMsg] = useState<{ error?: string; ok?: string }>({});
  if (msg.ok) return <p className="text-sm text-success" role="status">{msg.ok}</p>;
  if (!abierto) return <button className="text-sm text-muted underline underline-offset-4 hover:text-fg" onClick={() => setAbierto(true)}>Denunciar publicación</button>;
  return (
    <form className="flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); start(async () => setMsg(await denunciar(id, motivo))); }}>
      <label htmlFor="motivo" className="label">Motivo de la denuncia</label>
      <textarea id="motivo" className="input" rows={3} maxLength={1000} required minLength={5} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
      <div className="flex gap-2">
        <button className="btn btn-sm btn-primary" disabled={pend}>{pend ? "Enviando…" : "Enviar denuncia"}</button>
        <button type="button" className="btn btn-sm" onClick={() => setAbierto(false)}>Cancelar</button>
      </div>
      {msg.error && <p className="text-sm text-danger" role="alert">{msg.error}</p>}
    </form>
  );
}

export function Moderar({ id, oculta }: { id: number; oculta: boolean }) {
  const [pend, start] = useTransition();
  const [msg, setMsg] = useState<{ error?: string; ok?: string }>({});
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-warning p-4">
      <p className="eyebrow w-full">Moderación (administrador)</p>
      <button className="btn btn-sm" disabled={pend}
        onClick={() => {
          const motivo = oculta ? undefined : prompt("Motivo del ocultamiento (lo ve quien publicó):") ?? undefined;
          if (!oculta && motivo === undefined) return;
          start(async () => setMsg(await moderar(id, !oculta, motivo)));
        }}>
        {oculta ? "Volver a mostrar" : "Ocultar publicación"}
      </button>
      <span aria-live="polite" className={`text-sm ${msg.error ? "text-danger" : "text-success"}`}>{msg.error ?? msg.ok}</span>
    </div>
  );
}
