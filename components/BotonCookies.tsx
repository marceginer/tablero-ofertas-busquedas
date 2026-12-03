"use client";
export default function BotonCookies() {
  return (
    <button type="button" className="hover:text-ink-fg" onClick={() => window.dispatchEvent(new Event("abrir-cookies"))}>
      Preferencias de cookies
    </button>
  );
}
