"use client";
// El movimiento de las plantillas pro (sistema/132), en un solo componente para que las plantillas sigan siendo del servidor:
// - [data-rev]: entra cuando se ve (pone data-visto="1"; el estilo de cada plantilla decide cómo).
// - [data-progreso]: recibe --p de 0 a 1 según cuánto se ha recorrido (líneas que se dibujan, palabras que se encienden).
// - [data-cuenta="4.9"]: el número sube cuando se ve.
// - [data-cabecera]: recibe data-bajo="1" al bajar un poco (la cabecera cambia de fondo).
// Con «menos movimiento» todo aparece quieto y completo.
import { useEffect } from "react";

export function Movimiento() {
  useEffect(() => {
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const raiz = document.querySelector("[data-muestra]") ?? document.body;
    const revs = [...raiz.querySelectorAll<HTMLElement>("[data-rev]")];
    const cuentas = [...raiz.querySelectorAll<HTMLElement>("[data-cuenta]")];
    const progresos = [...raiz.querySelectorAll<HTMLElement>("[data-progreso]")];
    const cabeceras = [...raiz.querySelectorAll<HTMLElement>("[data-cabecera]")];

    const contar = (el: HTMLElement) => {
      const fin = Number(el.dataset.cuenta);
      const dec = (el.dataset.cuenta ?? "").includes(".") ? 1 : 0;
      const fmt = (n: number) => n.toLocaleString("es-EC", { minimumFractionDigits: dec, maximumFractionDigits: dec });
      if (quieto || !Number.isFinite(fin)) { el.textContent = fmt(fin); return; }
      const t0 = performance.now();
      const paso = (t: number) => {
        const k = Math.min(1, (t - t0) / 1400);
        el.textContent = fmt(fin * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    };

    if (quieto) {
      revs.forEach((el) => (el.dataset.visto = "1"));
      cuentas.forEach(contar);
      progresos.forEach((el) => el.style.setProperty("--p", "1"));
      return;
    }

    // Lo que ya está a la vista no se esconde; el resto espera a que se vea. Sin JavaScript, todo se ve.
    for (const el of revs) if (el.getBoundingClientRect().top < innerHeight * 0.9) el.dataset.visto = "1";
    raiz.setAttribute("data-mov", "1");
    const obs = new IntersectionObserver((xs) => {
      for (const x of xs) {
        if (!x.isIntersecting) continue;
        const el = x.target as HTMLElement;
        if (el.dataset.cuenta !== undefined) contar(el);
        else el.dataset.visto = "1";
        obs.unobserve(el);
      }
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    revs.forEach((el) => obs.observe(el));
    cuentas.forEach((el) => obs.observe(el));

    let pedido = 0;
    const medir = () => {
      pedido = 0;
      const alto = innerHeight;
      for (const el of progresos) {
        const r = el.getBoundingClientRect();
        // 0 cuando su borde de arriba entra por abajo; 1 cuando su borde de abajo pasa por el 60 % de la pantalla.
        const p = (alto - r.top) / (r.height + alto * 0.4);
        el.style.setProperty("--p", String(Math.max(0, Math.min(1, p))));
      }
      const bajo = scrollY > 40 ? "1" : "0";
      cabeceras.forEach((el) => (el.dataset.bajo = bajo));
    };
    const alMover = () => { if (!pedido) pedido = requestAnimationFrame(medir); };
    medir();
    addEventListener("scroll", alMover, { passive: true });
    addEventListener("resize", alMover);
    return () => { obs.disconnect(); removeEventListener("scroll", alMover); removeEventListener("resize", alMover); if (pedido) cancelAnimationFrame(pedido); };
  }, []);
  return null;
}
