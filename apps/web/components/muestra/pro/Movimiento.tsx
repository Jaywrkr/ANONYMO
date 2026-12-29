"use client";
// El movimiento de las plantillas pro (sistema/132), en un solo componente para que las plantillas sigan siendo del servidor:
// - [data-rev]: entra cuando se ve (pone data-visto="1"; el estilo de cada plantilla decide cómo).
// - [data-progreso]: recibe --p de 0 a 1 según cuánto se ha recorrido (líneas que se dibujan, palabras que se encienden).
// - [data-cuenta="4.9"]: el número sube cuando se ve.
// - [data-cabecera]: recibe data-bajo="1" al bajar un poco (la cabecera cambia de fondo).
// - [data-progreso="salida"]: --p de 0 a 1 mientras la sección se va por arriba (la portada).
// - [data-progreso="fijo"]: --p según lo recorrido mientras la sección está fija (galería que se desliza de lado).
// - [data-paralaje="0.12"]: se mueve más lento que la página.
// - [data-iman]: en escritorio, el botón se acerca al cursor.
// - [data-foco]: en escritorio recibe --mx y --my (dónde está el cursor), para una luz que lo sigue.
// - [data-inclina]: en escritorio se inclina en 3D hacia el cursor.
// - En escritorio, el scroll es suave (Lenis).
// Con «menos movimiento» todo aparece quieto y completo.
import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

export function Movimiento() {
  useEffect(() => {
    // En la vista previa del editor (sistema/255) nada espera a aparecer: quien edita ve la parte completa al instante.
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches || location.pathname.startsWith("/web/vista-previa");
    const raiz = document.querySelector("[data-muestra]") ?? document.body;
    const revs = [...raiz.querySelectorAll<HTMLElement>("[data-rev]")];
    const cuentas = [...raiz.querySelectorAll<HTMLElement>("[data-cuenta]")];
    const progresos = [...raiz.querySelectorAll<HTMLElement>("[data-progreso]")];
    const cabeceras = [...raiz.querySelectorAll<HTMLElement>("[data-cabecera]")];
    const paralajes = [...raiz.querySelectorAll<HTMLElement>("[data-paralaje]")];
    const imanes = [...raiz.querySelectorAll<HTMLElement>("[data-iman]")];
    const fino = matchMedia("(pointer: fine)").matches;

    const contar = (el: HTMLElement) => {
      const fin = Number(el.dataset.cuenta);
      const dec = (el.dataset.cuenta ?? "").includes(".") ? 1 : 0;
      const fmt = (n: number) => n.toLocaleString("es-EC", { minimumFractionDigits: dec, maximumFractionDigits: dec });
      // Una nota de Google (4,9) no cuenta desde cero (sistema/207): a mitad de camino se leía «4,4» y parecía otra nota.
      if (quieto || !Number.isFinite(fin) || (dec && fin <= 5)) { el.textContent = fmt(fin); return; }
      const t0 = performance.now();
      const paso = (t: number) => {
        const k = Math.min(1, (t - t0) / 1400);
        el.textContent = fmt(fin * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    };

    // La cabecera cambia de fondo al bajar también con «reducir movimiento» (sistema/203): no es animación, es lectura.
    // Antes salía antes del return de abajo y con esa opción el menú quedaba transparente sobre el contenido.
    const marcarCabecera = () => { const bajo = scrollY > 40 ? "1" : "0"; cabeceras.forEach((el) => (el.dataset.bajo = bajo)); };
    marcarCabecera();

    if (quieto) {
      revs.forEach((el) => (el.dataset.visto = "1"));
      cuentas.forEach(contar);
      progresos.forEach((el) => el.style.setProperty("--p", "1"));
      addEventListener("scroll", marcarCabecera, { passive: true });
      return () => removeEventListener("scroll", marcarCabecera);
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
    }, { threshold: 0.01, rootMargin: "0px 0px -10% 0px" });
    revs.forEach((el) => obs.observe(el));
    cuentas.forEach((el) => obs.observe(el));

    let pedido = 0;
    const medir = () => {
      pedido = 0;
      const alto = innerHeight;
      for (const el of progresos) {
        const r = el.getBoundingClientRect();
        if (el.dataset.progreso === "salida") { el.style.setProperty("--p", String(Math.max(0, Math.min(1, -r.top / Math.max(1, r.height * 0.8))))); continue; }
        if (el.dataset.progreso === "fijo") { el.style.setProperty("--p", String(Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - alto))))); continue; }
        // 0 cuando su borde de arriba entra por abajo; 1 cuando su borde de abajo pasa por el 60 % de la pantalla.
        const p = (alto - r.top) / (r.height + alto * 0.4);
        el.style.setProperty("--p", String(Math.max(0, Math.min(1, p))));
      }
      for (const el of paralajes) {
        const r = el.getBoundingClientRect();
        const centro = r.top + r.height / 2 - alto / 2;
        el.style.transform = `translate3d(0, ${(-centro * Number(el.dataset.paralaje || 0.1)).toFixed(1)}px, 0)`;
      }
      marcarCabecera();
    };
    const alMover = () => { if (!pedido) pedido = requestAnimationFrame(medir); };
    medir();
    addEventListener("scroll", alMover, { passive: true });
    addEventListener("resize", alMover);

    // Scroll suave solo con mouse o trackpad: en el celular el dedo ya es suave y no hay que tocarlo.
    let lenis: Lenis | undefined, cuadro = 0;
    if (fino) {
      lenis = new Lenis({ lerp: 0.09, anchors: true });
      const bucle = (t: number) => { lenis!.raf(t); cuadro = requestAnimationFrame(bucle); };
      cuadro = requestAnimationFrame(bucle);
    }

    // Los botones principales se acercan un poco al cursor.
    const quitar: (() => void)[] = [];
    if (fino) for (const el of raiz.querySelectorAll<HTMLElement>("[data-foco]")) {
      const mover = (e: PointerEvent) => { const r = el.getBoundingClientRect(); el.style.setProperty("--mx", `${e.clientX - r.left}px`); el.style.setProperty("--my", `${e.clientY - r.top}px`); };
      el.addEventListener("pointermove", mover);
      quitar.push(() => el.removeEventListener("pointermove", mover));
    }
    if (fino) for (const el of raiz.querySelectorAll<HTMLElement>("[data-inclina]")) {
      const mover = (e: PointerEvent) => { const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; el.style.transform = `perspective(900px) rotateY(${(x * 10).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg)`; };
      const soltar = () => { el.style.transform = ""; };
      el.style.transition = "transform .6s cubic-bezier(.16,1,.3,1)";
      el.addEventListener("pointermove", mover); el.addEventListener("pointerleave", soltar);
      quitar.push(() => { el.removeEventListener("pointermove", mover); el.removeEventListener("pointerleave", soltar); });
    }
    if (fino) for (const el of imanes) {
      const mover = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate3d(${((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1)}px, ${((e.clientY - r.top - r.height / 2) * 0.32).toFixed(1)}px, 0)`;
      };
      const soltar = () => { el.style.transform = ""; };
      el.style.transition = "transform .45s cubic-bezier(.16,1,.3,1)";
      el.addEventListener("pointermove", mover);
      el.addEventListener("pointerleave", soltar);
      quitar.push(() => { el.removeEventListener("pointermove", mover); el.removeEventListener("pointerleave", soltar); });
    }
    return () => {
      obs.disconnect(); removeEventListener("scroll", alMover); removeEventListener("resize", alMover);
      if (pedido) cancelAnimationFrame(pedido);
      if (cuadro) cancelAnimationFrame(cuadro);
      lenis?.destroy(); quitar.forEach((q) => q());
    };
  }, []);
  return null;
}
