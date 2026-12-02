"use client";
// Mira si su web cambió en otro lado (sistema/156): cada 8 s con la pestaña a la vista, y al volver a ella.
// Si cambió, refresca la página sin recargar la app; quien tenga cambios sin publicar no los pierde (el editor decide).
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export function AlPublicar({ id, t, v }: { id: string; t?: string; v: string }) {
  const router = useRouter();
  const ultima = useRef(v);
  useEffect(() => { ultima.current = v; }, [v]);
  useEffect(() => {
    let vivo = true;
    const mirar = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const r = await fetch(`/api/version-web?id=${encodeURIComponent(id)}${t ? `&t=${encodeURIComponent(t)}` : ""}`, { cache: "no-store" });
        if (!r.ok) return;
        const { v: nueva } = (await r.json()) as { v: string };
        if (vivo && nueva && nueva !== ultima.current) { ultima.current = nueva; router.refresh(); }
      } catch { /* sin red: se vuelve a mirar en el siguiente turno */ }
    };
    const reloj = setInterval(mirar, 8000);
    addEventListener("focus", mirar);
    document.addEventListener("visibilitychange", mirar);
    return () => { vivo = false; clearInterval(reloj); removeEventListener("focus", mirar); document.removeEventListener("visibilitychange", mirar); };
  }, [id, t, router]);
  return null;
}
