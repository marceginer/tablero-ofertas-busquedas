"use client";
import { useAccion } from "@/lib/useAccion";
import { guardarPerfil } from "@/app/acciones/perfil";
import Enviar from "@/components/Enviar";
import Mensaje from "@/components/Mensaje";

type Datos = { nombre: string; nombre_negocio: string | null; ciudad: string; barrio: string; email: string; telefono: string; whatsapp: string | null; sitio_web: string | null };

export default function FormPerfil({ d }: { d: Datos }) {
  const { estado, onSubmit, pendiente } = useAccion(guardarPerfil);
  const campo = (id: keyof Datos, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <input id={id} name={id} defaultValue={(d[id] as string) ?? ""} className="input" {...extra} />
    </div>
  );
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" value={d.email} readOnly disabled className="input opacity-70" />
        <p className="hint">El email identifica tu cuenta y no se puede cambiar desde aquí.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {campo("nombre", "Nombre y apellido", { required: true, maxLength: 80, autoComplete: "name" })}
        {campo("nombre_negocio", "Nombre del negocio (opcional)", { maxLength: 120, autoComplete: "organization" })}
        {campo("telefono", "Teléfono de contacto", { required: true, type: "tel", inputMode: "tel", autoComplete: "tel" })}
        {campo("whatsapp", "WhatsApp (si es distinto)", { type: "tel", inputMode: "tel" })}
        {campo("ciudad", "Ciudad", { required: true, maxLength: 80, autoComplete: "address-level2" })}
        {campo("barrio", "Barrio", { required: true, maxLength: 80, autoComplete: "address-level3" })}
      </div>
      {campo("sitio_web", "Sitio web o red social (opcional)", { type: "url", placeholder: "https://", maxLength: 200 })}
      <Mensaje error={estado?.error} ok={estado?.ok} />
      <div><Enviar cargando={pendiente}>Guardar perfil</Enviar></div>
    </form>
  );
}
