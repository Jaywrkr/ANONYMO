"use client";

// Lo que hace la web en vivo en el navegador (sistema/138): los botones de la plantilla, que en la muestra solo
// explicaban, aquí abren su WhatsApp de verdad; y mide visitas y clics a WhatsApp para su informe del mes.
import { useEffect } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import type { PreguntaAsistente } from "@anonymo/pipeline/src/miweb-html.ts";
import { Asistente } from "@/components/muestra/Asistente";

const medir = (id: string, e: "visita" | "whatsapp" | "llamada" | "pregunta" | "sin-respuesta", q?: string) => {
  try {
    void fetch(`/w/${id}/_registro`, { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify({ e, p: "inicio", r: document.referrer, ...(q ? { q: q.slice(0, 200) } : {}) }), keepalive: true });
  } catch { /* medir nunca rompe la web */ }
};

export function EnVivo({ id, nombre, whatsapp, telefono, activa, c, asistente }: { id: string; nombre: string; whatsapp?: string; telefono?: string; activa: boolean; c?: ContenidoMuestra; asistente?: { preguntas: PreguntaAsistente[]; whatsapp?: string } }) {
  useEffect(() => {
    if (!activa) return;
    const clave = `web-visita-${id}`;
    try { if (sessionStorage.getItem(clave)) return; sessionStorage.setItem(clave, "1"); } catch { /* se cuenta igual */ }
    medir(id, "visita");
  }, [id, activa]);

  useEffect(() => {
    const alTocar = (ev: MouseEvent) => {
      const b = (ev.target as HTMLElement).closest<HTMLElement>("[data-demo]");
      if (!b) return;
      ev.preventDefault();
      if (whatsapp) {
        if (activa) medir(id, "whatsapp");
        // Los módulos (sistema/150) traen su propio mensaje: el turno, el pedido con total o la cotización.
        window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(b.dataset.mensaje || `Hola ${nombre}, vi su web y quisiera agendar.`)}`, "_blank", "noopener");
      } else if (telefono) {
        if (activa) medir(id, "llamada");
        window.location.href = `tel:${telefono.replace(/[^\d+]/g, "")}`;
      }
    };
    document.addEventListener("click", alTocar);
    return () => document.removeEventListener("click", alTocar);
  }, [id, nombre, whatsapp, telefono, activa]);
  // Su asistente (sistema/140): responde con sus respuestas y sus datos; cuenta las preguntas y anota lo que no supo.
  if (!c || !asistente) return null;
  return <Asistente c={c} real={{ preguntas: asistente.preguntas, whatsapp: asistente.whatsapp ?? whatsapp, alPreguntar: () => activa && medir(id, "pregunta"), alNoSaber: (q) => activa && medir(id, "sin-respuesta", q) }} />;
}
