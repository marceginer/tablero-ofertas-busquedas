"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-page py-24">
      <p className="font-mono text-sm text-muted">Error</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">Algo salió mal.</h1>
      <p className="mt-2 text-muted">Probá de nuevo. Si persiste, avisá a un administrador.</p>
      <button onClick={reset} className="btn btn-primary mt-6">Reintentar</button>
    </div>
  );
}
