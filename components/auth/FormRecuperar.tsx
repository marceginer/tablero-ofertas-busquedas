"use client";
import { useActionState } from "react";
import { recuperar, nuevaClave } from "@/app/acciones/auth";
import Enviar from "@/components/Enviar";
import Mensaje from "@/components/Mensaje";

export function FormRecuperar() {
  const [estado, accion] = useActionState(recuperar, undefined);
  return (
    <form action={accion} className="flex flex-col gap-4">
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" spellCheck={false} className="input" />
      </div>
      <Mensaje error={estado?.error} ok={estado?.ok} />
      <Enviar pendiente="Enviando…">Enviar enlace</Enviar>
    </form>
  );
}

export function FormNuevaClave() {
  const [estado, accion] = useActionState(nuevaClave, undefined);
  return (
    <form action={accion} className="flex flex-col gap-4">
      <div>
        <label htmlFor="password" className="label">Contraseña nueva</label>
        <input id="password" name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" className="input" />
        <p className="hint">Mínimo 8 caracteres, con al menos una mayúscula, una minúscula y un número. Se permiten caracteres especiales. No puede haber aparecido en filtraciones.</p>
      </div>
      <div>
        <label htmlFor="confirmar" className="label">Repetir contraseña</label>
        <input id="confirmar" name="confirmar" type="password" required autoComplete="new-password" className="input" />
      </div>
      <Mensaje error={estado?.error} ok={estado?.ok} />
      <Enviar>Guardar contraseña</Enviar>
    </form>
  );
}
