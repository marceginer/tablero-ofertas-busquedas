/** Isotipo: aviso clasificado con filete y resaltador. */
export default function Marca({ className = "h-8 w-8", invertida = false }: { className?: string; invertida?: boolean }) {
  const papel = invertida ? "var(--ink-fg)" : "var(--fg)";
  const tinta = invertida ? "var(--ink)" : "var(--bg)";
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="3" fill={papel} />
      <rect x="6" y="7" width="20" height="2.6" fill={tinta} />
      <rect x="6" y="13" width="13" height="5" fill="var(--mark)" />
      <rect x="6" y="21" width="20" height="1.4" fill={tinta} opacity=".7" />
      <rect x="6" y="24.5" width="14" height="1.4" fill={tinta} opacity=".7" />
      <circle cx="23.5" cy="15.5" r="2.5" fill="var(--accent)" />
    </svg>
  );
}
