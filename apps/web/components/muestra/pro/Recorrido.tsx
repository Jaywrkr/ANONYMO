"use client";

// «Tu recorrido» (sistema/213, Sonrisa): los pasos como una lista chica con el actual en grande (como «Our Journey» de
// Orthosense). Se toca un paso o avanza solo; a la derecha, su foto y lo que pasa en ese paso.
import { useEffect, useState, type CSSProperties } from "react";

export function Recorrido({ pasos, fotos, titulo, texto }: { pasos: [string, string][]; fotos: (string | undefined)[]; titulo: CSSProperties; texto: string }) {
  const [i, setI] = useState(0);
  const [tocado, setTocado] = useState(false);
  useEffect(() => {
    if (tocado || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % pasos.length), 4200);
    return () => clearInterval(t);
  }, [tocado, pasos.length]);
  const p = pasos[i];
  if (!p) return null;
  return (
    <div data-recorrido className="grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-16">
      <ol className="flex flex-col justify-center">
        {pasos.map(([a], j) => (
          <li key={a}>
            <button type="button" aria-pressed={i === j} onClick={() => { setI(j); setTocado(true); }}
              className="flex w-full items-baseline gap-4 py-1.5 text-left transition-[opacity,font-size] duration-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ opacity: i === j ? 1 : 0.4 }}>
              <span className="w-16 shrink-0 text-[12px]" style={{ color: texto }}>Paso 0{j + 1}</span>
              <span style={i === j ? titulo : undefined} className={i === j ? "text-[clamp(30px,3.6vw,52px)] leading-[1.02]" : "text-[15px]"}>{a}</span>
            </button>
          </li>
        ))}
      </ol>
      <div>
        <div key={i} className="rc-aparece relative aspect-[4/3] overflow-hidden rounded-[28px]" style={{ background: "var(--m-suave)" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {fotos[i] ? <img src={fotos[i]} alt={p[0]} data-foto loading="lazy" className="h-full w-full object-cover" /> : null}
        </div>
        <p key={`t${i}`} className="rc-aparece mt-5 max-w-[46ch] text-[16px] leading-relaxed" style={{ color: texto }}>{p[1]}</p>
      </div>
      <style>{`@keyframes rc-aparece { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } } .rc-aparece { animation: rc-aparece .7s cubic-bezier(.16,1,.3,1) both; } @media (prefers-reduced-motion: reduce) { .rc-aparece { animation: none; } }`}</style>
    </div>
  );
}
