"use client";

// «Crece con nosotros» (sistema/193), la idea propia de Brotes: se mueve la edad y un brote crece. En pediatría dice cada
// cuánto le toca su control (lo mismo que su sección «Sus controles»); en una guardería, en qué sala estaría.
import { useState, type CSSProperties } from "react";

const PEDIATRIA: [number, string, string][] = [[1, "Cada mes", "Peso, talla, desarrollo y vacunas al día."], [3, "Cada tres meses", "Lenguaje, alimentación y sueño."], [6, "Cada seis meses", "Crecimiento, visión y preparación para la escuela."], [13, "Una vez al año", "Control completo y certificado escolar."]];
const SALAS: [number, string, string][] = [[1, "Sala Bebés", "Cuidado uno a uno, siestas a su ritmo."], [2, "Sala Caminantes", "Primeros pasos, juego y palabras."], [3, "Sala Exploradores", "Colores, música y mucha curiosidad."], [6, "Sala Prekínder", "Listos para la escuela, jugando."]];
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

export function CreceConmigo({ negocio, rubro, titulo, boton }: { negocio: string; rubro: string; titulo: CSSProperties; boton: { className: string; style: CSSProperties } }) {
  const guarderia = /guarder|nido|inicial|parvul|cuidado infantil|centro infantil/i.test(rubro);
  const [edad, setEdad] = useState(2);
  const tabla = guarderia ? SALAS : PEDIATRIA;
  const [, que, detalle] = tabla.find(([hasta]) => edad < hasta) ?? tabla.at(-1)!;
  const texto = EDADES[edad]!.toLowerCase();
  const mensaje = guarderia ? `Hola ${negocio}, quisiera información para mi hijo/a de ${texto}. ¿Tienen cupo en la ${que}?` : `Hola ${negocio}, quisiera agendar el control de mi hijo/a de ${texto}.`;
  return (
    <section id="crece" data-crece className="mx-auto max-w-[1200px] px-5 py-20 md:px-8 md:py-28">
      <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-10 rounded-[40px] p-7 md:grid-cols-[minmax(0,1fr)_minmax(0,.8fr)] md:gap-14 md:p-14" style={{ background: "var(--m-suave)" }}>
        <div>
          <h2 data-rev style={titulo} className="text-[clamp(40px,5.4vw,72px)] leading-[1]">{guarderia ? "¿En qué sala estaría?" : "¿Cuándo le toca su control?"}</h2>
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
