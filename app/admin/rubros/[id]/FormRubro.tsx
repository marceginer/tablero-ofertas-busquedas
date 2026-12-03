"use client";
import { useAccion } from "@/lib/useAccion";
import { actualizarRubro } from "@/app/acciones/admin";
import Enviar from "@/components/Enviar";
import Mensaje from "@/components/Mensaje";
import ElegirIconoColor from "@/components/ElegirIconoColor";

export default function FormRubro({ r }: { r: { id: number; nombre: string; descripcion: string | null; activo: boolean; orden: number; icono: string; color: string } }) {
  const { estado: e, onSubmit, pendiente } = useAccion(actualizarRubro.bind(null, r.id));
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_2fr_90px]">
        <div><label htmlFor="nombre" className="label">Nombre</label><input id="nombre" name="nombre" required maxLength={60} defaultValue={r.nombre} className="input" /></div>
        <div><label htmlFor="descripcion" className="label">Descripción</label><input id="descripcion" name="descripcion" maxLength={300} defaultValue={r.descripcion ?? ""} className="input" /></div>
        <div><label htmlFor="orden" className="label">Orden</label><input id="orden" name="orden" type="number" min={0} defaultValue={r.orden} className="input" /></div>
      </div>
      <ElegirIconoColor icono={r.icono} color={r.color} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="activo" defaultChecked={r.activo} className="h-4 w-4" /> Activo (visible en el tablero y al publicar)</label>
      <Mensaje error={e?.error} ok={e?.ok} />
      <div><Enviar cargando={pendiente}>Guardar rubro</Enviar></div>
    </form>
  );
}
