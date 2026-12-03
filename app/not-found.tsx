import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-start py-24">
      <p className="font-mono text-sm text-muted">Error 404</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-[-0.03em]">Esto no está en el tablero.</h1>
      <p className="mt-3 max-w-md text-muted">La página no existe o la publicación fue eliminada por quien la publicó.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="btn btn-primary">Ir al tablero</Link>
        <Link href="/ayuda" className="btn">Ayuda</Link>
      </div>
    </div>
  );
}
