"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { MuestraVariante, type Credito } from "@/components/muestra/MuestraVariante";
import type { MensajeVista, RespuestaVista } from "@/lib/secciones";

export function VistaPrevia() {
  const [d, setD] = useState<{ c: ContenidoMuestra; fotos: string[]; creditos: Credito[]; aviso?: string } | null>(null);
  const [senal, setSenal] = useState<string | null>(null);

  useEffect(() => {
    const f = (e: MessageEvent<MensajeVista>) => {
      if (e.origin !== location.origin || !e.data || typeof e.data !== "object") return;
      if (e.data.tipo === "web") setD({ c: e.data.c as ContenidoMuestra, fotos: e.data.fotos, creditos: e.data.creditos as Credito[], aviso: e.data.aviso });
      if (e.data.tipo === "senalar") setSenal(e.data.id);
    };
    addEventListener("message", f);
    parent.postMessage({ tipo: "lista-vacia" } satisfies RespuestaVista, location.origin);
    return () => removeEventListener("message", f);
  }, []);

  // Después de dibujar, le cuenta al editor qué secciones tiene, en el orden en que se ven.
  useLayoutEffect(() => {
    if (!d) return;
    const secciones = [...document.querySelectorAll<HTMLElement>("[data-sec]")].map((x) => ({ id: x.dataset.sec!, oculta: x.hasAttribute("data-oculta"), nombre: x.dataset.nombre }));
    parent.postMessage({ tipo: "lista", secciones } satisfies RespuestaVista, location.origin);
  }, [d]);

  // Al llegar contenido nuevo, la vista vuelve a su margen izquierdo.
  useEffect(() => { if (scrollX) scrollTo({ left: 0 }); }, [d]);

  // Señalar una sección: se lleva a la vista y se marca con un borde.
  useEffect(() => {
    document.querySelectorAll("[data-senalada]").forEach((x) => x.removeAttribute("data-senalada"));
    if (!senal) return;
    const hijos = [...document.querySelectorAll<HTMLElement>(`[data-sec="${CSS.escape(senal)}"] > *`)];
    hijos.forEach((x) => x.setAttribute("data-senalada", ""));
    // Se mueve solo esta vista: `scrollIntoView` también arrastraba la página de afuera (sistema/243), y en el celular
    // la guía saltaba hasta el marco cada vez que cambiaba de paso.
    // La cabecera de la web va pegada arriba: se deja su alto libre para que no tape el título de la parte (sistema/255).
    const cabecera = document.querySelector<HTMLElement>("[data-cabecera]")?.offsetHeight ?? 0;
    if (hijos[0]) scrollTo({ top: Math.max(0, hijos[0].getBoundingClientRect().top + scrollY - cabecera - 12), left: 0, behavior: "smooth" });
  }, [senal, d]);

  // Tocar una parte de la web la elige en el editor (sistema/148). Los enlaces no se abren dentro de la vista previa.
  useEffect(() => {
    const f = (e: MouseEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("a, button, form")) e.preventDefault();
      const sec = el?.closest<HTMLElement>("[data-sec]")?.dataset.sec;
      if (sec) parent.postMessage({ tipo: "tocada", id: sec } satisfies RespuestaVista, location.origin);
    };
    document.addEventListener("click", f, true);
    return () => document.removeEventListener("click", f, true);
  }, []);

  if (!d) return <p style={{ padding: 24, fontFamily: "system-ui", color: "#777" }}>Cargando la vista previa…</p>;
  return (
    <>
      {/* La vista nunca se corre de lado ni muestra barras gruesas (sistema/255): al editar una lista, la página quedaba corrida. */}
      <style>{`html, body { overflow-x: hidden; max-width: 100%; scrollbar-width: thin; scrollbar-color: rgba(0,0,0,.28) transparent; } html::-webkit-scrollbar { width: 6px; height: 0; } html::-webkit-scrollbar-thumb { background: rgba(0,0,0,.28); border-radius: 6px; } [data-senalada] { outline: 3px solid #378ADD; outline-offset: -3px; } [data-demo] { cursor: default; } [data-sec] > * { cursor: pointer; }`}</style>
      {d.aviso && <p data-aviso-web style={{ background: d.c.paleta.bloque, color: d.c.paleta.sobreBloque }} className="px-4 py-2 text-center text-[14px]">{d.aviso}</p>}
      <MuestraVariante c={d.c} fotos={d.fotos} creditos={d.creditos} enVivo />
    </>
  );
}
