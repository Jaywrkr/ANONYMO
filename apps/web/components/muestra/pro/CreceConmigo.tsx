"use client";

// «Crece con nosotros» (sistema/193), la idea propia de Brotes: se mueve la edad y un brote crece. En pediatría dice cada
// cuánto le toca su control (lo mismo que su sección «Sus controles»); en una guardería, en qué sala estaría.
import { useEffect, useState, type CSSProperties } from "react";
import type { Bloque } from "@anonymo/pipeline";

const EDADES = ["Menos de 1 año", ...Array.from({ length: 12 }, (_, i) => `${i + 1} ${i ? "años" : "año"}`)];

function Brote({ edad }: { edad: number }) {
  // El tallo crece con la edad; aparecen hojas y, de grande, una flor.
  const alto = 40 + edad * 11;
  const hojas = Math.min(6, 1 + Math.floor(edad / 2));
  return (
    <svg viewBox="0 0 200 220" className="h-auto w-full" aria-hidden>
      <ellipse cx="100" cy="204" rx="70" ry="10" fill="color-mix(in srgb, var(--m-tinta) 10%, transparent)" />
      <path d="M58 186 h84 l-10 22 h-64 z" fill="var(--m-acento)" />
      <path d={`M100 188 C 100 ${188 - alto * 0.4}, 96 ${188 - alto * 0.7}, 100 ${188 - alto}`} stroke="#3BA55C" strokeWidth="6" fill="none" strokeLinecap="round" className="cc-tallo" />
      {Array.from({ length: hojas }, (_, i) => {
        const y = 182 - ((i + 1) / (hojas + 1)) * alto, izq = i % 2 === 0;
        return <path key={i} className="cc-hoja" style={{ transformOrigin: `100px ${y}px`, animationDelay: `${i * 0.06}s` }} d={izq ? `M100 ${y} C 80 ${y - 4}, 70 ${y - 16}, 72 ${y - 24} C 86 ${y - 22}, 98 ${y - 12}, 100 ${y}` : `M100 ${y} C 120 ${y - 4}, 130 ${y - 16}, 128 ${y - 24} C 114 ${y - 22}, 102 ${y - 12}, 100 ${y}`} fill="#4CC46F" />;
      })}
      {edad >= 6 && <g className="cc-flor" style={{ transformOrigin: `100px ${188 - alto}px` }}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={100 + Math.cos((a * Math.PI) / 180) * 9} cy={188 - alto + Math.sin((a * Math.PI) / 180) * 9} r="7" fill="#FFC93C" />)}<circle cx="100" cy={188 - alto} r="6" fill="#F26B5B" /></g>}
    </svg>
  );
}

export function CreceConmigo({ negocio, guarderia, bloque, titulo, boton }: { negocio: string; guarderia: boolean; bloque: Bloque; titulo: CSSProperties; boton: { className: string; style: CSSProperties } }) {
  // Las etapas son del negocio (sistema/194): hasta qué edad, qué le toca y el detalle. Pediatría o guardería lo dice su grupo.
  const [edad, setEdad] = useState(2);
  // La portada (sistema/205) elige la edad con un toque y baja hasta aquí con esa edad puesta.
  useEffect(() => {
    const elegir = (e: Event) => setEdad(Math.max(0, Math.min(12, Number((e as CustomEvent<number>).detail) || 0)));
    window.addEventListener("crece-edad", elegir);
    return () => window.removeEventListener("crece-edad", elegir);
  }, []);
  const tabla = bloque.filas.map(([h = "", q = "", d = ""]) => [Number.parseInt(h, 10) || 99, q, d] as [number, string, string]).sort((a, b) => a[0] - b[0]);
  const [, que = "", detalle = ""] = tabla.find(([hasta]) => edad < hasta) ?? tabla.at(-1) ?? [];
  const texto = EDADES[edad]!.toLowerCase();
  const mensaje = guarderia ? `Hola ${negocio}, quisiera información para mi hijo/a de ${texto}. ¿Tienen cupo en la ${que}?` : `Hola ${negocio}, quisiera agendar el control de mi hijo/a de ${texto}.`;
  return (
    <section id="crece" data-crece className="mx-auto max-w-[1200px] px-5 py-20 md:px-8 md:py-28">
      <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-10 rounded-[40px] p-7 md:grid-cols-[minmax(0,1fr)_minmax(0,.8fr)] md:gap-14 md:p-14" style={{ background: "var(--m-suave)" }}>
        <div>
          <h2 data-rev style={titulo} className="text-[clamp(40px,5.4vw,72px)] leading-[1]">{bloque.titulo}</h2>
          <label className="mt-10 block">
            <span className="text-[16px] font-bold">¿Cuántos años tiene?</span>
            <span data-edad style={titulo} className="mt-2 block text-[40px] leading-none">{EDADES[edad]}</span>
            <input type="range" min={0} max={12} value={edad} onChange={(e) => setEdad(Number(e.target.value))} aria-label="Edad" className="cc-rango mt-5 w-full" />
          </label>
          <div key={que} className="cc-entra mt-8 rounded-[24px] p-6" style={{ background: "var(--m-fondo)" }}>
            <p style={titulo} className="text-[28px] leading-tight" data-le-toca>{que}</p>
            <p className="mt-2 text-[16px] leading-relaxed" style={{ color: "var(--m-texto)" }}>{detalle}</p>
          </div>
          <button type="button" data-demo data-mensaje={mensaje} className={`${boton.className} mt-8`} style={boton.style}>{guarderia ? "Preguntar por un cupo" : "Agendar su control"}</button>
        </div>
        <div className="mx-auto w-full max-w-[300px]"><Brote edad={edad} /></div>
      </div>
      <style>{`
        .cc-tallo { transition: d .5s cubic-bezier(.34,1.56,.64,1); }
        @keyframes cc-hoja { from { transform: scale(0); } to { transform: scale(1); } } .cc-hoja { animation: cc-hoja .5s cubic-bezier(.34,1.56,.64,1) both; }
        @keyframes cc-flor { from { transform: scale(0) rotate(-90deg); } to { transform: none; } } .cc-flor { animation: cc-flor .6s cubic-bezier(.34,1.56,.64,1) both; }
        @keyframes cc-entra { from { opacity: 0; transform: translateY(8px) scale(.98); } to { opacity: 1; transform: none; } } .cc-entra { animation: cc-entra .45s cubic-bezier(.34,1.56,.64,1) both; }
        .cc-rango { appearance: none; height: 14px; border-radius: 99px; background: var(--m-fondo); box-shadow: inset 0 0 0 2px var(--m-tinta); }
        .cc-rango::-webkit-slider-thumb { appearance: none; width: 34px; height: 34px; border-radius: 50%; background: var(--m-acento); box-shadow: 0 0 0 3px var(--m-tinta); cursor: grab; }
        .cc-rango::-moz-range-thumb { width: 34px; height: 34px; border-radius: 50%; background: var(--m-acento); border: 3px solid var(--m-tinta); cursor: grab; }
        @media (prefers-reduced-motion: reduce) { .cc-hoja, .cc-flor, .cc-entra { animation: none; } .cc-tallo { transition: none; } }
      `}</style>
    </section>
  );
}

/** Portada de Brotes (sistema/205): «¿Cuántos años tiene?» con edades a un toque. Cada una baja a «Crece con nosotros» con
 *  esa edad elegida, para que lo primero que haga un papá sea ver qué le toca a su hijo. */
export function EdadesPortada({ color, fondo, tinta, titulo }: { color: string; fondo: string; tinta: string; titulo: CSSProperties }) {
  const edades: [string, number][] = [["Bebé", 0], ["1 año", 1], ["2", 2], ["3", 3], ["4", 4], ["5", 5], ["6+", 6]];
  const ir = (n: number) => {
    window.dispatchEvent(new CustomEvent("crece-edad", { detail: n }));
    document.getElementById("crece")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };
  return (
    <div data-edades-portada className="mt-8 max-w-[560px] rounded-[28px] p-5 md:p-6" style={{ background: fondo, boxShadow: `0 6px 0 ${tinta}`, outline: `2px solid ${tinta}`, outlineOffset: "-2px" }}>
      <p style={titulo} className="text-[22px] leading-tight md:text-[26px]">¿Cuántos años tiene tu hijo?</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {edades.map(([t, n]) => (
          <button key={n} type="button" onClick={() => ir(n)} className="min-h-12 min-w-12 rounded-full px-4 text-[16px] font-extrabold transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ background: n % 2 ? color : "#fff", color: tinta, boxShadow: `inset 0 0 0 2px ${tinta}` }}>{t}</button>
        ))}
      </div>
      <p className="mt-3 text-[14px] font-semibold" style={{ color: tinta, opacity: 0.7 }}>Toca su edad y te mostramos qué le toca.</p>
    </div>
  );
}
