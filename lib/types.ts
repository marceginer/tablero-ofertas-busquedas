export type TipoAtributo = "texto" | "numero" | "booleano" | "lista" | "fecha" | "hora";
export type Estado = "disponible" | "reservado" | "bloqueado" | "vendido" | "no_disponible";
export type TipoPublicacion = "ofrezco" | "busco";

export interface SiteConfig {
  titulo: string;
  descripcion: string;
  titular: string;
  pais: string;
  moneda_defecto: string;
  email_contacto: string | null;
  logo_url: string | null;
  ga_id: string | null;
}

export interface Atributo {
  id: number;
  codigo: string;
  etiqueta: string;
  tipo: TipoAtributo;
  opciones: string[] | null;
  unidad: string | null;
  ayuda: string | null;
}

export interface RubroConAtributos {
  id: number;
  nombre: string;
  icono: string;
  color: string;
  campos: Record<string, string>;
  activo: boolean;
  atributos: (Atributo & { modo: "obligatorio" | "opcional"; orden: number })[];
}

export const ESTADOS: { valor: Estado; etiqueta: string }[] = [
  { valor: "disponible", etiqueta: "Disponible" },
  { valor: "reservado", etiqueta: "Reservado" },
  { valor: "bloqueado", etiqueta: "Bloqueado" },
  { valor: "vendido", etiqueta: "Vendido / Concretado" },
  { valor: "no_disponible", etiqueta: "No disponible" },
];

export const MONEDAS = ["ARS", "USD", "EUR", "UYU", "CLP", "PYG", "BRL", "MXN", "COP", "PEN"];
