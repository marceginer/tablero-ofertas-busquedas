/** Isotipo por defecto: dos notas que se cruzan (ofrezco ↔ busco). */
export default function Marca({ className = "h-8 w-8", invertida = false }: { className?: string; invertida?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="9" fill={invertida ? "var(--ink-fg)" : "var(--fg)"} />
      <rect x="6.5" y="7" width="11" height="11" rx="2.5" fill="var(--ofrezco-bg)" transform="rotate(-6 12 12.5)" />
      <rect x="14.5" y="14" width="11" height="11" rx="2.5" fill="var(--accent)" transform="rotate(5 20 19.5)" />
      <circle cx="12" cy="8.2" r="1.5" fill="var(--accent)" />
    </svg>
  );
}
