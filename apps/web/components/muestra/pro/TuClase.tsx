"use client";

// «Encuentra tu clase» (sistema/211), la idea propia de Pausa: quien nunca fue a un estudio no sabe qué clase pedir. Se toca lo
// que se busca y la web propone la clase, cuándo es y arma el mensaje. Nada se guarda: solo arma el texto.
import { useState, type CSSProperties } from "react";
import type { Bloque } from "@anonymo/pipeline";

export function TuClase({ negocio, bloque, titulo, mono, boton }: { negocio: string; bloque: Bloque; titulo: CSSProperties; mono: CSSProperties; boton: { className: string; style: CSSProperties } }) {
  const OPC = bloque.filas.filter((f) => f[0]).map(([busca = "", clase = "", cuando = "", porque = ""]) => ({ busca, clase, cuando, porque }));
  const [i, setI] = useState(0);
  const o = OPC[i];
  if (!o) return null;
  const mensaje = `Hola ${negocio}, busco ${o.busca.toLowerCase()}. Quisiera reservar ${o.clase}${o.cuando ? ` (${o.cuando})` : ""}.`;
  return (
    <section id="clase" data-tu-clase className="px-3 md:px-6">
      <div className="mx-auto max-w-[1440px] rounded-[28px] px-6 py-14 md:rounded-[44px] md:px-14 md:py-20" style={{ background: "var(--m-suave)" }}>
        <h2 data-rev style={titulo} className="max-w-[14ch] text-[clamp(40px,5.4vw,84px)] leading-[.95]">{bloque.titulo}</h2>
        <p className="mt-4 text-[16px]" style={{ color: "var(--m-texto)" }}>¿Qué buscas?</p>
        <div role="group" aria-label="Qué buscas" className="mt-4 flex flex-wrap gap-2.5">
          {OPC.map((x, j) => (
            <button key={x.busca} type="button" data-busca={x.busca} aria-pressed={i === j} onClick={() => setI(j)}
              className="min-h-12 rounded-full px-5 text-[15px] transition-[background,color,transform] duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              style={i === j ? { background: "var(--m-tinta)", color: "var(--m-fondo)" } : { boxShadow: "inset 0 0 0 1px var(--m-linea)" }}>{x.busca}</button>
          ))}
        </div>
        <div key={o.clase} className="tc-aparece mt-10 grid gap-6 rounded-[22px] p-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:items-end md:p-10" style={{ background: "var(--m-fondo)" }}>
          <div>
            <p style={mono} className="text-[12px]" >Tu clase</p>
            <p style={titulo} className="mt-3 text-[clamp(34px,4vw,58px)] leading-[1]">{o.clase}</p>
            {o.cuando ? <p style={mono} className="mt-4 text-[13px]">{o.cuando}</p> : null}
          </div>
          <div>
            <p className="text-[17px] leading-relaxed" style={{ color: "var(--m-texto)" }}>{o.porque}</p>
            <button type="button" data-demo data-mensaje={mensaje} className={`${boton.className} mt-6`} style={boton.style}>Reservar esta clase</button>
          </div>
        </div>
      </div>
      <style>{`@keyframes tc-aparece { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } } .tc-aparece { animation: tc-aparece .6s cubic-bezier(.16,1,.3,1) both; } @media (prefers-reduced-motion: reduce) { .tc-aparece { animation: none; } }`}</style>
    </section>
  );
}
