"use client";
import Image from "next/image";
import { useState } from "react";
import { fotoUrl } from "@/components/TarjetaPublicacion";

export default function Galeria({ fotos, titulo }: { fotos: string[]; titulo: string }) {
  const [i, setI] = useState(0);
  if (!fotos.length) return null;
  return (
    <div className="flex flex-col gap-2">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[3px] border border-line bg-subtle">
        <Image src={fotoUrl(fotos[i])} alt={`${titulo} — foto ${i + 1} de ${fotos.length}`} fill priority
          sizes="(min-width:1024px) 640px, 100vw" className="object-contain" />
      </div>
      {fotos.length > 1 && (
        <div className="flex gap-2" role="tablist" aria-label="Fotos">
          {fotos.map((f, n) => (
            <button key={f} role="tab" aria-selected={n === i} aria-label={`Ver foto ${n + 1}`} onClick={() => setI(n)}
              className={`relative h-16 w-16 overflow-hidden rounded-[3px] border ${n === i ? "border-fg ring-1 ring-fg" : "border-line opacity-70 hover:opacity-100"}`}>
              <Image src={fotoUrl(f)} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
