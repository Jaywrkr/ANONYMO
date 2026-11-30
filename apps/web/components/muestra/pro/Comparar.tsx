"use client";
// Antes y después que se arrastra (sistema/133), para la plantilla «Taller». Con fotos de ejemplo: el negocio pondrá las suyas.
import { useState, type ReactNode } from "react";

export function Comparar({ antes, despues, color }: { antes: ReactNode; despues: ReactNode; color: string }) {
  const [x, setX] = useState(52);
  return (
    <div className="relative aspect-[4/3] w-full select-none overflow-hidden md:aspect-[16/9]">
      <div className="absolute inset-0">{despues}</div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}>{antes}</div>
      <span aria-hidden className="pointer-events-none absolute inset-y-0 w-[3px]" style={{ left: `${x}%`, background: color }} />
      <span aria-hidden className="pointer-events-none absolute top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[18px] font-bold" style={{ left: `${x}%`, background: color, color: "#151515" }}>⟷</span>
      <span className="pointer-events-none absolute left-3 top-3 bg-black/70 px-2 py-1 font-mono text-[12px] uppercase text-white">Antes</span>
      <span className="pointer-events-none absolute right-3 top-3 bg-black/70 px-2 py-1 font-mono text-[12px] uppercase text-white">Después</span>
      <input type="range" min={0} max={100} value={x} onChange={(e) => setX(Number(e.target.value))} aria-label="Comparar antes y después" className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
    </div>
  );
}
