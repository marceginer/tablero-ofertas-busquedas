"use client";
import { useState, useTransition } from "react";
import { configurarAtributo } from "@/app/acciones/admin";

const MODOS = [
  { v: "no", l: "No corresponde" },
  { v: "opcional", l: "Opcional" },
  { v: "obligatorio", l: "Obligatorio" },
];

export default function MatrizAtributos({ rubroId, atributos, modos }: {
  rubroId: number;
  atributos: { id: number; codigo: string; etiqueta: string; tipo: string; unidad: string | null }[];
  modos: Record<number, string>;
}) {
  const [estado, setEstado] = useState<Record<number, string>>(modos);
  const [pend, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const activos = atributos.filter((a) => estado[a.id]).length;

  return (
    <div className="mt-4">
      <p className="eyebrow mb-2" aria-live="polite">{activos} de {atributos.length} activos{pend ? " · guardando…" : ""}</p>
      {error && <p className="alert alert-error mb-2" role="alert">{error}</p>}
      <ul className="divide-y divide-line border-y border-line">
        {atributos.map((a) => {
          const actual = estado[a.id] ?? "no";
          return (
            <li key={a.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className={actual === "no" ? "text-muted" : ""}>
                <p className="font-medium">{a.etiqueta}{a.unidad ? ` (${a.unidad})` : ""}</p>
                <p className="font-mono text-xs text-muted">{a.codigo} · {a.tipo}</p>
              </div>
              <div role="radiogroup" aria-label={`Modo de ${a.etiqueta}`} className="flex shrink-0 rounded-lg border border-line p-0.5">
                {MODOS.map((m) => (
                  <button key={m.v} type="button" role="radio" aria-checked={actual === m.v} aria-pressed={actual === m.v}
                    className="tab min-h-8 text-xs" disabled={pend}
                    onClick={() => {
                      const previo = estado[a.id];
                      setEstado((s) => { const n = { ...s }; if (m.v === "no") delete n[a.id]; else n[a.id] = m.v; return n; });
                      start(async () => {
                        const r = await configurarAtributo(rubroId, a.id, m.v);
                        if (r?.error) {
                          setError(r.error);
                          setEstado((s) => { const n = { ...s }; if (previo) n[a.id] = previo; else delete n[a.id]; return n; });
                        } else setError(null);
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
    </div>
  );
}
