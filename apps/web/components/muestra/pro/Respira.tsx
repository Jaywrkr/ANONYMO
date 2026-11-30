"use client";
// Un ejercicio de respiración de verdad para la plantilla «Refugio» (sistema/132): el círculo crece 4 s y se encoge 4 s,
// y el texto dice qué hacer. Es lo primero que un paciente puede probar antes de escribir.
import { useEffect, useState } from "react";

export function Respira({ acento, sobre, tinta }: { acento: string; sobre: string; tinta: string }) {
  const [activo, setActivo] = useState(false);
  const [fase, setFase] = useState<"Inhala" | "Exhala">("Inhala");
  const [vueltas, setVueltas] = useState(0);
  useEffect(() => {
    if (!activo) return;
    setFase("Inhala");
    const id = setInterval(() => setFase((f) => { if (f === "Exhala") setVueltas((v) => v + 1); return f === "Inhala" ? "Exhala" : "Inhala"; }), 4000);
    return () => clearInterval(id);
  }, [activo]);
  useEffect(() => { if (vueltas >= 4) { setActivo(false); setVueltas(0); } }, [vueltas]);
  const grande = activo && fase === "Inhala";
  return (
    <div className="flex flex-col items-center">
      <div className="relative grid h-[min(78vw,420px)] w-[min(78vw,420px)] place-items-center">
        {[1, 0.78, 0.56].map((s, i) => (
          <span key={s} aria-hidden className="absolute inset-0 rounded-full" style={{ background: acento, opacity: 0.14 + i * 0.16, transform: `scale(${activo ? (grande ? s : s * 0.62) : s * 0.8})`, transition: `transform 4s cubic-bezier(.45,0,.55,1) ${i * 0.12}s` }} />
        ))}
        <p aria-live="polite" className="relative text-[clamp(28px,4vw,44px)]" style={{ fontFamily: "'Newsreader Variable', Georgia, serif", fontStyle: "italic", fontWeight: 350, color: sobre }}>{activo ? fase : "Respira"}</p>
      </div>
      <button type="button" onClick={() => setActivo((a) => !a)} className="mt-8 min-h-12 rounded-[14px] px-6 text-[15px] font-medium transition-colors" style={{ boxShadow: `inset 0 0 0 1px ${tinta}`, color: tinta }}>
        {activo ? "Parar" : "Respirar 30 segundos conmigo"}
      </button>
    </div>
  );
}
