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

  // Señalar una sección: se lleva a la vista y se marca con un borde.
  useEffect(() => {
    document.querySelectorAll("[data-senalada]").forEach((x) => x.removeAttribute("data-senalada"));
    if (!senal) return;
    const hijos = [...document.querySelectorAll<HTMLElement>(`[data-sec="${CSS.escape(senal)}"] > *`)];
    hijos.forEach((x) => x.setAttribute("data-senalada", ""));
    // Se mueve solo esta vista: `scrollIntoView` también arrastraba la página de afuera (sistema/243), y en el celular
    // la guía saltaba hasta el marco cada vez que cambiaba de paso.
    if (hijos[0]) scrollTo({ top: hijos[0].getBoundingClientRect().top + scrollY, behavior: "smooth" });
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
      <style>{`[data-senalada] { outline: 3px solid #378ADD; outline-offset: -3px; } [data-demo] { cursor: default; } [data-sec] > * { cursor: pointer; }`}</style>
      {d.aviso && <p data-aviso-web style={{ background: d.c.paleta.bloque, color: d.c.paleta.sobreBloque }} className="px-4 py-2 text-center text-[14px]">{d.aviso}</p>}
      <MuestraVariante c={d.c} fotos={d.fotos} creditos={d.creditos} enVivo />
    </>
  );
}
