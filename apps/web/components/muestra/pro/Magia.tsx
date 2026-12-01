"use client";

// La portada viva (sistema/149): lo que hace que la portada responda al dedo en el celular, no solo al mouse.
// Un solo componente para las 16 plantillas (que siguen siendo del servidor); cada una decide cómo se ve con su CSS.
// - [data-toque]: recibe --tx y --ty (de 0 a 1) donde está el dedo o el cursor. Si nadie la toca, se mueven solas,
//   lento, para que la portada se vea viva (una luz que pasea, un degradado que respira).
// - [data-arrastra]: se puede agarrar y mover con el dedo (stickers, polaroids, sellos). Se queda donde lo sueltas.
// - [data-gira]: se gira con el dedo como un disco, y sigue girando un poco al soltarlo.
// - [data-chispas="#F5A524,#E2412B"]: un lienzo con chispas que suben (brasas, polvo, brillo); se acercan al dedo.
// - [data-voltea]: el texto entra como un tablero de aeropuerto, letra por letra.
// Con «menos movimiento» nada se mueve solo: todo queda quieto y completo. Lo que no se ve en pantalla no gasta.
import { useEffect } from "react";

const LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export function Magia() {
  useEffect(() => {
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const raiz = document.querySelector("[data-muestra]") ?? document.body;
    const quitar: (() => void)[] = [];

    // Lo visible: lo que sale de la pantalla deja de animarse.
    const visibles = new WeakSet<Element>();
    const obs = new IntersectionObserver((xs) => xs.forEach((x) => (x.isIntersecting ? visibles.add(x.target) : visibles.delete(x.target))));
    quitar.push(() => obs.disconnect());

    // 1 · Dónde está el dedo o el cursor, y el paseo solo cuando nadie toca.
    const toques = [...raiz.querySelectorAll<HTMLElement>("[data-toque]")];
    for (const el of toques) {
      obs.observe(el);
      el.style.setProperty("--tx", ".5"); el.style.setProperty("--ty", ".4");
      if (quieto) continue;
      let ultimo = 0, x = 0.5, y = 0.4, meta = { x: 0.5, y: 0.4 };
      const poner = (cx: number, cy: number) => {
        const r = el.getBoundingClientRect();
        if (cy < r.top || cy > r.bottom) return;
        meta = { x: Math.max(0, Math.min(1, (cx - r.left) / r.width)), y: Math.max(0, Math.min(1, (cy - r.top) / r.height)) };
        ultimo = performance.now();
      };
      const conPuntero = (e: PointerEvent) => poner(e.clientX, e.clientY);
      const conDedo = (e: TouchEvent) => { const t = e.touches[0]; if (t) poner(t.clientX, t.clientY); };
      addEventListener("pointermove", conPuntero, { passive: true });
      addEventListener("pointerdown", conPuntero, { passive: true });
      addEventListener("touchmove", conDedo, { passive: true });
      let cuadro = 0;
      const t0 = performance.now();
      const bucle = (t: number) => {
        cuadro = requestAnimationFrame(bucle);
        if (!visibles.has(el)) return;
        // Sin tocar por 2,5 s: pasea en una curva lenta, para que la portada nunca quede muerta.
        if (t - ultimo > 2500) { const s = (t - t0) / 1000; meta = { x: 0.5 + 0.32 * Math.sin(s * 0.42), y: 0.42 + 0.22 * Math.sin(s * 0.31 + 1.3) }; }
        x += (meta.x - x) * 0.07; y += (meta.y - y) * 0.07;
        el.style.setProperty("--tx", x.toFixed(4)); el.style.setProperty("--ty", y.toFixed(4));
      };
      cuadro = requestAnimationFrame(bucle);
      quitar.push(() => { cancelAnimationFrame(cuadro); removeEventListener("pointermove", conPuntero); removeEventListener("pointerdown", conPuntero); removeEventListener("touchmove", conDedo); });
    }

    // Una foto dentro de algo que se arrastra o se gira no se arrastra sola como imagen (eso cancelaría el gesto).
    const sinArrastreNativo = (e: DragEvent) => { if ((e.target as HTMLElement)?.closest?.("[data-arrastra], [data-gira]")) e.preventDefault(); };
    addEventListener("dragstart", sinArrastreNativo);
    quitar.push(() => removeEventListener("dragstart", sinArrastreNativo));

    // 2 · Lo que se arrastra con el dedo.
    for (const el of raiz.querySelectorAll<HTMLElement>("[data-arrastra]")) {
      el.style.touchAction = "none";
      el.style.cursor = "grab";
      let dx = 0, dy = 0, desde: { x: number; y: number; dx: number; dy: number } | null = null;
      const giro = Number(el.dataset.arrastra || 0);
      const pintar = (alzado: boolean) => {
        el.style.translate = `${dx}px ${dy}px`;
        el.style.scale = alzado ? "1.06" : "1";
        el.style.rotate = `${giro + (alzado ? Math.max(-8, Math.min(8, dx / 30)) : 0)}deg`;
      };
      const bajar = (e: PointerEvent) => { e.preventDefault(); desde = { x: e.clientX, y: e.clientY, dx, dy }; el.setPointerCapture(e.pointerId); el.style.transition = "scale .2s, rotate .2s"; el.style.cursor = "grabbing"; el.style.zIndex = "40"; pintar(true); };
      const mover = (e: PointerEvent) => { if (!desde) return; dx = desde.dx + e.clientX - desde.x; dy = desde.dy + e.clientY - desde.y; pintar(true); };
      const soltar = () => { if (!desde) return; desde = null; el.style.transition = "scale .5s cubic-bezier(.34,1.56,.64,1), rotate .5s cubic-bezier(.34,1.56,.64,1)"; el.style.cursor = "grab"; pintar(false); };
      el.addEventListener("pointerdown", bajar); el.addEventListener("pointermove", mover);
      el.addEventListener("pointerup", soltar); el.addEventListener("pointercancel", soltar);
      quitar.push(() => { el.removeEventListener("pointerdown", bajar); el.removeEventListener("pointermove", mover); el.removeEventListener("pointerup", soltar); el.removeEventListener("pointercancel", soltar); });
    }

    // 2b · [data-gira]: se gira con el dedo como un disco, con impulso al soltar.
    for (const el of raiz.querySelectorAll<HTMLElement>("[data-gira]")) {
      el.style.touchAction = "none";
      el.style.cursor = "grab";
      let giro = 0, vel = 0, antes: number | null = null, cuadro = 0;
      const angulo = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI; };
      const inercia = () => { vel *= 0.95; giro += vel; el.style.rotate = `${giro}deg`; if (Math.abs(vel) > 0.05) cuadro = requestAnimationFrame(inercia); };
      const bajar = (e: PointerEvent) => { e.preventDefault(); cancelAnimationFrame(cuadro); antes = angulo(e); vel = 0; el.setPointerCapture(e.pointerId); el.style.cursor = "grabbing"; };
      const mover = (e: PointerEvent) => { if (antes === null) return; const a = angulo(e); let d = a - antes; if (d > 180) d -= 360; if (d < -180) d += 360; giro += d; vel = d; antes = a; el.style.rotate = `${giro}deg`; };
      const soltar = () => { if (antes === null) return; antes = null; el.style.cursor = "grab"; if (!quieto) cuadro = requestAnimationFrame(inercia); };
      el.addEventListener("pointerdown", bajar); el.addEventListener("pointermove", mover); el.addEventListener("pointerup", soltar); el.addEventListener("pointercancel", soltar);
      quitar.push(() => { cancelAnimationFrame(cuadro); el.removeEventListener("pointerdown", bajar); el.removeEventListener("pointermove", mover); el.removeEventListener("pointerup", soltar); el.removeEventListener("pointercancel", soltar); });
    }

    // 3 · Chispas que suben.
    if (!quieto) for (const lienzo of raiz.querySelectorAll<HTMLCanvasElement>("canvas[data-chispas]")) {
      const ctx = lienzo.getContext("2d");
      if (!ctx) continue;
      obs.observe(lienzo);
      const colores = (lienzo.dataset.chispas || "#ffffff").split(",");
      const dpr = Math.min(2, devicePixelRatio || 1);
      let w = 0, h = 0, dedo: { x: number; y: number } | null = null;
      const medir = () => { const r = lienzo.getBoundingClientRect(); w = r.width; h = r.height; lienzo.width = w * dpr; lienzo.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
      medir();
      const cuantas = Math.round(Math.min(90, (w * h) / 9000));
      const nueva = (abajo = true) => ({ x: Math.random() * w, y: abajo ? h + Math.random() * 40 : Math.random() * h, v: 0.35 + Math.random() * 1.1, r: 0.6 + Math.random() * 2.2, f: Math.random() * Math.PI * 2, c: colores[Math.floor(Math.random() * colores.length)]!, vida: 0.4 + Math.random() * 0.6 });
      const ps = Array.from({ length: cuantas }, () => nueva(false));
      const conPuntero = (e: PointerEvent) => { const r = lienzo.getBoundingClientRect(); dedo = { x: e.clientX - r.left, y: e.clientY - r.top }; };
      const conDedo = (e: TouchEvent) => { const t = e.touches[0]; if (!t) return; const r = lienzo.getBoundingClientRect(); dedo = { x: t.clientX - r.left, y: t.clientY - r.top }; };
      addEventListener("pointermove", conPuntero, { passive: true }); addEventListener("touchmove", conDedo, { passive: true });
      addEventListener("resize", medir);
      let cuadro = 0;
      const bucle = (t: number) => {
        cuadro = requestAnimationFrame(bucle);
        if (!visibles.has(lienzo)) return;
        ctx.clearRect(0, 0, w, h);
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < ps.length; i++) {
          const p = ps[i]!;
          p.y -= p.v; p.x += Math.sin(t / 900 + p.f) * 0.45;
          // Se acercan un poco al dedo, como el calor que sigue al aire.
          if (dedo) { const ddx = dedo.x - p.x, ddy = dedo.y - p.y, d = Math.hypot(ddx, ddy); if (d < 160 && d > 1) { p.x += (ddx / d) * 0.9; p.y += (ddy / d) * 0.4; } }
          const alto = Math.max(0, Math.min(1, p.y / h));
          ctx.globalAlpha = alto * p.vida * (0.55 + 0.45 * Math.sin(t / 160 + p.f));
          ctx.fillStyle = p.c;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
          if (p.y < -10) ps[i] = nueva();
        }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      };
      cuadro = requestAnimationFrame(bucle);
      quitar.push(() => { cancelAnimationFrame(cuadro); removeEventListener("pointermove", conPuntero); removeEventListener("touchmove", conDedo); removeEventListener("resize", medir); });
    }

    // 4 · Texto que entra como tablero de aeropuerto. Las letras al azar van por encima (data-texto + ::after): el texto
    //     de verdad no se toca, así React y el editor en vivo lo siguen manejando.
    if (!quieto) for (const el of raiz.querySelectorAll<HTMLElement>("[data-voltea]")) {
      const fin = el.textContent ?? "";
      const espera = Number(el.dataset.voltea || 0) * 1000;
      el.style.setProperty("--vc", getComputedStyle(el).color);
      el.setAttribute("data-volteando", "");
      const t0 = performance.now() + espera;
      let cuadro = 0;
      const bucle = (t: number) => {
        const k = (t - t0) / 1000;
        let listo = k >= 0;
        const txt = [...fin].map((ch, i) => {
          if (ch === " " || (k >= 0 && k > 0.25 + i * 0.045)) return ch;
          listo = false;
          return /[a-záéíóúñ0-9]/i.test(ch) ? LETRAS[Math.floor(Math.random() * LETRAS.length)]! : ch;
        }).join("");
        el.setAttribute("data-texto", txt);
        if (listo) { el.removeAttribute("data-volteando"); el.removeAttribute("data-texto"); return; }
        cuadro = requestAnimationFrame(bucle);
      };
      cuadro = requestAnimationFrame(bucle);
      quitar.push(() => { cancelAnimationFrame(cuadro); el.removeAttribute("data-volteando"); el.removeAttribute("data-texto"); });
    }

    return () => quitar.forEach((q) => q());
  }, []);
  return <style>{`[data-volteando] { color: transparent !important; position: relative; } [data-volteando]::after { content: attr(data-texto); position: absolute; inset: 0; color: var(--vc); }`}</style>;
}
