import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const nextParam = searchParams.get("next") ?? "/";
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/";
  const esRecuperacion = next === "/nueva-clave" || searchParams.get("type") === "recovery";

  // Supabase informa errores de verificación (enlace vencido o ya usado) en la query.
  if (searchParams.get("error") || searchParams.get("error_description")) {
    return NextResponse.redirect(`${origin}${esRecuperacion ? "/recuperar" : "/ingresar"}?error=enlace`);
  }

  const supabase = await createClient();
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  let ok = false;
  if (tokenHash && type) ok = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;
  else if (code) ok = !(await supabase.auth.exchangeCodeForSession(code)).error;

  if (ok) {
    // La URL destino lleva su propia query: así Netlify no le agrega la original (con el token).
    const destino = new URL(next, origin);
    destino.searchParams.set("ok", "1");
    return NextResponse.redirect(destino);
  }
  // Sin sesión: el enlace se abrió en otro navegador/dispositivo. Supabase ya confirmó el email
  // antes de redirigir, así que se pide ingresar con la contraseña. Para recuperación hace falta sesión.
  if (esRecuperacion) return NextResponse.redirect(`${origin}/recuperar?error=dispositivo`);
  return NextResponse.redirect(`${origin}/ingresar?verificado=1`);
}
