"use client";

// «¿No sabes qué pedir? Gira» (sistema/192), la idea propia de Brasa: una tragamonedas con su carta que cae en un plato y
// deja pedirlo de una. Callejero y rápido, como el resto de la plantilla.
import { useRef, useState, type CSSProperties } from "react";

const VUELTAS = 5;

/** La sombra dura de Brasa: borde de tinta y un bloque de color corrido. */
const duro = (col: string): CSSProperties => ({ boxShadow: `5px 5px 0 ${col}`, border: "2px solid var(--m-tinta)" });

export function Antojo({ negocio, platos, titulo = "¿No sabes qué pedir?", grito, boton }: { negocio: string; platos: string[]; titulo?: string; grito: CSSProperties; boton: string }) {
  const lista = platos.length ? platos : ["La de la casa"];
  const [cual, setCual] = useState<number | null>(null);
  const [paso, setPaso] = useState(0);
  const [girando, setGirando] = useState(false);
  const tira = useRef<HTMLDivElement>(null);
  const girar = () => {
    if (girando) return;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let nuevo = Math.floor(Math.random() * lista.length);
    if (lista.length > 1 && nuevo === cual) nuevo = (nuevo + 1) % lista.length;
    // La tira tiene la carta repetida: cae siempre más abajo, en la vuelta siguiente.
    const destino = (Math.floor(paso / lista.length) + VUELTAS) * lista.length + nuevo;
    setGirando(!quieto);
    setPaso(quieto ? nuevo : destino);
    setCual(nuevo);
    if (quieto) return;
    setTimeout(() => setGirando(false), 1900);
  };
  const filas = Array.from({ length: (Math.floor(paso / lista.length) + VUELTAS + 2) * lista.length }, (_, i) => lista[i % lista.length]!);
  const plato = cual === null ? undefined : lista[cual];
  const mensaje = plato ? `Hola ${negocio}, quiero pedir: ${plato}.` : "";
  return (
    <section id="antojo" data-antojo className="mx-auto max-w-[1400px] px-5 py-16 md:px-8 md:py-24">
      <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:gap-16">
        <div>
          <h2 data-rev style={grito} className="text-[clamp(56px,9vw,140px)] leading-[.95]">{titulo}</h2>
          <button type="button" data-girar onClick={girar} disabled={girando} className={`${boton} mt-8 disabled:opacity-70`} style={{ background: "var(--m-acento)", color: "var(--m-sobreAcento)", ...duro("var(--m-bloque)") }}>{girando ? "Girando…" : plato ? "Otra vez" : "Gira"}</button>
        </div>
        <div>
          {/* La ventana: se ve un plato a la vez; la tira pasa rápido y frena. */}
          <div className="relative overflow-hidden" style={{ height: "1.15em", fontSize: "clamp(48px, 9vw, 120px)", border: "3px solid var(--m-tinta)", boxShadow: "8px 8px 0 var(--m-acento)", background: "var(--m-suave)" }}>
            <div ref={tira} data-tira style={{ ...grito, transform: `translateY(${-paso * 1.15}em)`, transition: girando ? "transform 1.8s cubic-bezier(.12,.75,.2,1.02)" : "none" }}>
              {filas.map((p, i) => <p key={i} className="flex h-[1.15em] items-center truncate px-[.25em] leading-none">{p}</p>)}
            </div>
            <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[.25em]" style={{ background: "linear-gradient(var(--m-suave), transparent)" }} />
            <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[.25em]" style={{ background: "linear-gradient(transparent, var(--m-suave))" }} />
          </div>
          <div aria-live="polite" className="mt-6 min-h-14">
            {plato && !girando ? (
              <div className="flex flex-wrap items-center gap-4">
                <p className="text-[16px] font-bold uppercase tracking-[.06em]">Te tocó: <span data-te-toco>{plato}</span></p>
                <button type="button" data-demo data-mensaje={mensaje} className={boton} style={{ background: "var(--m-bloque)", color: "var(--m-sobreBloque)", ...duro("var(--m-acento)") }}>Pedir este</button>
              </div>
            ) : <p className="text-[16px] font-bold uppercase tracking-[.06em]" style={{ color: "var(--m-texto)" }}>{girando ? "…" : "Dale a girar y deja que la carta decida."}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
