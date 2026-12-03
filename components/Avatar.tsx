import { iniciales } from "@/lib/formato";

const PALETA = ["verde", "azul", "violeta", "naranja", "rosa", "ambar", "cian", "lima"];

export default function Avatar({ nombre, size = "sm" }: { nombre: string; size?: "sm" | "md" }) {
  let h = 0;
  for (const ch of nombre) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const c = PALETA[h % PALETA.length];
  const dims = size === "md" ? "h-11 w-11 text-sm" : "h-7 w-7 text-[11px]";
  return (
    <span aria-hidden className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${dims}`}
      style={{ background: `var(--r-${c}-bg)`, color: `var(--r-${c})` }}>
      {iniciales(nombre)}
    </span>
  );
}
