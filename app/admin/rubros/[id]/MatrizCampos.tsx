"use client";
import { useState, useTransition } from "react";
import { configurarCampo } from "@/app/acciones/admin";
import { CAMPOS_GENERALES, CAMPOS_DEFECTO, type ModoCampo } from "@/lib/campos";

const MODOS: { v: ModoCampo; l: string }[] = [
  { v: "no", l: "No mostrar" },
  { v: "opcional", l: "Opcional" },
  { v: "obligatorio", l: "Obligatorio" },
];

export default function MatrizCampos({ rubroId, campos }: { rubroId: number; campos: Record<string, string> }) {
  const [estado, setEstado] = useState<Record<string, string>>({ ...CAMPOS_DEFECTO, ...campos });
  const [pend, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="mt-4">
      {error && <p className="alert alert-error mb-2" role="alert">{error}</p>}
      <ul className="divide-y divide-line border-y border-line">
        {CAMPOS_GENERALES.map((c) => {
          const actual = estado[c.codigo];
          return (
            <li key={c.codigo} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className={actual === "no" ? "text-muted" : ""}>
                <p className="font-medium">{c.etiqueta}</p>
                <p className="text-xs text-muted">{c.ayuda}</p>
              </div>
              <div role="radiogroup" aria-label={`Modo de ${c.etiqueta}`} className="flex shrink-0 rounded-[3px] border border-line p-0.5">
                {MODOS.map((m) => (
                  <button key={m.v} type="button" role="radio" aria-checked={actual === m.v} className="tab min-h-8 text-xs" disabled={pend}
                    onClick={() => {
                      const previo = actual;
                      setEstado((s) => ({ ...s, [c.codigo]: m.v }));
                      start(async () => {
                        const r = await configurarCampo(rubroId, c.codigo, m.v);
                        if (r?.error) { setError(r.error); setEstado((s) => ({ ...s, [c.codigo]: previo })); } else setError(null);
                      });
                    }}>
                    {m.l}
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-xs text-muted">Título, descripción, tipo (Ofrezco/Busco) y rubro son siempre obligatorios. En «Busco», precio, ciudad y barrio nunca se exigen.</p>
    </div>
  );
}
