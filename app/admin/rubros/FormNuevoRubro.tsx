"use client";
import { useActionState } from "react";
import { crearRubro } from "@/app/acciones/admin";
import Enviar from "@/components/Enviar";
import Mensaje from "@/components/Mensaje";
import ElegirIconoColor from "@/components/ElegirIconoColor";

export default function FormNuevoRubro() {
  const [e, a] = useActionState(crearRubro, undefined);
  return (
    <form action={a} className="flex flex-col gap-3">
      <p className="eyebrow">Nuevo rubro</p>
      <div className="grid gap-3 sm:grid-cols-[1fr_2fr_90px]">
        <div><label htmlFor="nombre" className="label">Nombre</label><input id="nombre" name="nombre" required maxLength={60} className="input" /></div>
        <div><label htmlFor="descripcion" className="label">Descripción</label><input id="descripcion" name="descripcion" maxLength={300} className="input" /></div>
        <div><label htmlFor="orden" className="label">Orden</label><input id="orden" name="orden" type="number" min={0} defaultValue={50} className="input" /></div>
      </div>
      <ElegirIconoColor />
      <div><Enviar>Agregar rubro</Enviar></div>
      <Mensaje error={e?.error} ok={e?.ok} />
    </form>
  );
}
