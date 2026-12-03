"use client";
import { useFormStatus } from "react-dom";

export default function Enviar({ children, className = "btn btn-primary", pendiente, cargando }: {
  children: React.ReactNode; className?: string; pendiente?: string; cargando?: boolean;
}) {
  const status = useFormStatus();
  const pending = cargando ?? status.pending;
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending}>
      {pending && <span aria-hidden className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {pending ? pendiente ?? "Guardando…" : children}
    </button>
  );
}
