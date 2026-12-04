export type ModoCampo = "obligatorio" | "opcional" | "no";
export type CampoGeneral = "precio" | "fecha_desde" | "fecha_hasta" | "ciudad" | "barrio" | "fotos";

export const CAMPOS_GENERALES: { codigo: CampoGeneral; etiqueta: string; ayuda: string }[] = [
  { codigo: "precio", etiqueta: "Precio", ayuda: "Importe o «A convenir». En «Busco» nunca es obligatorio." },
  { codigo: "fecha_desde", etiqueta: "Fecha desde", ayuda: "Inicio de disponibilidad." },
  { codigo: "fecha_hasta", etiqueta: "Fecha hasta", ayuda: "Pasada esta fecha el aviso figura como «Vencido»." },
  { codigo: "ciudad", etiqueta: "Ciudad", ayuda: "En «Busco» nunca es obligatoria." },
  { codigo: "barrio", etiqueta: "Barrio", ayuda: "En «Busco» nunca es obligatorio." },
  { codigo: "fotos", etiqueta: "Fotos", ayuda: "Obligatorio = al menos 1 foto (máximo 5)." },
];

export const CAMPOS_DEFECTO: Record<CampoGeneral, ModoCampo> = {
  precio: "obligatorio", fecha_desde: "opcional", fecha_hasta: "opcional", ciudad: "obligatorio", barrio: "opcional", fotos: "opcional",
};

const RELAJADOS_EN_BUSCO: CampoGeneral[] = ["precio", "ciudad", "barrio"];

/** Modo efectivo de un campo general para un rubro y tipo de publicación. */
export function modoCampo(campos: Partial<Record<string, string>> | null | undefined, campo: CampoGeneral, tipo: "ofrezco" | "busco"): ModoCampo {
  const m = (campos?.[campo] as ModoCampo) ?? CAMPOS_DEFECTO[campo];
  if (m === "obligatorio" && tipo === "busco" && RELAJADOS_EN_BUSCO.includes(campo)) return "opcional";
  return m;
}
