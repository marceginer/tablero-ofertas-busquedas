import { ImageResponse } from "next/og";
import { createClient } from "@supabase/supabase-js";

export const alt = "Tablero de ofertas y búsquedas";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 3600;

export default async function OG() {
  let titulo = "Tablero de Ofertas y Búsquedas";
  let desc = "Conectamos a quienes ofrecen con quienes buscan.";
  try {
    const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
    const { data } = await sb.from("site_config").select("titulo, descripcion").eq("id", 1).single();
    if (data) ({ titulo, descripcion: desc } = data as any);
  } catch {}
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#0a0a0a", color: "#ededed",
        backgroundImage: "linear-gradient(#1f1f1f 1px, transparent 1px), linear-gradient(90deg, #1f1f1f 1px, transparent 1px)", backgroundSize: "60px 60px" }}>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ display: "flex", padding: "6px 14px", borderRadius: 4, background: "#0d2a22", color: "#4fd1a5", fontSize: 24, letterSpacing: 3 }}>OFREZCO</div>
          <div style={{ display: "flex", padding: "6px 14px", borderRadius: 4, background: "#221a36", color: "#b794ff", fontSize: 24, letterSpacing: 3 }}>BUSCO</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: -3, lineHeight: 1.05 }}>{titulo}</div>
          <div style={{ fontSize: 32, color: "#a1a1a1", marginTop: 20 }}>{desc}</div>
        </div>
      </div>
    ),
    size,
  );
}
