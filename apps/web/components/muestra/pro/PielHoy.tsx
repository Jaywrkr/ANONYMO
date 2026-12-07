"use client";

// «¿Cómo está tu piel hoy?» (sistema/210), la idea propia de Rocío: en estética lo que frena es no saber qué pedir. Se toca cómo
// se siente la piel y la web propone el tratamiento y arma el mensaje. Nada se guarda: solo arma el texto.
import { useState, type CSSProperties } from "react";
import type { Bloque } from "@anonymo/pipeline";

export function PielHoy({ negocio, bloque, titulo, boton }: { negocio: string; bloque: Bloque; titulo: CSSProperties; boton: { className: string; style: CSSProperties } }) {
  const OPC = bloque.filas.filter((f) => f[0]).map(([siente = "", trata = "", porque = ""]) => ({ siente, trata, porque }));
  const [i, setI] = useState(0);
  const o = OPC[i];
  if (!o) return null;
  const mensaje = `Hola ${negocio}, siento la piel ${o.siente.toLowerCase()}. Quisiera reservar: ${o.trata}.`;
  return (
    <section id="piel" data-piel-hoy className="px-3 md:px-6">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-6 py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-16 md:px-14 md:py-24" style={{ background: "var(--m-bloque)", color: "var(--m-sobreBloque)" }}>
        <div>
          <h2 data-rev style={titulo} className="text-[clamp(44px,6vw,92px)] leading-[.95]">{bloque.titulo}</h2>
          <div role="group" aria-label="Cómo se siente tu piel" className="mt-10" style={{ borderTop: "1px solid color-mix(in srgb, var(--m-sobreBloque) 22%, transparent)" }}>
            {OPC.map((x, j) => (
              <button key={x.siente} type="button" data-siente-piel={x.siente} aria-pressed={i === j} onClick={() => setI(j)}
                className="flex min-h-14 w-full items-center justify-between gap-4 py-3 text-left text-[clamp(20px,2vw,26px)] transition-[opacity,padding] duration-300 hover:pl-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ borderBottom: "1px solid color-mix(in srgb, var(--m-sobreBloque) 22%, transparent)", opacity: i === j ? 1 : 0.55 }}>
                <span>{x.siente}</span>
                <span aria-hidden className="text-[15px]">{i === j ? "●" : "○"}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col justify-end">
          <p className="text-[14px] opacity-70">Te recomendamos</p>
          <p key={o.trata} style={titulo} className="ph-aparece mt-3 text-[clamp(38px,4.6vw,68px)] leading-[1]">{o.trata}</p>
          <p key={o.porque} className="ph-aparece mt-5 max-w-[42ch] text-[18px] leading-relaxed opacity-85">{o.porque}</p>
          <button type="button" data-demo data-mensaje={mensaje} className={`${boton.className} mt-9 self-start`} style={boton.style}>Reservar este tratamiento</button>
          <p className="mt-4 text-[13px] opacity-60">No es un diagnóstico: en tu visita miramos tu piel y lo ajustamos.</p>
        </div>
      </div>
      <style>{`@keyframes ph-aparece { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } } .ph-aparece { animation: ph-aparece .6s cubic-bezier(.16,1,.3,1) both; } @media (prefers-reduced-motion: reduce) { .ph-aparece { animation: none; } }`}</style>
    </section>
  );
}
