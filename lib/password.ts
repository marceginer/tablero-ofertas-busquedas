import { createHash } from "crypto";

/** Requisitos (NIST SP 800-63B): 10–72 caracteres y que no figure en filtraciones conocidas. */
export async function validarPassword(pw: string, email?: string): Promise<string | null> {
  if (pw.length < 10) return "La contraseña debe tener al menos 10 caracteres.";
  if (pw.length > 72) return "La contraseña puede tener hasta 72 caracteres.";
  if (!/[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(pw) || !/\d/.test(pw)) return "La contraseña debe incluir letras y números.";
  if (email && pw.toLowerCase().includes(email.split("@")[0].toLowerCase()))
    return "La contraseña no puede contener tu email.";
  try {
    // HaveIBeenPwned con k-anonimato: solo se envían 5 caracteres del hash.
    const sha1 = createHash("sha1").update(pw).digest("hex").toUpperCase();
    const res = await fetch(`https://api.pwnedpasswords.com/range/${sha1.slice(0, 5)}`, {
      headers: { "Add-Padding": "true" },
      signal: AbortSignal.timeout(3000),
    });
    if (res.ok) {
      const texto = await res.text();
      const sufijo = sha1.slice(5);
      if (texto.split("\n").some((l) => l.startsWith(sufijo) && !l.endsWith(":0")))
        return "Esa contraseña apareció en filtraciones de datos. Elegí otra.";
    }
  } catch {
    // Si el servicio no responde, no bloqueamos el registro.
  }
  return null;
}
