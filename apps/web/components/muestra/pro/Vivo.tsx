"use client";

// «Abierto ahora · cierra a las 19:00» en la portada (sistema/149): sale de su horario y la hora de Cuenca, y se
// actualiza solo. Solo con su horario real (el de Google o el que puso él): con el de ejemplo no se inventa nada.
// Se calcula en el navegador, así que no sale hasta que la página está lista; el espacio ya está guardado para que nada salte.
import { useEffect, useState, type CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { estadoAhora } from "@anonymo/pipeline/src/prospectos/horario.ts";

export function Vivo({ c, className = "", style, abierto = "#2FB36E", cerrado = "currentColor" }: { c: Pick<ContenidoMuestra, "horario" | "horarioReal">; className?: string; style?: CSSProperties; abierto?: string; cerrado?: string }) {
  const [e, setE] = useState<ReturnType<typeof estadoAhora>>();
  useEffect(() => {
    if (!c.horarioReal) return;
    const f = () => setE(estadoAhora(c.horario));
    f();
    const t = window.setInterval(f, 30_000);
    return () => window.clearInterval(t);
  }, [c.horario, c.horarioReal]);
  if (!c.horarioReal) return null;
  return (
    <p data-vivo={e ? (e.abierto ? "abierto" : "cerrado") : ""} aria-live="polite" className={`inline-flex min-h-[1.6em] items-center gap-2 transition-opacity duration-700 ${e ? "opacity-100" : "opacity-0"} ${className}`} style={style}>
      <span aria-hidden className="relative inline-flex h-2 w-2 shrink-0">
        {e?.abierto && <span className="absolute inset-0 animate-ping rounded-full opacity-60 motion-reduce:animate-none" style={{ background: abierto }} />}
        <span className="relative inline-block h-2 w-2 rounded-full" style={{ background: e?.abierto ? abierto : cerrado, opacity: e?.abierto ? 1 : 0.5 }} />
      </span>
      <span>{e?.texto ?? " "}</span>
    </p>
  );
}
