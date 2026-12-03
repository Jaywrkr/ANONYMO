"use client";

// Si una página pública falla (sistema/169): una pantalla tranquila con salida, y el error se anota para revisarlo.
// Aquí sí se puede reintentar: estas páginas solo muestran, no hacen trabajos.
import Link from "next/link";
import { useEffect } from "react";
import { reportarError } from "@/lib/reportar-error";

export default function ErrorPagina({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { reportarError("pagina", error); }, [error]);
  return (
    <main className="mx-auto flex min-h-[70dvh] max-w-[720px] flex-col justify-center gap-6 px-6 py-24">
      <h1 className="font-display text-[36px] leading-[1.2]">esto no cargó bien.</h1>
      <p className="max-w-[46ch] text-[17px] leading-[1.6] text-gris">Fue un problema nuestro, no tuyo. Ya quedó anotado. Prueba otra vez en un momento.</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="min-h-12 bg-tinta px-5 text-[15px] font-medium text-white">Intentar otra vez</button>
        <Link href="/" className="inline-flex min-h-12 items-center border border-tinta px-5 text-[15px] font-medium">Volver al inicio</Link>
      </div>
      {error.digest && <p className="font-mono text-[11px] text-gris">ref. {error.digest}</p>}
    </main>
  );
}
