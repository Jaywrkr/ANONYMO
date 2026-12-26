"use client";
// El botón que abre el diálogo de imprimir del navegador, para guardar la estrategia en PDF (sistema/232). No sale en el papel.
export function ImprimirDocumento() {
  return <button type="button" onClick={() => window.print()} data-guardar-pdf className="inline-flex min-h-12 items-center bg-[#0E0C0C] px-5 text-[15px] font-medium text-white shadow-[0_10px_30px_-12px_rgba(0,0,0,.5)]">Guardar en PDF</button>;
}
