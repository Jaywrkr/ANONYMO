"use client";
// Avisa que el negocio abrió el adelanto de su estrategia y cuándo toca «Quiero la estrategia completa» (sistema/233).
// Usa la misma ruta que la muestra: no cuenta a Jay ni a Luna con sesión, ni a los robots, ni la vista previa de WhatsApp.
import { useEffect } from "react";

export function VistoAdelanto({ id }: { id: string }) {
  useEffect(() => {
    const marcar = (accion: string) => fetch(`/m/${id}/vista`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ accion }), keepalive: true }).catch(() => undefined);
    let dentroDeMarco = false;
    try { dentroDeMarco = window.self !== window.top; } catch { dentroDeMarco = true; }
    if (dentroDeMarco) return;
    void marcar("adelanto");
    const clic = (e: MouseEvent) => { if ((e.target as HTMLElement | null)?.closest?.("[data-quiero-estrategia]")) void marcar("quiere-estrategia"); };
    document.addEventListener("click", clic);
    return () => document.removeEventListener("click", clic);
  }, [id]);
  return null;
}
