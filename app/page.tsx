import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getConfig } from "@/lib/config";
import { hoyISO } from "@/lib/formato";
import TarjetaPublicacion, { type PubResumen } from "@/components/TarjetaPublicacion";

const POR_PAGINA = 24;
type SP = { q?: string; rubro?: string; tipo?: string; ciudad?: string; todas?: string; pagina?: string };

function urlCon(sp: SP, cambios: Partial<SP>) {
  const p = new URLSearchParams();
  Object.entries({ ...sp, ...cambios }).forEach(([k, v]) => v && p.set(k, v));
  const s = p.toString();
  return s ? `/?${s}` : "/";
}

export default async function Tablero({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const supabase = await createClient();
  const config = await getConfig();
  const pagina = Math.max(1, Number(sp.pagina) || 1);
  const q = (sp.q ?? "").trim().slice(0, 100);

  const { data: rubros } = await supabase.from("rubros").select("id, nombre").eq("activo", true).order("orden").order("nombre");

  let consulta = supabase
    .from("publicaciones")
    .select(
      "id, tipo, titulo, descripcion, precio, moneda, a_convenir, estado, fecha_desde, fecha_hasta, ciudad, barrio, created_at, rubros(nombre), perfiles(nombre, nombre_negocio), publicacion_fotos(path, orden)",
      { count: "exact" },
    )
    .eq("oculta", false)
    .order("created_at", { ascending: false })
    .range((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA - 1);

  if (q) consulta = consulta.textSearch("busqueda", q, { type: "websearch", config: "spanish" });
  if (sp.rubro && /^\d+$/.test(sp.rubro)) consulta = consulta.eq("rubro_id", Number(sp.rubro));
  if (sp.tipo === "ofrezco" || sp.tipo === "busco") consulta = consulta.eq("tipo", sp.tipo);
  if (sp.ciudad?.trim()) consulta = consulta.ilike("ciudad", `%${sp.ciudad.trim().replace(/[%_]/g, "")}%`);
  if (!sp.todas) {
    consulta = consulta.in("estado", ["disponible", "reservado"]).or(`fecha_hasta.is.null,fecha_hasta.gte.${hoyISO()}`);
  }

  const { data, count, error } = await consulta;
  const pubs = (data ?? []) as unknown as PubResumen[];
  const total = count ?? 0;
  const paginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const hayFiltros = !!(q || sp.rubro || sp.tipo || sp.ciudad || sp.todas);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0" />
        <div className="container-page relative py-12 sm:py-16">
          <p className="eyebrow">Tablero · {config.pais}</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-balance sm:text-5xl">
            Lo que alguien busca, <span className="text-muted">otro lo tiene.</span>
          </h1>
          <p className="mt-4 max-w-xl text-base text-muted text-pretty">{config.descripcion}</p>

          <form role="search" action="/" className="mt-8 flex max-w-3xl flex-col gap-2 sm:flex-row">
            {sp.rubro && <input type="hidden" name="rubro" value={sp.rubro} />}
            {sp.tipo && <input type="hidden" name="tipo" value={sp.tipo} />}
            <label htmlFor="q" className="sr-only">Palabras clave</label>
            <input id="q" name="q" type="search" defaultValue={q} placeholder="Buscar: cabaña con pileta, Corolla, plomero…"
              className="input min-h-12 flex-1 text-base" enterKeyHint="search" autoComplete="off" />
            <label htmlFor="ciudad" className="sr-only">Ciudad</label>
            <input id="ciudad" name="ciudad" defaultValue={sp.ciudad} placeholder="Ciudad" className="input min-h-12 sm:w-44"
              autoComplete="address-level2" />
            <button className="btn btn-primary min-h-12 px-6">Buscar</button>
          </form>
        </div>
      </section>

      <div className="container-page py-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <nav aria-label="Rubros" className="-mx-4 flex min-w-0 gap-1 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
            <Link href={urlCon(sp, { rubro: undefined, pagina: undefined })} className="tab shrink-0" aria-current={!sp.rubro ? "page" : undefined}>
              Todos
            </Link>
            {(rubros ?? []).map((r) => (
              <Link key={r.id} href={urlCon(sp, { rubro: String(r.id), pagina: undefined })} className="tab shrink-0 whitespace-nowrap"
                aria-current={sp.rubro === String(r.id) ? "page" : undefined}>
                {r.nombre}
              </Link>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-1 rounded-lg border border-line p-1" role="group" aria-label="Tipo de publicación">
            {[
              { v: undefined, l: "Todo" },
              { v: "ofrezco", l: "Ofrecen" },
              { v: "busco", l: "Buscan" },
            ].map((t) => (
              <Link key={t.l} href={urlCon(sp, { tipo: t.v, pagina: undefined })} className="tab min-h-8"
                aria-current={sp.tipo === t.v ? "page" : undefined}>
                {t.l}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-6 mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
          <p aria-live="polite">
            <span className="font-mono tabular-nums text-fg">{total}</span> {total === 1 ? "publicación" : "publicaciones"}
            {q && <> para «{q}»</>}
          </p>
          <div className="flex gap-4">
            <Link href={urlCon(sp, { todas: sp.todas ? undefined : "1", pagina: undefined })} className="link">
              {sp.todas ? "Ocultar vendidas y vencidas" : "Incluir vendidas y vencidas"}
            </Link>
            {hayFiltros && <Link href="/" className="link">Limpiar filtros</Link>}
          </div>
        </div>

        {error && <p className="alert alert-error">No se pudo cargar el tablero. Probá de nuevo en unos segundos.</p>}

        {pubs.length > 0 ? (
          <div className="grid-board">
            {pubs.map((p) => <TarjetaPublicacion key={p.id} p={p} />)}
          </div>
        ) : (
          !error && (
            <div className="card flex flex-col items-center gap-3 border-dashed px-6 py-16 text-center">
              <p className="text-lg font-medium">No hay publicaciones con esos filtros.</p>
              <p className="max-w-sm text-sm text-muted">Probá con otras palabras o publicá lo que estás buscando: quien lo tenga te va a encontrar.</p>
              <Link href="/publicar" className="btn btn-primary mt-2">Publicar</Link>
            </div>
          )
        )}

        {paginas > 1 && (
          <nav aria-label="Paginación" className="mt-8 flex items-center justify-between">
            {pagina > 1 ? <Link className="btn" href={urlCon(sp, { pagina: String(pagina - 1) })} rel="prev">← Anterior</Link> : <span />}
            <span className="font-mono text-sm text-muted tabular-nums">{pagina} / {paginas}</span>
            {pagina < paginas ? <Link className="btn" href={urlCon(sp, { pagina: String(pagina + 1) })} rel="next">Siguiente →</Link> : <span />}
          </nav>
        )}
      </div>
    </>
  );
}
