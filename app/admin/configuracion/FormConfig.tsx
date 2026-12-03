"use client";
import { useAccion } from "@/lib/useAccion";
import { guardarConfig } from "@/app/acciones/admin";
import Enviar from "@/components/Enviar";
import Mensaje from "@/components/Mensaje";
import { MONEDAS } from "@/lib/types";

export default function FormConfig({ c }: { c: any }) {
  const { estado: e, onSubmit, pendiente } = useAccion(guardarConfig);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <div><label htmlFor="titulo" className="label">Título del sitio</label><input id="titulo" name="titulo" required maxLength={80} defaultValue={c.titulo} className="input" /></div>
      <div><label htmlFor="descripcion" className="label">Descripción (SEO y portada)</label>
        <textarea id="descripcion" name="descripcion" required minLength={10} maxLength={200} rows={2} defaultValue={c.descripcion} className="input" />
        <p className="hint">Máximo 200 caracteres. Se usa como meta descripción.</p></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="titular" className="label">Titular del sitio</label><input id="titular" name="titular" required maxLength={120} defaultValue={c.titular} className="input" />
          <p className="hint">Persona o empresa responsable del sitio.</p></div>
        <div><label htmlFor="pais" className="label">País</label><input id="pais" name="pais" required maxLength={60} defaultValue={c.pais} className="input" /></div>
        <div><label htmlFor="moneda_defecto" className="label">Moneda por defecto</label>
          <select id="moneda_defecto" name="moneda_defecto" defaultValue={c.moneda_defecto} className="input">{MONEDAS.map((m) => <option key={m}>{m}</option>)}</select></div>
        <div><label htmlFor="email_contacto" className="label">Email de contacto</label><input id="email_contacto" name="email_contacto" type="email" defaultValue={c.email_contacto ?? ""} className="input" />
          <p className="hint">Para consultas y derechos de privacidad.</p></div>
      </div>
      <div><label htmlFor="ga_id" className="label">Google Analytics 4 (opcional)</label>
        <input id="ga_id" name="ga_id" defaultValue={c.ga_id ?? ""} placeholder="G-XXXXXXXXXX" className="input font-mono" />
        <p className="hint">Solo se carga si el visitante acepta cookies de analítica.</p></div>
      <div>
        <label htmlFor="logo" className="label">Logo</label>
        {c.logo_url && (
          <div className="mb-2 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.logo_url} alt="Logo actual" className="h-12 w-12 rounded border border-line object-contain" />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="quitar_logo" className="h-4 w-4" /> Quitar logo</label>
          </div>
        )}
        <input id="logo" name="logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="input" />
        <p className="hint">PNG, JPG, WebP o SVG, máximo 1 MB. Sin logo, solo se muestra el título.</p>
      </div>
      <Mensaje error={e?.error} ok={e?.ok} />
      <div><Enviar cargando={pendiente}>Guardar configuración</Enviar></div>
    </form>
  );
}
