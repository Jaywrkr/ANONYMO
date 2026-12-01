"use client";

// El saludo al abrir la muestra (sistema/87; con la cara de Unmake desde sistema/137). Lo primero que ve el negocio deja
// claro quién se la hizo: el logo de Unmake, «una web para» su nombre con su nota de Google, y por qué importa hoy
// (la gente le pregunta a la IA a quién ir). Se levanta sola a los 1,7 segundos (sistema/145: los primeros 10 segundos deciden si se queda; antes eran 3) o con un toque. Es CSS: no espera a que
// cargue nada y con «reducir movimiento» no aparece.
import { useState } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { LogoUnmake } from "@/components/estudio/LogoUnmake";
import { Estrella, nota } from "./Cielo";

export function Saludo({ c }: { c: ContenidoMuestra }) {
  const [fuera, setFuera] = useState(false);
  if (fuera) return null;
  return (
    <div data-saludo role="presentation" onClick={() => setFuera(true)} onAnimationEnd={(e) => { if (e.animationName === "saludo-sube") setFuera(true); }}
      className="muestra-saludo fixed inset-0 z-[60] flex cursor-pointer flex-col justify-between bg-[#141414] px-7 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))] text-[#f4f4f2] md:px-16 md:py-14">
      <style>{`
        @keyframes saludo-sube { to { transform: translate3d(0,-101%,0); visibility: hidden; } }
        @keyframes saludo-linea { from { opacity: 0; transform: translate3d(0,22px,0); } to { opacity: 1; transform: none; } }
        .muestra-saludo { animation: saludo-sube .7s cubic-bezier(.76,0,.24,1) 1.7s both; will-change: transform; }
        .muestra-saludo > * { animation: saludo-linea .5s cubic-bezier(.16,1,.3,1) both; }
        .muestra-saludo > :nth-child(3) { animation-delay: .1s; }
        .muestra-saludo > :nth-child(4) { animation-delay: .3s; }
        @media (prefers-reduced-motion: reduce) { .muestra-saludo { display: none; } }
      `}</style>
      <LogoUnmake className="h-[22px] w-auto self-start md:h-[28px]" titulo="Unmake" />
      <div className="max-w-[22ch] md:max-w-[28ch]">
        <p className="text-[14px] text-white/60 md:text-[16px]">Una web para</p>
        <p className="mt-2 text-balance text-[clamp(34px,9.5vw,76px)] font-medium leading-[1.02] tracking-[-0.035em]">{c.nombre}</p>
        {c.estrellas ? (
          <p className="mt-4 flex items-center gap-2 text-[14px] text-white/75 md:text-[16px]">
            <Estrella className="h-4 w-4" /><span>{nota(c.estrellas)} en Google · {c.resenas} {c.resenas === 1 ? "reseña" : "reseñas"}</span>
          </p>
        ) : null}
      </div>
      <p className="max-w-[34ch] text-[15px] leading-snug text-white/85 md:text-[18px]">
        Hoy la gente le pregunta a la IA a quién ir. Esta web le cuenta quién eres.
      </p>
      <p className="sr-only">Toca para ver la web.</p>
    </div>
  );
}
