"use client";
import { useState } from "react";
import { ICONOS, COLORES, estiloRubro, IconoRubro } from "@/lib/rubro-visual";

export default function ElegirIconoColor({ icono = "paquete", color = "gris" }: { icono?: string; color?: string }) {
  const [ic, setIc] = useState(icono);
  const [co, setCo] = useState(color);
  return (
    <div className="grid gap-4 sm:grid-cols-[auto_1fr]">
      <div className="flex items-center gap-3 sm:flex-col sm:items-start">
        <p className="label mb-0">Vista previa</p>
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full" style={estiloRubro(co)}>
          <IconoRubro icono={ic} className="h-7 w-7" />
        </span>
      </div>
      <div className="flex flex-col gap-3">
        <fieldset>
          <legend className="label">Ícono</legend>
          <input type="hidden" name="icono" value={ic} />
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Ícono">
            {Object.entries(ICONOS).map(([k, v]) => (
              <button key={k} type="button" role="radio" aria-checked={ic === k} title={v.etiqueta} aria-label={v.etiqueta}
                onClick={() => setIc(k)}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-[3px] border transition-colors ${ic === k ? "border-fg bg-fg text-bg" : "border-line bg-surface hover:bg-subtle"}`}>
                <IconoRubro icono={k} className="h-4 w-4" />
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="label">Color</legend>
          <input type="hidden" name="color" value={co} />
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Color">
            {COLORES.map((c) => (
              <button key={c} type="button" role="radio" aria-checked={co === c} aria-label={c} title={c} onClick={() => setCo(c)}
                className={`h-8 w-8 rounded-full border-2 transition-transform ${co === c ? "scale-110 border-fg" : "border-transparent"}`}
                style={{ background: `var(--r-${c})` }} />
            ))}
          </div>
        </fieldset>
      </div>
    </div>
  );
}
