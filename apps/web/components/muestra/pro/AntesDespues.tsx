"use client";

// Antes y después (sistema/189): una sonrisa dibujada que cambia al deslizar. Es una ilustración, no un caso real, y lo
// dice. Con sus casos reales (sistema/190, los sube el consultorio desde su editor) van sus fotos y se elige el caso.
import { useEffect, useRef, useState, type CSSProperties, type ReactElement } from "react";

const SUP = [66, 56, 50, 44, 38]; // anchos de los dientes de arriba, del centro hacia afuera
const ALT = [118, 104, 108, 92, 84];
const INF = [44, 40, 38, 36, 34];

function dientes(antes: boolean) {
  const tono = antes ? { fill: "#E6D199", stroke: "#B99D5C" } : { fill: "#FFFFFF", stroke: "rgba(10,20,30,.10)" };
  // Torcidos y corridos solo en el «antes»: [rotación, bajada] por diente.
  const giro: Record<string, [number, number]> = antes ? { "s-2": [-12, 9], "s1": [9, 5], "s-4": [7, 4], "s3": [-6, 6], "i1": [-12, -6], "i-2": [14, 2], "i3": [-9, -3], "i-4": [8, 4] } : {};
  const out: ReactElement[] = [];
  for (const lado of [-1, 1]) {
    let x = 400;
    SUP.forEach((w, i) => {
      const cx = x + lado * w / 2; x += lado * w;
      const fondo = 232 - 0.00036 * (cx - 400) ** 2;
      const [r, b] = giro[`s${lado * (i + 1)}`] ?? [0, 0];
      out.push(<rect key={`s${lado}${i}`} x={cx - w / 2 + 2} y={fondo - ALT[i]! + b} width={w - 4} height={ALT[i]} rx={w * 0.28} transform={`rotate(${r} ${cx} ${fondo})`} {...tono} strokeWidth={2} />);
    });
    x = 400;
    INF.forEach((w, i) => {
      const cx = x + lado * w / 2; x += lado * w;
      const tope = 244 - 0.00034 * (cx - 400) ** 2;
      const [r, b] = giro[`i${lado * (i + 1)}`] ?? [0, 0];
      out.push(<rect key={`i${lado}${i}`} x={cx - w / 2 + 2} y={tope + b} width={w - 4} height={86} rx={w * 0.3} transform={`rotate(${r} ${cx} ${tope})`} {...tono} strokeWidth={2} />);
    });
  }
  return out;
}

const BOCA = "M136 210 C 230 118 570 118 664 210 C 570 334 230 334 136 210 Z";

function Boca({ antes, id }: { antes: boolean; id: string }) {
  return (
    <svg viewBox="40 40 720 340" className="h-full w-full" aria-hidden>
      <defs><clipPath id={id}><path d={BOCA} /></clipPath></defs>
      <path d="M78 212 C 150 120 290 62 400 98 C 510 62 650 120 722 212 C 630 372 170 372 78 212 Z" fill="color-mix(in srgb, var(--m-acento) 34%, var(--m-fondo))" />
      <path d={BOCA} fill="var(--m-bloque)" />
      <g clipPath={`url(#${id})`}>{dientes(antes)}</g>
      {antes && <g clipPath={`url(#${id})`} fill="#A98A45" opacity=".35"><circle cx="352" cy="214" r="9" /><circle cx="470" cy="206" r="7" /><circle cx="300" cy="262" r="6" /></g>}
      {!antes && <path d="M616 112 l6 18 18 6 -18 6 -6 18 -6 -18 -18 -6 18 -6 Z" fill="var(--m-acento)" />}
    </svg>
  );
}

export function AntesDespues({ titulo, boton, casos = [] }: { titulo?: CSSProperties; boton: { className: string; style: CSSProperties }; casos?: [string, string][] }) {
  const [x, setX] = useState(50);
  const [caso, setCaso] = useState(0);
  const actual = casos[Math.min(caso, casos.length - 1)];
  const caja = useRef<HTMLDivElement>(null);
  // La primera vez que se ve, la línea se mueve sola un momento: así se entiende que se desliza.
  useEffect(() => {
    const el = caja.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let hecho = false; let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting || hecho) return;
      hecho = true; io.disconnect();
      const t0 = performance.now();
      const paso = (t: number) => {
        const p = Math.min(1, (t - t0) / 1800);
        setX(50 - Math.sin(p * Math.PI * 2) * 22 * (1 - p));
        if (p < 1) raf = requestAnimationFrame(paso);
      };
      raf = requestAnimationFrame(paso);
    }, { threshold: 0.6 });
    io.observe(el);
    const parar = () => cancelAnimationFrame(raf);
    el.addEventListener("pointerdown", parar);
    return () => { io.disconnect(); cancelAnimationFrame(raf); el.removeEventListener("pointerdown", parar); };
  }, []);
  return (
    <section id="antes-despues" data-antes-despues className="mx-auto max-w-[1320px] px-5 py-16 md:px-8 md:py-24">
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <div>
          <p style={titulo} className="text-[24px] opacity-70">Antes y después</p>
          <h2 data-rev className="mt-3 max-w-[12ch] text-[clamp(38px,5.5vw,80px)] font-semibold leading-[.96] tracking-[-0.05em]">Desliza y mira el cambio.</h2>
          <p data-rev className="mt-6 max-w-[38ch] text-[18px] leading-relaxed" style={{ color: "var(--m-texto)" }}>Dientes más claros, parejos y sanos. En la valoración te decimos qué se puede lograr en tu caso.</p>
          <button type="button" data-demo className={`${boton.className} mt-8`} style={boton.style}>Agendar una valoración</button>
        </div>
        <div>
          <div ref={caja} className={`relative ${actual ? "aspect-[4/3]" : "aspect-[720/340]"} select-none overflow-hidden rounded-[28px] md:rounded-[40px]`} style={{ background: "var(--m-suave)", ["--x" as string]: `${x}%` } as CSSProperties}>
            {actual ? (<>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={actual[0]} alt="Antes" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={actual[1]} alt="Después" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: "inset(0 0 0 var(--x))" }} />
            </>) : (<>
              <div className="absolute inset-[6%]"><Boca antes id="ad-antes" /></div>
              <div className="absolute inset-0" style={{ background: "var(--m-suave)", clipPath: "inset(0 0 0 var(--x))" }}>
                <div className="absolute inset-[6%]"><Boca antes={false} id="ad-despues" /></div>
              </div>
            </>)}
            <span className="pointer-events-none absolute left-4 top-4 rounded-full px-3 py-1.5 text-[13px] font-semibold" style={{ background: "var(--m-fondo)" }}>Antes</span>
            <span className="pointer-events-none absolute right-4 top-4 rounded-full px-3 py-1.5 text-[13px] font-semibold" style={{ background: "var(--m-acento)", color: "var(--m-sobreAcento)" }}>Después</span>
            <span aria-hidden className="pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2" style={{ left: "var(--x)", background: "var(--m-fondo)" }} />
            <span aria-hidden className="pointer-events-none absolute top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[18px] font-bold shadow-lg" style={{ left: "var(--x)", background: "var(--m-fondo)", color: "var(--m-tinta)" }}>‹›</span>
            <input type="range" min={0} max={100} value={x} onChange={(e) => setX(Number(e.target.value))} aria-label="Mover para comparar antes y después"
              className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" style={{ touchAction: "pan-y" }} />
          </div>
          {casos.length > 1 && (
            <div className="mt-4 flex flex-wrap gap-2">{casos.map((_, i) => (
              <button key={i} type="button" data-caso={i} aria-pressed={i === caso} onClick={() => { setCaso(i); setX(50); }} className="min-h-11 rounded-full px-5 text-[14px] font-semibold transition-colors"
                style={i === caso ? { background: "var(--m-acento)", color: "var(--m-sobreAcento)" } : { boxShadow: "inset 0 0 0 1px var(--m-linea)" }}>Caso {i + 1}</button>
            ))}</div>
          )}
          <p className="mt-3 text-[13px]" style={{ color: "var(--m-texto)" }}>{actual ? "Casos reales del consultorio, con permiso de cada paciente." : "Ilustración. Aquí van los casos reales del consultorio, con permiso de cada paciente."}</p>
        </div>
      </div>
    </section>
  );
}
