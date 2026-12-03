"use client";
import { useActionState } from "react";
import Link from "next/link";
import { ingresar } from "@/app/acciones/auth";
import Enviar from "@/components/Enviar";
import Mensaje from "@/components/Mensaje";

export default function FormIngresar({ next, errorEnlace }: { next: string; errorEnlace: boolean }) {
  const [estado, accion] = useActionState(ingresar, undefined);
  return (
    <form action={accion} className="flex flex-col gap-4" noValidate={false}>
      {errorEnlace && <p className="alert alert-error">El enlace no es válido o expiró. Probá de nuevo.</p>}
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" spellCheck={false}
          defaultValue={estado?.campos?.email} className="input" />
      </div>
      <div>
        <label htmlFor="password" className="label">Contraseña</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
      </div>
      <Mensaje error={estado?.error} />
      <Enviar pendiente="Ingresando…">Ingresar</Enviar>
      <div className="flex justify-between text-sm">
        <Link href="/recuperar" className="link">Olvidé mi contraseña</Link>
        <Link href="/registro" className="link">Crear cuenta</Link>
      </div>
    </form>
  );
}
