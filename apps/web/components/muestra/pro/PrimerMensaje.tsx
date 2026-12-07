"use client";

// «¿Qué te trae por aquí?» (sistema/191), la idea propia de Refugio: en psicología lo que más cuesta es escribir el primer
// mensaje. Se toca lo que se siente y la web lo arma, con una línea que acompaña. Nada se guarda: solo arma el texto.
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import type { Bloque } from "@anonymo/pipeline";


export function PrimerMensaje({ negocio, bloque, titulo, cursiva, boton }: { negocio: string; bloque: Bloque; titulo: CSSProperties; cursiva: CSSProperties; boton: { className: string; style: CSSProperties } }) {
  // Los temas son del cliente (sistema/194): tema, lo que dice el mensaje y lo que responde la web.
  const TEMAS = bloque.filas.filter((f) => f[0]).map(([tema = "", dice = "", acompana = ""]) => ({ tema, dice, acompana }));
  const [i, setI] = useState<number | null>(null);
  // «Lo que sientes» (sistema/208) elige un tema más arriba y baja hasta aquí con ese tema ya tocado.
  useEffect(() => {
    const elegir = (e: Event) => { const n = Number((e as CustomEvent<number>).detail); if (Number.isInteger(n) && n >= 0 && n < TEMAS.length) setI(n); };
    window.addEventListener("primer-tema", elegir);
    return () => window.removeEventListener("primer-tema", elegir);
  }, [TEMAS.length]);
  const t = i === null ? undefined : TEMAS[i];
  const mensaje = `Hola ${negocio}, quisiera agendar una primera conversación. ${t?.dice ? `${t.dice.replace(/\.$/, "")}.` : ""}`.trim();
  return (
    <section id="empezar" data-primer-mensaje className="mx-auto grid max-w-[1280px] items-start gap-12 px-5 py-16 md:px-10 md:py-28 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
      <div>
        <p className="text-[15px]" style={{ color: "var(--m-texto)" }}>Escribir el primer mensaje cuesta. Te ayudamos.</p>
        <h2 data-rev style={titulo} className="mt-5 text-[clamp(44px,6vw,92px)] leading-[.95] tracking-[-0.035em]">{bloque.titulo}</h2>
        <div role="group" aria-label="Qué te trae" className="mt-10 flex flex-wrap gap-x-2.5 gap-y-3">
          {TEMAS.map((x, j) => (
            <button key={x.tema} type="button" data-tema={x.tema} aria-pressed={i === j} onClick={() => setI(i === j ? null : j)}
              style={{ ...cursiva, ...(i === j ? { background: "var(--m-bloque)", color: "var(--m-sobreBloque)" } : { boxShadow: "inset 0 0 0 1px var(--m-linea)" }) }}
              className="min-h-12 rounded-full px-5 text-[clamp(20px,2.2vw,28px)] leading-tight transition-[background,color,transform] duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{x.tema}</button>
          ))}
        </div>
      </div>
      <div className="rounded-[28px] p-6 md:rounded-[40px] md:p-10" style={{ background: "var(--m-suave)" }}>
        <p className="text-[14px]" style={{ color: "var(--m-texto)" }}>Tu mensaje</p>
        {/* El mensaje como una burbuja de chat: es lo que va a llegar, tal cual. */}
        <p key={mensaje} data-mensaje-armado className="pm-aparece mt-4 rounded-[22px] rounded-bl-[6px] px-5 py-4 text-[18px] leading-relaxed md:text-[20px]" style={{ background: "var(--m-fondo)", boxShadow: "0 14px 34px rgba(40,30,20,.08)" }}>{mensaje}</p>
        <p key={t?.tema ?? "nada"} style={cursiva} className="pm-aparece mt-6 min-h-[3.2em] text-[clamp(22px,2.2vw,28px)] leading-snug">{t ? t.acompana : "Toca lo que más se parezca. Si no encuentras las palabras, también está bien."}</p>
        <button type="button" data-demo data-mensaje={mensaje} className={`${boton.className} mt-6 w-full sm:w-auto`} style={boton.style}>Enviar este mensaje por WhatsApp</button>
        <p className="mt-5 text-[13px] leading-relaxed" style={{ color: "var(--m-texto)" }}>Lo que eliges no se guarda en ningún lado: solo arma el mensaje. Si estás en peligro o piensas en hacerte daño, llama ahora al 911.</p>
      </div>
      <style>{`@keyframes pm-aparece { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } } .pm-aparece { animation: pm-aparece .6s cubic-bezier(.16,1,.3,1) both; } @media (prefers-reduced-motion: reduce) { .pm-aparece { animation: none; } }`}</style>
    </section>
  );
}

/** «Lo que sientes» (sistema/208): los temas del primer mensaje alrededor de una frase, sobre la noche de la portada. Tocar uno
 *  baja a «¿Qué te trae por aquí?» con ese tema elegido. En el celular, una lista. */
export function LoQueSientes({ bloque, titulo, cursiva }: { bloque: Bloque; titulo: CSSProperties; cursiva: CSSProperties }) {
  const temas = bloque.filas.filter((f) => f[0]).slice(0, 8).map((f) => f[1] || f[0]!);
  const ir = (n: number) => {
    window.dispatchEvent(new CustomEvent("primer-tema", { detail: n }));
    document.getElementById("empezar")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };
  const n = temas.length;
  return (
    <section data-lo-que-sientes aria-label="Lo que sientes" className="relative px-5 pb-24 pt-10 md:px-10 md:pb-32" style={{ background: "var(--m-bloque)", color: "var(--m-sobreBloque)" }}>
      <div className="relative mx-auto max-w-[1180px] lg:aspect-[16/8]">
        <div className="relative z-10 mx-auto max-w-[520px] text-center lg:absolute lg:left-1/2 lg:top-1/2 lg:w-[520px] lg:-translate-x-1/2 lg:-translate-y-1/2">
          <svg aria-hidden viewBox="0 0 200 200" className="rf-orbita pointer-events-none absolute left-1/2 top-1/2 hidden h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 lg:block"><circle cx="100" cy="100" r="98" fill="none" stroke="currentColor" strokeOpacity=".18" strokeWidth=".6" /><circle cx="100" cy="100" r="62" fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth=".6" /></svg>
          <p data-rev style={titulo} className="relative text-[clamp(34px,4.4vw,58px)] leading-[1.02] tracking-[-0.03em]">Lo que sientes tiene nombre. <span style={cursiva}>Y se puede trabajar.</span></p>
        </div>
        <ul className="mt-10 grid gap-2.5 lg:mt-0 lg:block">
          {temas.map((x, j) => {
            const a = (j / n) * Math.PI * 2 - Math.PI / 2 + 0.35;
            const pos = { left: `${50 + Math.cos(a) * 41}%`, top: `${50 + Math.sin(a) * 42}%` };
            return (
              <li key={x} data-rev className="lg:absolute lg:w-[230px] lg:-translate-x-1/2 lg:-translate-y-1/2" style={{ ...pos, ["--d" as string]: `${j * 0.08}s` } as CSSProperties}>
                <button type="button" onClick={() => ir(j)} data-siente={j} className="w-full rounded-[14px] px-4 py-3 text-left text-[15px] leading-snug transition-[background,transform] duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 lg:text-[14px]" style={{ background: "color-mix(in srgb, var(--m-sobreBloque) 9%, transparent)", boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--m-sobreBloque) 16%, transparent)" }}>«{x}»</button>
              </li>
            );
          })}
        </ul>
        <p className="mt-8 text-center text-[14px] opacity-70 lg:absolute lg:inset-x-0 lg:-bottom-2 lg:mt-0">Toca el que se parezca a lo tuyo y te ayudamos a escribirlo.</p>
      </div>
      <style>{`.rf-orbita { animation: rf-gira 60s linear infinite; } @keyframes rf-gira { to { rotate: 360deg; } } @media (prefers-reduced-motion: reduce) { .rf-orbita { animation: none; } }`}</style>
    </section>
  );
}

/** Los temas como lista de líneas finas con ícono (Refugio, sistema/213): tocar uno baja al primer mensaje con ese tema. */
export function TemasEnLinea({ temas, linea, texto, iconos }: { temas: [string, string][]; linea: string; texto: string; iconos: ReactNode[] }) {
  const ir = (n: number) => {
    window.dispatchEvent(new CustomEvent("primer-tema", { detail: n }));
    document.getElementById("empezar")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };
  return (
    <ul data-temas-linea className="grid sm:grid-cols-2 md:mr-12">
      {temas.map(([a, b], i) => (
        <li key={a} data-rev style={{ borderBottom: `1px solid ${linea}`, ...(i % 2 ? { borderLeft: `1px solid ${linea}` } : {}), ["--d" as string]: `${(i % 2) * 0.08}s` } as CSSProperties} className={i % 2 ? "sm:pl-6 max-sm:!border-l-0" : "sm:pr-6"}>
          <button type="button" data-siente={i} onClick={() => ir(i)} className="rf-tema flex w-full gap-4 py-6 text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2">
            <span style={{ color: texto }}>{iconos[i % iconos.length]}</span>
            <span>
              <span className="block text-[20px] font-semibold leading-[1.1] tracking-[-0.025em]">{a}</span>
              {b ? <span className="mt-2 block text-[13px] leading-relaxed" style={{ color: texto }}>{b}</span> : null}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Los temas en la portada (sistema/218): cada uno elige su tema y baja a «¿Qué te trae por aquí?» con el mensaje armado. */
export function TemasPortada({ bloque, color, fondo }: { bloque: Bloque; color: string; fondo: string }) {
  const temas = bloque.filas.filter((f) => f[0]).slice(0, 6).map((f) => f[0]!);
  const ir = (n: number) => {
    window.dispatchEvent(new CustomEvent("primer-tema", { detail: n }));
    document.getElementById("empezar")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };
  if (!temas.length) return null;
  return (
    <div data-temas-portada className="flex flex-wrap gap-2">
      {temas.map((t, n) => (
        <button key={t} type="button" onClick={() => ir(n)} className="rounded-full px-4 py-2 text-[14px] transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ color, background: fondo, outlineColor: color }}>{t}</button>
      ))}
    </div>
  );
}
