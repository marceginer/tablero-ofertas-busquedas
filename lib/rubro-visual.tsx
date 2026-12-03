import {
  TreePalm, Car, ShieldCheck, UtensilsCrossed, Ticket, PawPrint, HeartPulse, Package, House, Wrench,
  GraduationCap, Shirt, Laptop, Baby, Dumbbell, Music, Briefcase, Plane, Hammer, Sparkles, ShoppingBag,
  Flower2, Bike, Stethoscope, type LucideIcon,
} from "lucide-react";

export const ICONOS: Record<string, { Icono: LucideIcon; etiqueta: string }> = {
  palmera: { Icono: TreePalm, etiqueta: "Palmera (ocio, turismo)" },
  auto: { Icono: Car, etiqueta: "Auto" },
  escudo: { Icono: ShieldCheck, etiqueta: "Escudo (seguros)" },
  cubiertos: { Icono: UtensilsCrossed, etiqueta: "Cubiertos (gastronomía)" },
  entrada: { Icono: Ticket, etiqueta: "Entrada (espectáculos)" },
  huella: { Icono: PawPrint, etiqueta: "Huella (mascotas)" },
  salud: { Icono: HeartPulse, etiqueta: "Corazón (salud)" },
  estetoscopio: { Icono: Stethoscope, etiqueta: "Estetoscopio" },
  casa: { Icono: House, etiqueta: "Casa (inmuebles)" },
  herramienta: { Icono: Wrench, etiqueta: "Llave (servicios)" },
  martillo: { Icono: Hammer, etiqueta: "Martillo (oficios)" },
  educacion: { Icono: GraduationCap, etiqueta: "Birrete (educación)" },
  ropa: { Icono: Shirt, etiqueta: "Remera (ropa)" },
  tecnologia: { Icono: Laptop, etiqueta: "Notebook (tecnología)" },
  bebe: { Icono: Baby, etiqueta: "Bebé" },
  deporte: { Icono: Dumbbell, etiqueta: "Pesa (deporte)" },
  bici: { Icono: Bike, etiqueta: "Bicicleta" },
  musica: { Icono: Music, etiqueta: "Música" },
  trabajo: { Icono: Briefcase, etiqueta: "Maletín (empleo)" },
  viajes: { Icono: Plane, etiqueta: "Avión (viajes)" },
  belleza: { Icono: Sparkles, etiqueta: "Brillo (belleza)" },
  compras: { Icono: ShoppingBag, etiqueta: "Bolsa (compras)" },
  jardin: { Icono: Flower2, etiqueta: "Flor (jardín)" },
  paquete: { Icono: Package, etiqueta: "Paquete (otros)" },
};

export const COLORES = ["verde", "azul", "violeta", "naranja", "rosa", "ambar", "cian", "rojo", "lima", "gris"] as const;
export type ColorRubro = (typeof COLORES)[number];

export const estiloRubro = (color?: string | null) => {
  const c = COLORES.includes(color as ColorRubro) ? color : "gris";
  return { color: `var(--r-${c})`, background: `var(--r-${c}-bg)` } as React.CSSProperties;
};

export function IconoRubro({ icono, className = "h-5 w-5", strokeWidth = 1.8 }: { icono?: string | null; className?: string; strokeWidth?: number }) {
  const { Icono } = ICONOS[icono ?? ""] ?? ICONOS.paquete;
  return <Icono className={className} strokeWidth={strokeWidth} aria-hidden />;
}

/** Círculo/insignia con el ícono del rubro en su color. */
export function InsigniaRubro({ icono, color, size = "md" }: { icono?: string | null; color?: string | null; size?: "sm" | "md" | "lg" }) {
  const dims = size === "sm" ? "h-7 w-7" : size === "lg" ? "h-14 w-14" : "h-10 w-10";
  const ic = size === "sm" ? "h-3.5 w-3.5" : size === "lg" ? "h-7 w-7" : "h-5 w-5";
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full ${dims}`} style={estiloRubro(color)}>
      <IconoRubro icono={icono} className={ic} />
    </span>
  );
}
