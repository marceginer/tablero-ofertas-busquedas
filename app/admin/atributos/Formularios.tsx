"use client";
import { useAccion } from "@/lib/useAccion";
import { useState } from "react";
import { crearAtributo, actualizarAtributo } from "@/app/acciones/admin";
import Enviar from "@/components/Enviar";
import Mensaje from "@/components/Mensaje";

const TIPOS = [
  { v: "texto", l: "Texto" }, { v: "numero", l: "Número" }, { v: "booleano", l: "Sí / No" },
  { v: "lista", l: "Lista de opciones" }, { v: "fecha", l: "Fecha" }, { v: "hora", l: "Hora" },
];

const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").replace(/^(\d)/, "a_$1").slice(0, 40);

export function FormNuevoAtributo() {
  const { estado: e, onSubmit, pendiente } = useAccion(crearAtributo);
  const [tipo, setTipo] = useState("texto");
  const [codigo, setCodigo] = useState("");
  const [tocado, setTocado] = useState(false);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <p className="eyebrow">Nuevo atributo</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <div><label htmlFor="etiqueta" className="label">Etiqueta</label>
          <input id="etiqueta" name="etiqueta" required maxLength={60} className="input" placeholder="Ej.: Cantidad de habitaciones"
            onChange={(ev) => !tocado && setCodigo(slug(ev.target.value))} /></div>
        <div><label htmlFor="codigo" className="label">Código interno</label>
          <input id="codigo" name="codigo" required pattern="[a-z][a-z0-9_]{1,39}" className="input font-mono" value={codigo}
            onChange={(ev) => { setTocado(true); setCodigo(ev.target.value); }} spellCheck={false} />
          <p className="hint">No se puede cambiar después.</p></div>
        <div><label htmlFor="tipo" className="label">Tipo</label>
          <select id="tipo" name="tipo" className="input" value={tipo} onChange={(ev) => setTipo(ev.target.value)}>
            {TIPOS.map((t) => <option key={t.v} value={t.v}>{t.l}</option>)}
          </select></div>
      </div>
      {tipo === "lista" && (
        <div><label htmlFor="opciones" className="label">Opciones (separadas por coma)</label>
          <input id="opciones" name="opciones" required className="input" placeholder="Opción 1, Opción 2, Opción 3" /></div>
      )}
      <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
        <div><label htmlFor="unidad" className="label">Unidad</label><input id="unidad" name="unidad" maxLength={15} className="input" placeholder="km, m², min" /></div>
        <div><label htmlFor="ayuda" className="label">Texto de ayuda</label><input id="ayuda" name="ayuda" maxLength={200} className="input" /></div>
      </div>
      <Mensaje error={e?.error} ok={e?.ok} />
      <div><Enviar cargando={pendiente}>Crear atributo</Enviar></div>
    </form>
  );
}

export function FilaAtributo({ a, usos }: { a: { id: number; codigo: string; etiqueta: string; tipo: string; opciones: string[] | null; unidad: string | null; ayuda: string | null }; usos: number }) {
  const [abierto, setAbierto] = useState(false);
  const { estado: e, onSubmit: enviarEd, pendiente: pendEd } = useAccion(actualizarAtributo.bind(null, a.id));
  return (
    <li className="py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-medium">{a.etiqueta}{a.unidad ? ` (${a.unidad})` : ""}</p>
          <p className="font-mono text-xs text-muted">{a.codigo} · {TIPOS.find((t) => t.v === a.tipo)?.l} · en {usos} rubro{usos === 1 ? "" : "s"}{a.opciones ? ` · ${a.opciones.join(" / ")}` : ""}</p>
        </div>
        <button className="btn btn-sm" aria-expanded={abierto} onClick={() => setAbierto((v) => !v)}>{abierto ? "Cerrar" : "Editar"}</button>
      </div>
      {abierto && (
        <form onSubmit={enviarEd} className="mt-3 flex flex-col gap-3 rounded-md bg-subtle p-4">
          <input type="hidden" name="tipo_actual" value={a.tipo} />
          <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
            <div><label className="label" htmlFor={`et-${a.id}`}>Etiqueta</label><input id={`et-${a.id}`} name="etiqueta" defaultValue={a.etiqueta} required className="input" /></div>
            <div><label className="label" htmlFor={`un-${a.id}`}>Unidad</label><input id={`un-${a.id}`} name="unidad" defaultValue={a.unidad ?? ""} className="input" /></div>
          </div>
          {a.tipo === "lista" && <div><label className="label" htmlFor={`op-${a.id}`}>Opciones</label><input id={`op-${a.id}`} name="opciones" defaultValue={a.opciones?.join(", ")} className="input" />
            <p className="hint">Quitar una opción no modifica publicaciones existentes, pero al editarlas habrá que elegir otra.</p></div>}
          <div><label className="label" htmlFor={`ay-${a.id}`}>Ayuda</label><input id={`ay-${a.id}`} name="ayuda" defaultValue={a.ayuda ?? ""} className="input" /></div>
          <Mensaje error={e?.error} ok={e?.ok} />
          <div><Enviar className="btn btn-primary btn-sm" cargando={pendEd}>Guardar</Enviar></div>
        </form>
      )}
    </li>
  );
}
