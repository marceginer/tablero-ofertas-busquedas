import Link from "next/link";
import { Search, MapPin, ArrowRight, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getConfig } from "@/lib/config";
import { hoyISO, formatoPrecio, zona } from "@/lib/formato";
import { InsigniaRubro, IconoRubro, estiloRubro } from "@/lib/rubro-visual";
import TarjetaPublicacion, { ChipTipo, type PubResumen } from "@/components/TarjetaPublicacion";

const POR_PAGINA = 24;
type SP = { q?: string; rubro?: string; tipo?: string; ciudad?: string; todas?: string; pagina?: string };

function urlCon(sp: SP, cambios: Partial<SP>) {
  const p = new URLSearchParams();
  Object.entries({ ...sp, ...cambios }).forEach(([k, v]) => v && p.set(k, v));
  const s = p.toString();
  return s ? `/?${s}#tablero` : "/#tablero";
}

export default async function Tablero({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const supabase = await createClient();
  const config = await getConfig();
  const pagina = Math.max(1, Number(sp.pagina) || 1);
  const q = (sp.q ?? "").trim().slice(0, 100);
  const hoy = hoyISO();
  const vigentes = `fecha_hasta.is.null,fecha_hasta.gte.${hoy}`;

  const contar = (tipo?: "ofrezco" | "busco") => {
    let c = supabase.from("publicaciones").select("id", { count: "exact", head: true })
      .eq("oculta", false).in("estado", ["disponible", "reservado"]).or(vigentes);
    if (tipo) c = c.eq("tipo", tipo);
    return c;
  };

  let consulta = supabase
    .from("publicaciones")
    .select(
      "id, tipo, titulo, descripcion, precio, moneda, a_convenir, estado, fecha_desde, fecha_hasta, ciudad, barrio, created_at, rubros(nombre, icono, color), perfiles(nombre, nombre_negocio), publicacion_fotos(path, orden)",
      { count: "exact" },
    )
    .eq("oculta", false)
    .order("created_at", { ascending: false })
    .range((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA - 1);
  if (q) consulta = consulta.textSearch("busqueda", q, { type: "websearch", config: "spanish" });
  if (sp.rubro && /^\d+$/.test(sp.rubro)) consulta = consulta.eq("rubro_id", Number(sp.rubro));
  if (sp.tipo === "ofrezco" || sp.tipo === "busco") consulta = consulta.eq("tipo", sp.tipo);
  if (sp.ciudad?.trim()) consulta = consulta.ilike("ciudad", `%${sp.ciudad.trim().replace(/[%_]/g, "")}%`);
  if (!sp.todas) consulta = consulta.in("estado", ["disponible", "reservado"]).or(vigentes);

  const [{ data: rubros }, { data, count, error }, totales, ofrecen, buscan] = await Promise.all([
    supabase.from("rubros")
      .select("id, nombre, icono, color, publicaciones(count)")
      .eq("activo", true).eq("publicaciones.oculta", false).in("publicaciones.estado", ["disponible", "reservado"])
      .order("orden").order("nombre"),
    consulta,
    contar(), contar("ofrezco"), contar("busco"),
  ]);

  const pubs = (data ?? []) as unknown as PubResumen[];
  const total = count ?? 0;
  const paginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const hayFiltros = !!(q || sp.rubro || sp.tipo || sp.ciudad || sp.todas);
  const rubroActual = (rubros ?? []).find((r) => String(r.id) === sp.rubro);
  const destacadas = !hayFiltros && pagina === 1 ? pubs.slice(0, 3) : [];
  const fechaLarga = new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "America/Argentina/Buenos_Aires" }).format(new Date());

  return (
    <>
      {/* ---------- Portada (cabecera de la sección de clasificados) ---------- */}
      <section className="border-b border-line">
        <div className="container-page">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fg py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
            <span>{fechaLarga}</span>
            <span>Avisos clasificados · {config.pais}</span>
            <span className="hidden sm:inline">Publicar es gratis</span>
          </div>
          <div className="grid gap-10 py-10 sm:py-14 lg:grid-cols-[1.25fr_1fr] lg:gap-14 lg:py-16">
            <div>
              <h1 className="text-[3.1rem] leading-[1.04] text-balance sm:text-7xl">
                Lo que alguien <span className="texto-resaltado">busca</span>, otro lo tiene.
              </h1>
              <p className="mt-5 max-w-lg text-base leading-7 text-muted text-pretty sm:text-lg">{config.descripcion}</p>

              <form role="search" action="/" className="mt-8 flex max-w-xl flex-col gap-2 rounded-[3px] border-[1.5px] border-fg bg-surface p-1.5 sm:flex-row sm:items-center sm:pl-4">
                <label className="flex flex-1 items-center gap-2.5 px-2 sm:px-0">
                  <Search className="h-5 w-5 shrink-0 text-muted" aria-hidden />
                  <span className="sr-only">Palabras clave</span>
                  <input name="q" type="search" defaultValue={q} placeholder="Cabaña con pileta, Corolla, plomero…"
                    className="min-h-11 w-full bg-transparent text-base outline-none placeholder:text-muted/80" enterKeyHint="search" autoComplete="off" />
                </label>
                <span aria-hidden className="hidden h-6 w-px bg-line-strong sm:block" />
                <label className="flex items-center gap-2 border-t border-line px-2 pt-2 sm:w-40 sm:border-0 sm:px-0 sm:pt-0">
                  <MapPin className="h-4 w-4 shrink-0 text-muted" aria-hidden />
                  <span className="sr-only">Ciudad</span>
                  <input name="ciudad" defaultValue={sp.ciudad} placeholder="Ciudad" autoComplete="address-level2"
                    className="min-h-11 w-full bg-transparent text-base outline-none placeholder:text-muted/80 sm:text-sm" />
                </label>
                <button className="btn btn-accent min-h-11 px-6">Buscar</button>
              </form>

              <dl className="mt-8 grid max-w-xl grid-cols-3 border-y border-fg">
                {[
                  { n: totales.count ?? 0, l: "Avisos activos" },
                  { n: ofrecen.count ?? 0, l: "Ofrecen", c: "var(--ofrezco)" },
                  { n: buscan.count ?? 0, l: "Buscan" },
                ].map((s, k) => (
                  <div key={s.l} className={`py-3 ${k ? "border-l border-line pl-4" : ""}`}>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{s.l}</dt>
                    <dd className="titulo text-4xl tabular-nums" style={s.c ? { color: s.c } : undefined}>{s.n}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Columna de últimos avisos */}
            <aside aria-labelledby="h-ultimos" className="hidden lg:block">
              <div className="filete-doble pt-3">
                <h2 id="h-ultimos" className="font-mono text-[11px] uppercase tracking-[0.14em]">Últimos avisos</h2>
              </div>
              {destacadas.length === 0 ? (
                <p className="mt-4 border-t border-line pt-4 text-sm text-muted">Todavía no hay avisos. Sé el primero en publicar.</p>
              ) : (
                <ol className="mt-3">
                  {destacadas.map((p) => {
                    const e = estiloRubro(p.rubros?.color);
                    return (
                      <li key={p.id} className="border-t border-line py-4 first:border-fg">
                        <Link href={`/publicacion/${p.id}`} className="group block">
                          <div className="flex items-center justify-between gap-2">
                            <ChipTipo tipo={p.tipo} />
                            <span className="flex items-center gap-1 font-mono text-[11px] uppercase tracking-wide" style={{ color: e.color as string }}>
                              <IconoRubro icono={p.rubros?.icono} className="h-3.5 w-3.5" />{p.rubros?.nombre}
                            </span>
                          </div>
                          <p className="titulo mt-2 text-2xl leading-tight group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">{p.titulo}</p>
                          <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] uppercase tracking-wide text-muted">
                            <span className="truncate">{zona(null, p.ciudad)}</span>
                            <span className="text-sm font-semibold normal-case tracking-normal text-fg">{formatoPrecio(p.precio, p.moneda, p.a_convenir)}</span>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              )}
            </aside>
          </div>
        </div>
      </section>

      {/* ---------- Rubros ---------- */}
      {!hayFiltros && (rubros ?? []).length > 0 && (
        <section aria-labelledby="h-rubros" className="container-page pt-12">
          <div className="flex items-end justify-between gap-4 border-b border-fg pb-3">
            <h2 id="h-rubros" className="titulo text-3xl sm:text-4xl">Explorá por rubro</h2>
          </div>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(rubros ?? []).map((r: any) => {
              const n = r.publicaciones?.[0]?.count ?? 0;
              return (
                <li key={r.id}>
                  <Link href={urlCon({}, { rubro: String(r.id) })}
                    className="card card-hover group flex h-full flex-col items-start gap-2.5 p-3.5 sm:flex-row sm:items-center sm:gap-3 sm:p-4">
                    <InsigniaRubro icono={r.icono} color={r.color} />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold leading-tight sm:truncate">{r.nombre}</span>
                      <span className="block font-mono text-[11px] uppercase tracking-wide text-muted tabular-nums">{n} {n === 1 ? "aviso" : "avisos"}</span>
                    </span>
                    <ArrowRight className="ml-auto hidden h-4 w-4 shrink-0 text-muted opacity-0 sm:block transition-opacity group-hover:opacity-100" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* ---------- Tablero ---------- */}
      <section id="tablero" aria-labelledby="h-tablero" className="container-page scroll-mt-20 py-12">
        <div className="flex flex-col gap-4 border-b border-fg pb-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="h-tablero" className="titulo flex items-center gap-3 text-3xl sm:text-4xl">
              {rubroActual && <InsigniaRubro icono={(rubroActual as any).icono} color={(rubroActual as any).color} size="sm" />}
              {q ? <>Resultados para «{q}»</> : rubroActual ? rubroActual.nombre : "Últimas publicaciones"}
            </h2>
            <p className="mt-1 text-sm text-muted" aria-live="polite">
              <span className="font-medium text-fg tabular-nums">{total}</span> {total === 1 ? "publicación" : "publicaciones"}
              {sp.ciudad && <> en {sp.ciudad}</>}
              {hayFiltros && <> · <Link href="/#tablero" className="link">Limpiar filtros</Link></>}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-0.5 rounded-[3px] border border-fg bg-surface p-0.5" role="group" aria-label="Tipo de publicación">
              {[{ v: undefined, l: "Todo" }, { v: "ofrezco", l: "Ofrecen" }, { v: "busco", l: "Buscan" }].map((t) => (
                <Link key={t.l} href={urlCon(sp, { tipo: t.v, pagina: undefined })} className="tab min-h-8"
                  aria-current={sp.tipo === t.v ? "page" : undefined}>{t.l}</Link>
              ))}
            </div>
            <Link href={urlCon(sp, { todas: sp.todas ? undefined : "1", pagina: undefined })} className="text-sm text-muted underline-offset-4 hover:text-fg hover:underline">
              {sp.todas ? "Ocultar vendidas y vencidas" : "Incluir vendidas y vencidas"}
            </Link>
          </div>
        </div>

        {hayFiltros && (
          <nav aria-label="Rubros" className="-mx-4 mt-5 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
            <Link href={urlCon(sp, { rubro: undefined, pagina: undefined })} className="tab shrink-0 border border-line bg-surface" aria-current={!sp.rubro ? "page" : undefined}>Todos</Link>
            {(rubros ?? []).map((r: any) => (
              <Link key={r.id} href={urlCon(sp, { rubro: String(r.id), pagina: undefined })} className="tab shrink-0 whitespace-nowrap border border-line bg-surface"
                aria-current={sp.rubro === String(r.id) ? "page" : undefined}>
                <IconoRubro icono={r.icono} className="h-3.5 w-3.5" />{r.nombre}
              </Link>
            ))}
          </nav>
        )}

        {error && <p className="alert alert-error mt-6">No se pudo cargar el tablero. Probá de nuevo en unos segundos.</p>}

        {pubs.length > 0 ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pubs.map((p) => <TarjetaPublicacion key={p.id} p={p} />)}
          </div>
        ) : (
          !error && (
            <div className="card mt-6 flex flex-col items-center gap-3 border-dashed px-6 py-16 text-center">
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-[var(--accent)]"><Search className="h-6 w-6" aria-hidden /></span>
              <p className="titulo text-3xl">No hay avisos con esos filtros.</p>
              <p className="max-w-sm text-sm text-muted">Probá con otras palabras o publicá lo que estás buscando: quien lo tenga te va a encontrar.</p>
            </div>
          )
        )}

        {paginas > 1 && (
          <nav aria-label="Paginación" className="mt-10 flex items-center justify-between">
            {pagina > 1 ? <Link className="btn" href={urlCon(sp, { pagina: String(pagina - 1) })} rel="prev">← Anterior</Link> : <span />}
            <span className="text-sm text-muted tabular-nums">Página {pagina} de {paginas}</span>
            {pagina < paginas ? <Link className="btn" href={urlCon(sp, { pagina: String(pagina + 1) })} rel="next">Siguiente →</Link> : <span />}
          </nav>
        )}
      </section>

      {/* ---------- Llamado a publicar ---------- */}
      <section className="container-page">
        <div className="relative overflow-hidden rounded-[4px] bg-ink px-6 py-10 text-ink-fg sm:px-12 sm:py-14">
          <div aria-hidden className="bg-puntos absolute inset-y-0 right-0 w-1/3 opacity-30 [mask-image:linear-gradient(to_left,#000,transparent)]" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <h2 className="titulo text-3xl text-balance sm:text-5xl">¿Tenés algo para ofrecer o estás <span className="texto-resaltado">buscando</span> algo?</h2>
              <p className="mt-2 text-ink-fg/70">Publicar es gratis. Quien lo necesite o lo tenga te contacta directamente.</p>
            </div>
            <Link href="/publicar" className="btn min-h-12 shrink-0 border-[var(--mark)] bg-[var(--mark)] px-6 text-base font-semibold text-[var(--mark-fg)] hover:!bg-[var(--mark)] hover:opacity-90"><Plus className="h-4 w-4" strokeWidth={2.4} aria-hidden />Publicar aviso</Link>
          </div>
        </div>
      </section>
    </>
  );
}
