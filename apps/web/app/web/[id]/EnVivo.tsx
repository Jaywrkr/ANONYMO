"use client";

// Lo que hace la web en vivo en el navegador (sistema/138): los botones de la plantilla, que en la muestra solo
// explicaban, aquí abren su WhatsApp de verdad; y mide visitas y clics a WhatsApp para su informe del mes.
import { useEffect } from "react";

const medir = (id: string, e: "visita" | "whatsapp" | "llamada") => {
  try {
    void fetch(`/w/${id}/_registro`, { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify({ e, p: "inicio", r: document.referrer }), keepalive: true });
  } catch { /* medir nunca rompe la web */ }
};

export function EnVivo({ id, nombre, whatsapp, telefono, activa }: { id: string; nombre: string; whatsapp?: string; telefono?: string; activa: boolean }) {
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
        window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hola ${nombre}, vi su web y quisiera agendar.`)}`, "_blank", "noopener");
      } else if (telefono) {
        if (activa) medir(id, "llamada");
        window.location.href = `tel:${telefono.replace(/[^\d+]/g, "")}`;
      }
    };
    document.addEventListener("click", alTocar);
    return () => document.removeEventListener("click", alTocar);
  }, [id, nombre, whatsapp, telefono, activa]);
  return null;
}
