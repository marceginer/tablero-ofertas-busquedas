import { getConfig } from "@/lib/config";
import Marca from "@/components/Marca";
import { ChipTipo } from "@/components/TarjetaPublicacion";

export default async function Marco({ titulo, sub, children }: { titulo: string; sub?: React.ReactNode; children: React.ReactNode }) {
  const c = await getConfig();
  return (
    <div className="container-page grid gap-10 py-10 lg:grid-cols-[1fr_440px] lg:items-start lg:gap-16 lg:py-16">
      <aside aria-hidden className="relative hidden overflow-hidden rounded-3xl bg-ink p-10 text-ink-fg lg:block lg:min-h-[520px]">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full opacity-30 blur-2xl" style={{ background: "var(--accent)" }} />
        <div className="absolute inset-0 bg-puntos opacity-40" />
        <div className="relative flex h-full flex-col justify-between gap-16">
          <Marca className="h-10 w-10" invertida />
          <div>
            <div className="flex gap-2"><ChipTipo tipo="ofrezco" /><ChipTipo tipo="busco" /></div>
            <p className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.03em]">Lo que alguien busca, otro lo tiene.</p>
            <p className="mt-4 max-w-sm text-ink-fg/70">{c.descripcion}</p>
          </div>
        </div>
      </aside>
      <div className="mx-auto w-full max-w-md lg:mx-0">
        <h1 className="text-3xl font-semibold tracking-[-0.02em]">{titulo}</h1>
        {sub && <p className="mt-2 text-sm text-muted">{sub}</p>}
        <div className="card mt-6 p-6 sm:p-7">{children}</div>
      </div>
    </div>
  );
}
