"use client";
import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { guardarPublicacion } from "@/app/acciones/publicaciones";
import { createClient } from "@/lib/supabase/client";
import { comprimirImagen } from "@/lib/imagen";
import { ESTADOS, MONEDAS, type RubroConAtributos } from "@/lib/types";
import { fotoUrl } from "@/components/TarjetaPublicacion";

export interface Inicial {
  id: number;
  rubro_id: number;
  tipo: "ofrezco" | "busco";
  titulo: string;
  descripcion: string;
  precio: number | null;
  moneda: string;
  a_convenir: boolean;
  estado: string;
  fecha_desde: string | null;
  fecha_hasta: string | null;
  ciudad: string;
  barrio: string;
  atributos: Record<string, unknown>;
  fotos: { id: number; path: string }[];
}

const MAX_FOTOS = 5;

export default function FormPublicacion({ rubros, inicial, defectos, userId }: {
  rubros: RubroConAtributos[];
  inicial?: Inicial;
  defectos: { ciudad: string; barrio: string; moneda: string };
  userId: string;
}) {
  const router = useRouter();
  const [pendiente, startTransition] = useTransition();
  const [paso, setPaso] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rubroId, setRubroId] = useState<number | "">(inicial?.rubro_id ?? "");
  const [tipo, setTipo] = useState(inicial?.tipo ?? "ofrezco");
  const [aConvenir, setAConvenir] = useState(inicial?.a_convenir ?? false);
  const [fotosExistentes, setFotosExistentes] = useState(inicial?.fotos ?? []);
  const [aBorrar, setABorrar] = useState<{ id: number; path: string }[]>([]);
  const [nuevas, setNuevas] = useState<{ file: File; url: string }[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const rubro = useMemo(() => rubros.find((r) => r.id === rubroId), [rubros, rubroId]);
  const totalFotos = fotosExistentes.length + nuevas.length;
  const attr = (c: string) => inicial?.atributos?.[c];

  function agregarFotos(files: FileList | null) {
    if (!files) return;
    const lugar = MAX_FOTOS - totalFotos;
    const lista = Array.from(files).filter((f) => f.type.startsWith("image/")).slice(0, lugar);
    if (files.length > lugar) setError(`Podés subir hasta ${MAX_FOTOS} fotos por publicación.`);
    setNuevas((n) => [...n, ...lista.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
    if (fileRef.current) fileRef.current.value = "";
  }

  function enviar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    setError(null);
    startTransition(async () => {
      setPaso("Guardando publicación…");
      const r = await guardarPublicacion(inicial?.id ?? null, fd);
      if (r.error || !r.id) {
        setError(r.error ?? "No se pudo guardar.");
        setPaso(null);
        return;
      }
      const supabase = createClient();
      try {
        if (aBorrar.length) {
          setPaso("Quitando fotos…");
          await supabase.from("publicacion_fotos").delete().in("id", aBorrar.map((f) => f.id));
          await supabase.storage.from("fotos").remove(aBorrar.map((f) => f.path));
        }
        for (let i = 0; i < nuevas.length; i++) {
          setPaso(`Subiendo foto ${i + 1} de ${nuevas.length}…`);
          const blob = await comprimirImagen(nuevas[i].file);
          const path = `${userId}/${r.id}/${crypto.randomUUID()}.webp`;
          const up = await supabase.storage.from("fotos").upload(path, blob, { contentType: "image/webp", cacheControl: "31536000" });
          if (up.error) throw new Error(up.error.message);
          const ins = await supabase.from("publicacion_fotos").insert({ publicacion_id: r.id, path, orden: fotosExistentes.length + i });
          if (ins.error) {
            await supabase.storage.from("fotos").remove([path]);
            throw new Error(ins.error.message);
          }
        }
      } catch (e) {
        setError(`La publicación se guardó, pero hubo un problema con las fotos: ${(e as Error).message}`);
        setPaso(null);
        router.push(`/publicacion/${r.id}/editar`);
        return;
      }
      router.push(`/publicacion/${r.id}`);
      router.refresh();
    });
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-8">
      <div aria-hidden className="absolute -left-[9999px]"><input name="web" tabIndex={-1} autoComplete="off" /></div>

      <fieldset className="flex flex-col gap-5">
        <legend className="eyebrow mb-4">01 · Qué publicás</legend>
        <div role="radiogroup" aria-label="Tipo de publicación" className="grid grid-cols-2 gap-2">
          {(["ofrezco", "busco"] as const).map((t) => (
            <label key={t} className={`card flex cursor-pointer flex-col gap-1 p-4 transition-colors ${tipo === t ? "border-fg ring-1 ring-fg" : "hover:bg-subtle"}`}>
              <input type="radio" name="tipo" value={t} checked={tipo === t} onChange={() => setTipo(t)} className="sr-only" />
              <span className={`chip-tipo w-fit ${t === "ofrezco" ? "chip-ofrezco" : "chip-busco"}`}>{t === "ofrezco" ? "Ofrezco" : "Busco"}</span>
              <span className="text-sm text-muted">{t === "ofrezco" ? "Tengo algo para ofrecer" : "Ando buscando algo"}</span>
            </label>
          ))}
        </div>
        <div>
          <label htmlFor="rubro_id" className="label">Rubro</label>
          <select id="rubro_id" name="rubro_id" required className="input" value={rubroId}
            onChange={(e) => setRubroId(e.target.value ? Number(e.target.value) : "")}>
            <option value="">Elegí un rubro…</option>
            {rubros.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="titulo" className="label">Título</label>
          <input id="titulo" name="titulo" required minLength={5} maxLength={120} defaultValue={inicial?.titulo} className="input"
            placeholder={tipo === "ofrezco" ? "Ej.: Cabaña para 6 con pileta en las sierras" : "Ej.: Busco salón para 50 personas"} />
        </div>
        <div>
          <label htmlFor="descripcion" className="label">Descripción</label>
          <textarea id="descripcion" name="descripcion" required minLength={10} maxLength={5000} rows={6}
            defaultValue={inicial?.descripcion} className="input leading-6" />
          <p className="hint">Las palabras de la descripción se usan en la búsqueda del tablero.</p>
        </div>
      </fieldset>

      {rubro && rubro.atributos.length > 0 && (
        <fieldset className="flex flex-col gap-5">
          <legend className="eyebrow mb-4">02 · Detalles de {rubro.nombre}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {rubro.atributos.map((a) => {
              const id = `attr_${a.codigo}`;
              const req = a.modo === "obligatorio";
              const v = attr(a.codigo);
              const etiqueta = (
                <label htmlFor={id} className="label">
                  {a.etiqueta}{a.unidad ? ` (${a.unidad})` : ""} {req ? <span className="text-danger" aria-hidden>*</span> : <span className="font-normal text-muted">(opcional)</span>}
                </label>
              );
              let control: React.ReactNode;
              if (a.tipo === "booleano")
                control = (
                  <select id={id} name={id} required={req} className="input" defaultValue={v === true ? "si" : v === false ? "no" : ""}>
                    <option value="">—</option><option value="si">Sí</option><option value="no">No</option>
                  </select>
                );
              else if (a.tipo === "lista")
                control = (
                  <select id={id} name={id} required={req} className="input" defaultValue={(v as string) ?? ""}>
                    <option value="">—</option>
                    {(a.opciones ?? []).map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                );
              else
                control = (
                  <input id={id} name={id} required={req} className="input" defaultValue={v === undefined ? "" : String(v)}
                    type={a.tipo === "numero" ? "number" : a.tipo === "fecha" ? "date" : a.tipo === "hora" ? "time" : "text"}
                    inputMode={a.tipo === "numero" ? "decimal" : undefined} min={a.tipo === "numero" ? 0 : undefined}
                    step={a.tipo === "numero" ? "any" : undefined} maxLength={a.tipo === "texto" ? 500 : undefined} />
                );
              return <div key={a.codigo}>{etiqueta}{control}{a.ayuda && <p className="hint">{a.ayuda}</p>}</div>;
            })}
          </div>
        </fieldset>
      )}

      <fieldset className="flex flex-col gap-5">
        <legend className="eyebrow mb-4">03 · Precio, fechas y zona</legend>
        <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
          <div>
            <label htmlFor="precio" className="label">Precio</label>
            <input id="precio" name="precio" inputMode="decimal" disabled={aConvenir} required={!aConvenir}
              defaultValue={inicial?.precio ?? ""} className="input font-mono tabular-nums" placeholder="0" />
          </div>
          <div>
            <label htmlFor="moneda" className="label">Moneda</label>
            <select id="moneda" name="moneda" className="input" defaultValue={inicial?.moneda ?? defectos.moneda}>
              {MONEDAS.map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
        </div>
        <label className="-mt-2 flex items-center gap-2 text-sm">
          <input type="checkbox" name="a_convenir" checked={aConvenir} onChange={(e) => setAConvenir(e.target.checked)} className="h-4 w-4" />
          Precio a convenir
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="fecha_desde" className="label">Disponible desde <span className="font-normal text-muted">(opcional)</span></label>
            <input id="fecha_desde" name="fecha_desde" type="date" defaultValue={inicial?.fecha_desde ?? ""} className="input" />
          </div>
          <div>
            <label htmlFor="fecha_hasta" className="label">Hasta <span className="font-normal text-muted">(opcional)</span></label>
            <input id="fecha_hasta" name="fecha_hasta" type="date" defaultValue={inicial?.fecha_hasta ?? ""} className="input" />
            <p className="hint">Pasada esta fecha la publicación figura como «Vencida».</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ciudad" className="label">Ciudad</label>
            <input id="ciudad" name="ciudad" required minLength={2} maxLength={80} defaultValue={inicial?.ciudad ?? defectos.ciudad} className="input" />
          </div>
          <div>
            <label htmlFor="barrio" className="label">Barrio</label>
            <input id="barrio" name="barrio" maxLength={80} defaultValue={inicial?.barrio ?? defectos.barrio} className="input" />
          </div>
        </div>
        <p className="hint -mt-2">No publiques tu dirección exacta. Acordala por privado con quien te contacte.</p>
        {inicial && (
          <div>
            <label htmlFor="estado" className="label">Estado</label>
            <select id="estado" name="estado" className="input" defaultValue={inicial.estado}>
              {ESTADOS.map((e) => <option key={e.valor} value={e.valor}>{e.etiqueta}</option>)}
            </select>
          </div>
        )}
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="eyebrow mb-4">04 · Fotos ({totalFotos}/{MAX_FOTOS})</legend>
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {fotosExistentes.map((f) => (
            <li key={f.id} className="relative aspect-square overflow-hidden rounded-md border border-line">
              <Image src={fotoUrl(f.path)} alt="Foto cargada" fill sizes="160px" className="object-cover" />
              <button type="button" className="btn btn-sm absolute right-1 top-1 min-h-7 px-2"
                onClick={() => { setFotosExistentes((x) => x.filter((y) => y.id !== f.id)); setABorrar((x) => [...x, f]); }}
                aria-label="Quitar foto">✕</button>
            </li>
          ))}
          {nuevas.map((f, i) => (
            <li key={f.url} className="relative aspect-square overflow-hidden rounded-md border border-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.url} alt={`Foto nueva ${i + 1}`} className="h-full w-full object-cover" />
              <button type="button" className="btn btn-sm absolute right-1 top-1 min-h-7 px-2"
                onClick={() => setNuevas((x) => x.filter((y) => y.url !== f.url))} aria-label={`Quitar foto nueva ${i + 1}`}>✕</button>
            </li>
          ))}
          {totalFotos < MAX_FOTOS && (
            <li>
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-line-strong text-sm text-muted hover:bg-subtle hover:text-fg">
                <span aria-hidden className="text-2xl leading-none">+</span>
                Agregar
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only"
                  onChange={(e) => agregarFotos(e.target.files)} />
              </label>
            </li>
          )}
        </ul>
        <p className="hint">JPG, PNG o WebP. Se optimizan automáticamente antes de subir.</p>
      </fieldset>

      <div aria-live="polite" className="empty:hidden">
        {error && <p className="alert alert-error">{error}</p>}
      </div>
      <div className="sticky bottom-0 -mx-4 flex items-center justify-end gap-3 border-t border-line bg-bg/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0">
        {paso && <span className="text-sm text-muted" role="status">{paso}</span>}
        <button type="submit" className="btn btn-primary" disabled={pendiente} aria-busy={pendiente}>
          {pendiente && <span aria-hidden className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />}
          {inicial ? "Guardar cambios" : "Publicar"}
        </button>
      </div>
    </form>
  );
}
