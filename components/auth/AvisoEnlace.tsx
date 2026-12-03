"use client";
import { useEffect, useState } from "react";

/** Muestra el resultado de un enlace de email. Los errores en el #fragmento solo se ven en el navegador. */
export default function AvisoEnlace({ inicial }: { inicial: "verificado" | "enlace" | "dispositivo" | null }) {
  const [estado, setEstado] = useState(inicial);
  useEffect(() => {
    const h = new URLSearchParams(window.location.hash.slice(1));
    if (h.get("error") || h.get("error_description")) setEstado("enlace");
  }, []);
  if (estado === "verificado")
    return <p className="alert alert-ok" role="status">Tu email quedó confirmado. Ingresá con tu email y contraseña.</p>;
  if (estado === "enlace")
    return <p className="alert alert-error" role="alert">El enlace no es válido, ya se usó o venció. Si ya confirmaste tu email, ingresá normalmente.</p>;
  if (estado === "dispositivo")
    return <p className="alert alert-error" role="alert">Abrí el enlace en el mismo navegador donde lo pediste, o pedí uno nuevo acá.</p>;
  return null;
}
