export default function Mensaje({ error, ok }: { error?: string | null; ok?: string | null }) {
  return (
    <div aria-live="polite" className="empty:hidden">
      {error && <p className="alert alert-error">{error}</p>}
      {ok && <p className="alert alert-ok">{ok}</p>}
    </div>
  );
}
