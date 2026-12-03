export const REGLAS_PASSWORD = [
  { texto: "Al menos 8 caracteres", ok: (pw: string) => pw.length >= 8 },
  { texto: "Una letra mayúscula", ok: (pw: string) => /[A-ZÁÉÍÓÚÑÜ]/.test(pw) },
  { texto: "Una letra minúscula", ok: (pw: string) => /[a-záéíóúñü]/.test(pw) },
  { texto: "Un número", ok: (pw: string) => /\d/.test(pw) },
];
