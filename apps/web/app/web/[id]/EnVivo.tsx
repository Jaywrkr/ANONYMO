"use client";

// Lo que hace la web en vivo en el navegador (sistema/138): los botones de la plantilla, que en la muestra solo
// explicaban, aquí abren su WhatsApp de verdad; y mide visitas y clics a WhatsApp para su informe del mes.
import { useEffect } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import type { PreguntaAsistente } from "@anonymo/pipeline/src/miweb-html.ts";
import { Asistente } from "@/components/muestra/Asistente";
import { EVENTO_OCUPADOS, EVENTO_RESERVADA, EVENTO_TURNO_FALLO } from "@/components/muestra/pro/Modulos";

const medir = (id: string, e: "visita" | "whatsapp" | "llamada" | "pregunta" | "sin-respuesta", q?: string) => {
  try {
    void fetch(`/w/${id}/_registro`, { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify({ e, p: "inicio", r: document.referrer, ...(q ? { q: q.slice(0, 200) } : {}) }), keepalive: true });
  } catch { /* medir nunca rompe la web */ }
};

export function EnVivo({ id, nombre, whatsapp, telefono, activa, c, asistente }: { id: string; nombre: string; whatsapp?: string; telefono?: string; activa: boolean; c?: ContenidoMuestra; asistente?: { preguntas: PreguntaAsistente[]; whatsapp?: string } }) {
  useEffect(() => {
    if (!activa) return;
    // Dentro de otra página (la vista previa de su panel, sistema/172) no es una visita de verdad: no se cuenta.
    try { if (window.top !== window.self) return; } catch { return; }
    const clave = `web-visita-${id}`;
    try { if (sessionStorage.getItem(clave)) return; sessionStorage.setItem(clave, "1"); } catch { /* se cuenta igual */ }
    medir(id, "visita");
  }, [id, activa]);

  // El módulo de reservas necesita saber de qué web es para cancelar o anotar en espera (sistema/247).
  useEffect(() => { (window as unknown as { __webUnmake?: string }).__webUnmake = id; }, [id]);
  // Turnos bloqueados (sistema/151): trae las horas ya tomadas y se las pasa al módulo de turnos.
  useEffect(() => {
    if (!document.querySelector("[data-modulo=turnos][data-bloquea]")) return;
    void fetch(`/w/${id}/_turnos`, { cache: "no-store" }).then((r) => r.json()).then((j: { ocupados?: Record<string, [number, number][]> }) => {
      (window as unknown as { __ocupados?: unknown }).__ocupados = j.ocupados ?? {};
      dispatchEvent(new CustomEvent(EVENTO_OCUPADOS, { detail: j.ocupados ?? {} }));
    }).catch(() => undefined);
  }, [id]);

  useEffect(() => {
    // Un contacto por visita (sistema/255): quien toca WhatsApp cinco veces es una persona, no cinco clientes.
    const contacto = (e: "whatsapp" | "llamada") => {
      if (!activa) return;
      try { if (window.top !== window.self) return; } catch { return; }
      const clave = `web-contacto-${id}`;
      try { if (sessionStorage.getItem(clave)) return; sessionStorage.setItem(clave, "1"); } catch { /* se cuenta igual */ }
      medir(id, e);
    };
    const alTocar = (ev: MouseEvent) => {
      const b = (ev.target as HTMLElement).closest<HTMLElement>("[data-demo]");
      if (!b) return;
      ev.preventDefault();
      // Una reserva se separa y se confirma aquí mismo, en la web (sistema/255): no se manda a nadie a WhatsApp sin
      // decirle antes que su lugar quedó hecho. Avisar por WhatsApp queda a un toque, en la confirmación.
      if (b.dataset.turno) {
        if (b.dataset.enviando) return;
        b.dataset.enviando = "1";
        void fetch(`/w/${id}/_turno`, { method: "POST", headers: { "content-type": "text/plain" }, body: b.dataset.turno }).then(async (r) => {
          const j = (await r.json().catch(() => ({}))) as { error?: string; ocupados?: Record<string, [number, number][]>; reserva?: { id: string; llave?: string } };
          if (j.ocupados) { (window as unknown as { __ocupados?: unknown }).__ocupados = j.ocupados; dispatchEvent(new CustomEvent(EVENTO_OCUPADOS, { detail: j.ocupados })); }
          if (!r.ok || !j.reserva?.llave) { dispatchEvent(new CustomEvent(EVENTO_TURNO_FALLO, { detail: j.error ?? "No se pudo separar tu lugar. Inténtalo otra vez." })); return; }
          dispatchEvent(new CustomEvent(EVENTO_RESERVADA, { detail: { ...j.reserva, pedido: b.dataset.turno, mensaje: b.dataset.mensaje ?? "" } }));
          contacto("whatsapp");
        }).catch(() => dispatchEvent(new CustomEvent(EVENTO_TURNO_FALLO, { detail: "No hay conexión. Inténtalo otra vez." }))).finally(() => { delete b.dataset.enviando; });
        return;
      }
      // Un botón general («Reservar», «Pedir», «Cotizar») lleva a la parte de la web que hace eso, si la tiene (sistema/255):
      // antes abría WhatsApp y la persona no entendía dónde se reservaba. Los que dicen «WhatsApp» sí van a WhatsApp.
      if (!b.closest("[data-modulo]") && b.dataset.directo === undefined && !/whatsapp/i.test(b.textContent ?? "")) {
        const destino = document.querySelector<HTMLElement>("[data-modulo=turnos]") ?? document.querySelector<HTMLElement>("[data-modulo=catalogo]") ?? document.querySelector<HTMLElement>("[data-modulo=cotizador]");
        if (destino) { destino.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
      }
      if (whatsapp) {
        contacto("whatsapp");
        // Los módulos (sistema/150) traen su propio mensaje: el turno, el pedido con total o la cotización.
        window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(b.dataset.mensaje || `Hola ${nombre}, vi su web y quisiera agendar.`)}`, "_blank", "noopener");
      } else if (telefono) {
        contacto("llamada");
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
