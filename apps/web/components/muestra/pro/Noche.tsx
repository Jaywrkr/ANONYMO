// Plantilla pro «Noche» rehecha (sistema/135): vida nocturna. Casi negro con neón (el color del negocio, o magenta),
// Syne ancha con Sora, una luz que sigue al cursor, letras que brillan, cintas de letra hueca, fotos con líneas de
// pantalla y un pulso de luz. Para bares, discotecas, coctelerías, eventos y música en vivo.
import "@fontsource-variable/syne/wght.css";
import "@fontsource-variable/sora/wght.css";
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import type { Paleta } from "../estilos";
import { nota } from "../Cielo";
import { textosDe } from "./textos";
import { Movimiento } from "./Movimiento";
import { Magia } from "./Magia";
import { Vivo } from "./Vivo";
import { Extras } from "./Extras";
import { Img, Mapa, estiloBase, tras, v } from "./comun";
import { Orden, Sec } from "./Sec";

const ancha: CSSProperties = { fontFamily: "'Syne Variable', 'Arial Black', sans-serif", fontWeight: 800, textTransform: "uppercase" };
const cuerpo: CSSProperties = { fontFamily: "'Sora Variable', 'Helvetica Neue', Arial, sans-serif" };

export function Noche({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  const t = textosDe(c);
  const f = (i: number) => (fotos.length ? fotos[i % fotos.length] : undefined);
  const motivos = t.motivos.length ? t.motivos : c.servicios;
  const brillo = (col: string) => ({ color: col, textShadow: `0 0 8px color-mix(in srgb, ${col} 70%, transparent), 0 0 28px color-mix(in srgb, ${col} 45%, transparent)` });
  // El titular va blanco con un halo del color: se lee y igual brilla.
  const halo = { color: "#FFFFFF", textShadow: `0 0 6px color-mix(in srgb, ${k.acento} 90%, transparent), 0 0 24px ${k.acento}, 0 0 60px color-mix(in srgb, ${k.acento} 55%, transparent)` };
  const boton = "inline-flex min-h-14 items-center justify-center rounded-full px-8 text-[14px] font-semibold uppercase tracking-[.12em] transition-shadow duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4";
  return (
    <div data-foco style={{ ...cuerpo, background: k.fondo, color: k.tinta }} className="nc relative min-h-screen overflow-x-clip antialiased">
      <Movimiento />
      <Magia />
      <style>{`${estiloBase("nc", "opacity: 0; transform: translateY(30px); filter: blur(10px);")}
        .nc-foco { background: radial-gradient(600px circle at var(--mx, 50%) var(--my, 30%), color-mix(in srgb, var(--m-acento) 22%, transparent), transparent 60%); }
        @keyframes nc-late { 0%,100% { opacity: .55; } 50% { opacity: 1; } }
        @keyframes nc-enciende { 0% { opacity: 0; } 10% { opacity: 1; } 14% { opacity: .2; } 20% { opacity: 1; } 26% { opacity: .4; } 34%,100% { opacity: 1; } }
        .nc-late { animation: nc-late 2.4s ease-in-out infinite; }
        .nc-enciende { animation: nc-enciende 1.8s linear both; }
        .nc-hueca { -webkit-text-stroke: 1.5px var(--m-acento); color: transparent; }
        .nc-pantalla::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: repeating-linear-gradient(0deg, rgba(0,0,0,.28) 0 1px, transparent 1px 3px); mix-blend-mode: multiply; }
        .nc img[data-foto] { filter: saturate(1.3) contrast(1.15) brightness(.8); }
        .nc-boton:hover { box-shadow: 0 0 24px var(--m-acento), 0 0 60px color-mix(in srgb, var(--m-acento) 50%, transparent); }
        .nc [data-cabecera][data-bajo="1"] { background: color-mix(in srgb, var(--m-fondo) 80%, transparent); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); box-shadow: 0 1px 0 var(--m-linea); }
        /* La portada viva (sistema/149): la luz del neón cae sobre la foto donde está el dedo, y el letrero parpadea de vez en cuando. */
        .nc-reflejo { background: radial-gradient(circle at calc(var(--tx, .5) * 100%) calc(var(--ty, .45) * 100%), color-mix(in srgb, var(--m-acento) 55%, transparent) 0, transparent 38%); mix-blend-mode: screen; opacity: .75; }
        @keyframes nc-falla { 0%, 93%, 100% { opacity: 1; } 94% { opacity: .35; } 95% { opacity: 1; } 96.5% { opacity: .5; } 97.5% { opacity: 1; } }
        .nc-falla { animation: nc-falla 7s linear calc(var(--entrada, 0s) + 3s) infinite; }
        @media (prefers-reduced-motion: reduce) { .nc-late, .nc-enciende, .nc-falla { animation: none; } }
      `}</style>
      <div aria-hidden className="nc-foco pointer-events-none absolute inset-0 z-0" />

      <header data-cabecera className="sticky top-0 z-30 transition-[background,box-shadow] duration-300">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-5 md:h-20 md:px-8">
          <span style={ancha} className="truncate text-[14px] tracking-[.02em] md:text-[22px]">{c.nombre}</span>
          <nav className="hidden items-center gap-8 text-[13px] uppercase tracking-[.16em] lg:flex" style={{ color: k.texto }}><a href="#carta">La carta</a><a href="#noches">Noches</a><a href="#visitanos">Dónde</a></nav>
          <button type="button" data-demo className={`nc-boton ${boton} min-h-11 shrink-0 px-5 text-[12px]`} style={{ background: k.acento, color: k.sobreAcento }}>Reservar</button>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada: el nombre en neón que se enciende titilando, sobre una foto con líneas de pantalla. */}
      <section id="inicio" data-toque className="relative z-10 min-h-[78svh] md:min-h-[92svh] overflow-hidden">
        <div className="nc-pantalla absolute inset-0"><div data-paralaje="0.15" className="absolute -inset-y-[10%] inset-x-0"><Img src={f(0)} alt={`${c.nombre}, ${c.ciudad}`} /></div></div>
        <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(180deg, color-mix(in srgb, var(--m-fondo) 80%, transparent), transparent 35%, color-mix(in srgb, var(--m-fondo) 93%, transparent))" }} />
        <div aria-hidden className="nc-reflejo pointer-events-none absolute inset-0" />
        <div className="relative mx-auto flex min-h-[78svh] max-w-[1360px] flex-col justify-center md:min-h-[92svh] md:justify-end px-5 pb-16 md:px-8 md:pb-24">
          <p className="text-[13px] uppercase tracking-[.3em]" style={{ color: k.texto }}>{c.rubro} · {c.ciudad}{c.estrellas ? ` · ${nota(c.estrellas)} ★` : ""}</p>
          <div className="nc-falla"><h1 style={{ ...ancha, ...halo, animationDelay: tras(0.3) }} className="nc-enciende mt-4 max-w-[16ch] text-[clamp(30px,7.2vw,120px)] leading-[.92] tracking-[-0.02em]">{t.promesa}</h1></div>
          <Vivo c={c} abierto={k.acento} className="mt-8 text-[13px] uppercase tracking-[.22em]" style={{ color: k.tinta }} />
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" data-demo data-iman className={`nc-boton ${boton}`} style={{ background: k.acento, color: k.sobreAcento }}>Reservar por WhatsApp</button>
            {c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer" className={`nc-boton ${boton}`} style={{ boxShadow: `inset 0 0 0 1px ${k.acento}`, color: k.tinta }}>Cómo llegar</a> : null}
          </div>
        </div>
      </section></Sec>

      <Sec id="presentacion" c={c}>{/* Cintas cruzadas de letra hueca. */}
      <div aria-hidden className="relative z-10 overflow-hidden py-10">
        <div className="nc-cinta" style={v({ "--vel": "40s" })}>{[0, 1].map((r) => <div key={r} className="flex shrink-0">{motivos.map((m, i) => <span key={m} style={ancha} className={`whitespace-nowrap px-6 text-[clamp(40px,7vw,110px)] leading-none ${i % 2 ? "nc-hueca" : ""}`}>{m} <span className="nc-late" style={{ color: k.acento }}>●</span></span>)}</div>)}</div>
      </div>

      {/* Presentación. */}
      <section className="relative z-10 mx-auto grid max-w-[1360px] items-center gap-12 px-5 py-20 md:grid-cols-[1.2fr_1fr] md:px-8 md:py-32">
        <p data-rev className="text-[clamp(28px,3.4vw,50px)] font-light leading-[1.2]">{t.intro}</p>
        <div data-rev className="nc-pantalla relative aspect-[4/5] overflow-hidden rounded-[28px]" style={{ boxShadow: `0 0 0 1px ${k.acento}, 0 0 60px color-mix(in srgb, var(--m-acento) 35%, transparent)` }}><Img src={f(1)} alt={c.nombre} /></div>
      </section></Sec>

      <Sec id="carta" c={c}>{/* La carta: filas con el nombre que brilla al pasar. */}
      <section id="carta" className="relative z-10 mx-auto max-w-[1360px] px-5 md:px-8">
        <h2 data-rev style={ancha} className="text-[clamp(48px,8vw,130px)] leading-[.88]">La carta</h2>
        <div className="mt-10">
          {c.servicios.map((s, i) => (
            <article key={s} data-rev className="group grid grid-cols-[90px_1fr] items-center gap-5 border-t py-6 md:grid-cols-[160px_1fr_1fr] md:gap-10 md:py-8" style={v({ borderColor: k.linea, "--d": `${i * 0.06}s` })}>
              <div className="nc-pantalla relative aspect-square overflow-hidden rounded-full transition-shadow duration-500 group-hover:shadow-[0_0_40px_var(--m-acento)]"><Img src={f(i + 2)} alt={s} /></div>
              <p style={ancha} className="text-[clamp(26px,3.6vw,54px)] leading-[.95] transition-[color,text-shadow] duration-300 group-hover:[color:var(--m-acento)] group-hover:[text-shadow:0_0_24px_var(--m-acento)]">{s}</p>
              <p className="col-span-2 text-[16px] leading-relaxed md:col-span-1" style={{ color: k.texto }}>{c.detalles[i] || "Hasta tarde, como debe ser."}</p>
            </article>
          ))}
        </div>
      </section></Sec>

      <Sec id="rubro" grupo c={c}><div className="relative z-10">
        <Extras c={c} k={k} fotos={fotos} e={{ titulo: ancha, tituloClase: "text-[clamp(40px,6vw,96px)] leading-[.9]", nombre: { ...ancha, textTransform: "none" }, etiqueta: { textTransform: "uppercase", letterSpacing: ".2em", fontSize: 12 }, radio: 24, tarjeta: { fondo: k.bloque, texto: k.tinta, borde: k.linea }, destacada: { fondo: k.acento, texto: k.sobreAcento }, boton: `nc-boton ${boton}`, botonEstilo: { boxShadow: `inset 0 0 0 1px ${k.acento}`, color: k.tinta }, ancho: "mx-auto max-w-[1360px] px-5 md:px-8" }} />
      </div></Sec>

      <Sec id="pasos" c={c}>{/* Noches: el proceso como una agenda brillante. */}
      <section id="noches" className="relative z-10 mx-auto max-w-[1360px] px-5 py-20 md:px-8 md:py-32">
        <h2 data-rev style={ancha} className="text-[clamp(44px,7vw,110px)] leading-[.9]">Así funciona</h2>
        <ol className={`mt-12 grid gap-4 ${t.proceso.length > 3 ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
          {t.proceso.map(([a, b], i) => (
            <li key={a} data-rev className="rounded-[28px] p-7" style={v({ background: k.bloque, boxShadow: `inset 0 0 0 1px ${k.linea}`, "--d": `${i * 0.1}s` })}>
              <p style={{ ...ancha, ...brillo(k.acento) }} className="text-[64px] leading-none">{String(i + 1).padStart(2, "0")}</p>
              <p style={ancha} className="mt-8 text-[24px] leading-tight">{a}</p>
              <p className="mt-2 text-[15px] leading-relaxed" style={{ color: k.texto }}>{b}</p>
            </li>
          ))}
        </ol>
      </section></Sec>

      <Sec id="galeria" c={c}>{/* Galería con líneas de pantalla. */}
      {fotos.length > 2 && (
        <section aria-label="Fotos" className="relative z-10 mx-auto grid max-w-[1360px] grid-cols-2 gap-3 px-5 md:grid-cols-4 md:px-8">
          {[3, 4, 5, 6].map((i, j) => <div key={j} data-rev className={`nc-pantalla relative overflow-hidden rounded-[20px] ${j === 1 || j === 2 ? "aspect-[3/4] md:translate-y-10" : "aspect-[3/4]"}`} style={v({ "--d": `${j * 0.1}s` })}><Img src={f(i)} alt={c.nombre} /></div>)}
        </section>
      )}</Sec>

      <Sec id="equipo" c={c}>{/* Equipo y preguntas. */}
      <section className="relative z-10 mx-auto grid max-w-[1360px] gap-10 px-5 py-24 md:grid-cols-2 md:px-8 md:py-36">
        <div>
          <p className="text-[12px] uppercase tracking-[.24em]" style={{ color: k.acento }}>{t.equipo.titulo}</p>
          <p data-rev style={ancha} className="mt-5 text-[clamp(30px,3.6vw,54px)] leading-[.98]">{t.equipo.frase}</p>
          <p data-rev className="mt-5 max-w-[46ch] text-[16px] leading-relaxed" style={{ color: k.texto }}>{t.equipo.detalle}</p>
        </div>
        <div>
          {t.preguntas.map(([q, a]) => (
            <details key={q} data-rev className="border-t" style={{ borderColor: k.linea }}>
              <summary className="flex items-center justify-between gap-6 py-6"><span className="text-[19px] font-semibold leading-tight md:text-[22px]">{q}</span><span className="nc-mas text-[26px]" style={brillo(k.acento)}>+</span></summary>
              <p className="pb-7 text-[15px] leading-relaxed" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Dónde. */}
      <section id="visitanos" className="relative z-10 mx-auto grid max-w-[1360px] gap-4 px-5 md:grid-cols-[1fr_1.3fr] md:px-8">
        <div className="rounded-[28px] p-8 md:p-10" style={{ background: k.bloque, boxShadow: `inset 0 0 0 1px ${k.linea}` }}>
          <p style={ancha} className="text-[clamp(32px,3.6vw,52px)] leading-none">Nos vemos aquí</p>
          <p className="mt-6 text-[18px] font-semibold">{c.direccion || c.ciudad}</p>
          {c.telefono ? <p className="mt-1 text-[15px]" style={{ color: k.texto }}>{c.telefono}</p> : null}
          <dl className="mt-8">{c.horario.map(([d, h]) => <div key={d} className="flex justify-between gap-4 border-t py-4 text-[15px]" style={{ borderColor: k.linea }}><dt style={{ color: k.texto }}>{d}</dt><dd className="font-semibold">{h}</dd></div>)}</dl>
        </div>
        <div data-rev className="relative min-h-[420px] overflow-hidden rounded-[28px]" style={{ boxShadow: `0 0 0 1px ${k.acento}` }}><Mapa c={c} filtro="grayscale(1) invert(.92) hue-rotate(180deg) contrast(1.2)" /></div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre en neón. */}
      <section className="relative z-10 px-5 pb-44 pt-32 text-center md:px-8 md:pt-44">
        <p data-rev style={{ ...ancha, ...halo }} className="mx-auto max-w-[12ch] text-[clamp(52px,9vw,150px)] leading-[.9]">{t.cierre}</p>
        <button type="button" data-demo data-iman className={`nc-boton ${boton} mt-12 min-h-16 px-10`} style={{ background: k.acento, color: k.sobreAcento }}>Reservar por WhatsApp</button>
        <p className="mt-14 text-[12px] uppercase tracking-[.24em]" style={{ color: k.texto }}>© {new Date().getFullYear()} {c.nombre} · {c.ciudad}</p>
      </section></Sec>
      </Orden>
    </div>
  );
}
