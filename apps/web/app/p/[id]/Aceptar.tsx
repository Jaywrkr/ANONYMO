"use client";

// Lo que hace la propuesta en el navegador del negocio (sistema/80): avisa que la abrió y deja «Aceptar».
// Al aceptar se anota, suena el celular de Jay y se abre el WhatsApp de Unmake con el mensaje listo.
import { useEffect, useState } from "react";

export function Aceptar({ id, nombre, numero, yaAcepto }: { id: string; nombre: string; numero?: string; yaAcepto: boolean }) {
  const [estado, setEstado] = useState<"" | "enviando" | "listo">(yaAcepto ? "listo" : "");

  useEffect(() => {
    const clave = `propuesta-vista-${id}`;
    try { if (sessionStorage.getItem(clave)) return; sessionStorage.setItem(clave, "1"); } catch { /* se cuenta igual */ }
    void fetch(`/p/${id}/registro`, { method: "POST", headers: { "content-type": "application/json" }, body: "{}", keepalive: true }).catch(() => {});
  }, [id]);

  const wa = numero ? `https://wa.me/${numero}?text=${encodeURIComponent(`Hola, acepto la propuesta de web para ${nombre}. ¿Cómo hacemos el primer pago?`)}` : undefined;

  async function aceptar() {
    if (estado) return;
    setEstado("enviando");
    await fetch(`/p/${id}/registro`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ accion: "acepto" }), keepalive: true }).catch(() => {});
    setEstado("listo");
    if (wa) window.location.href = wa;
  }

  return (
    <aside aria-label="Aceptar la propuesta" className="fixed inset-x-0 bottom-0 z-40 border-t border-[#F4EFE9]/15 bg-[#0E0C0C]/95 px-6 py-4 pb-[max(16px,env(safe-area-inset-bottom))] text-[#F4EFE9] backdrop-blur md:px-10">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3">
      {estado === "listo" ? (
        <>
          <p role="status" className="min-w-0 flex-1 text-[14px] leading-snug"><span className="font-medium">¡Gracias! Propuesta aceptada.</span> <span className="text-[#F4EFE9]/70">Te escribimos hoy para el primer pago y empezamos.</span></p>
          {wa && <a href={wa} className="inline-flex min-h-12 items-center bg-[#F0602A] px-6 text-[15px] font-medium text-[#0E0C0C]">Escribirnos ahora</a>}
        </>
      ) : (
        <>
          <p className="min-w-0 flex-1 text-[14px] leading-snug text-[#F4EFE9]/70"><span className="font-medium text-[#F4EFE9]">¿Empezamos?</span> Primer pago: <span className="whitespace-nowrap">50 %</span>, al aceptar.</p>
          <button type="button" onClick={aceptar} disabled={!!estado} className="min-h-12 bg-[#F0602A] px-6 text-[15px] font-medium text-[#0E0C0C] disabled:opacity-60">
            {estado === "enviando" ? "Aceptando…" : "Aceptar propuesta"}
          </button>
        </>
      )}
      </div>
    </aside>
  );
}
