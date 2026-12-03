"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import { registrar } from "@/app/acciones/auth";
import Enviar from "@/components/Enviar";
import Mensaje from "@/components/Mensaje";
import { REGLAS_PASSWORD } from "@/lib/reglas-password";

function Requisito({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className={ok ? "text-success" : "text-muted"}>
      <span aria-hidden>{ok ? "✓" : "○"}</span> {children}
      <span className="sr-only">{ok ? " (cumplido)" : " (pendiente)"}</span>
    </li>
  );
}

export default function FormRegistro() {
  const [estado, accion] = useActionState(registrar, undefined);
  const [pw, setPw] = useState("");
  const c = estado?.campos ?? {};
  if (estado?.ok) return <Mensaje ok={estado.ok} />;
  return (
    <form action={accion} className="flex flex-col gap-4">
      {/* Honeypot antispam: invisible para personas */}
      <div aria-hidden className="absolute -left-[9999px]" >
        <label>No completar <input name="sitio" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" spellCheck={false} defaultValue={c.email} className="input" />
        <p className="hint">Será tu usuario. Debe ser único y lo vas a tener que confirmar.</p>
      </div>
      <div>
        <label htmlFor="password" className="label">Contraseña</label>
        <input id="password" name="password" type="password" required minLength={8} maxLength={72}
          autoComplete="new-password" className="input" value={pw} onChange={(e) => setPw(e.target.value)}
          aria-describedby="req-pw" />
        <ul id="req-pw" className="mt-2 space-y-0.5 text-xs">
          {REGLAS_PASSWORD.map((r) => <Requisito key={r.texto} ok={r.ok(pw)}>{r.texto}</Requisito>)}
          <li className="text-muted">Podés usar caracteres especiales (!, @, #, $…)</li>
          <Requisito ok={pw.length > 0}>No haber aparecido en filtraciones (se verifica al enviar)</Requisito>
        </ul>
      </div>
      <div>
        <label htmlFor="confirmar" className="label">Repetir contraseña</label>
        <input id="confirmar" name="confirmar" type="password" required autoComplete="new-password" className="input" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="nombre" className="label">Nombre y apellido</label>
          <input id="nombre" name="nombre" required maxLength={80} autoComplete="name" defaultValue={c.nombre} className="input" />
        </div>
        <div>
          <label htmlFor="telefono" className="label">Teléfono de contacto</label>
          <input id="telefono" name="telefono" type="tel" required inputMode="tel" autoComplete="tel" defaultValue={c.telefono} className="input" placeholder="+54 9 11 1234-5678" />
        </div>
      </div>
      <div>
        <label htmlFor="nombre_negocio" className="label">Nombre del negocio <span className="text-muted">(opcional)</span></label>
        <input id="nombre_negocio" name="nombre_negocio" maxLength={120} autoComplete="organization" defaultValue={c.nombre_negocio} className="input" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ciudad" className="label">Ciudad</label>
          <input id="ciudad" name="ciudad" required maxLength={80} autoComplete="address-level2" defaultValue={c.ciudad} className="input" />
        </div>
        <div>
          <label htmlFor="barrio" className="label">Barrio</label>
          <input id="barrio" name="barrio" required maxLength={80} autoComplete="address-level3" defaultValue={c.barrio} className="input" />
        </div>
      </div>
      <p className="hint -mt-2">No pedimos ni guardamos tu dirección exacta.</p>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="acepto" required defaultChecked={!!estado?.campos} className="mt-1 h-4 w-4" />
        <span>Acepto los <Link href="/terminos" className="link" target="_blank">Términos y condiciones</Link> y la{" "}
          <Link href="/privacidad" className="link" target="_blank">Política de privacidad</Link>.</span>
      </label>
      <Mensaje error={estado?.error} />
      <Enviar pendiente="Creando cuenta…">Crear cuenta</Enviar>
      <p className="text-center text-sm">¿Ya tenés cuenta? <Link href="/ingresar" className="link">Ingresar</Link></p>
    </form>
  );
}
