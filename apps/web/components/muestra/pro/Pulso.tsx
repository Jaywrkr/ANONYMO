// Plantilla pro «Pulso» (sistema/133): deportiva y con energía, para gimnasios, crossfit, entrenadores y fisioterapia.
// Archivo con su ancho variable: el titular se estira y se comprime al bajar. Negro, blanco y un verde neón (o el color del
// negocio), cortes en diagonal, fotos en duotono, números que suben, programas que muestran su foto al pasar.
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/archivo/wdth-italic.css";
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import type { Paleta } from "../estilos";
import { Estrella, nota } from "../Cielo";
import { textosDe } from "./textos";
import { Movimiento } from "./Movimiento";
import { Magia } from "./Magia";
import { Vivo } from "./Vivo";
import { Extras } from "./Extras";
import { Img, Mapa, estiloBase, tras, v } from "./comun";
import { Orden, Sec } from "./Sec";
import { TuSemana } from "./TuSemana";
import { bloqueDe, clasesPorDia } from "./bloques";

const ancha = (w: number, peso = 800): CSSProperties => ({ fontFamily: "'Archivo Variable', 'Arial Black', sans-serif", fontWeight: peso, fontStretch: `${w}%`, textTransform: "uppercase" });
const cuerpo: CSSProperties = { fontFamily: "'Archivo Variable', 'Helvetica Neue', Arial, sans-serif", fontStretch: "100%" };

export function Pulso({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  const t = textosDe(c);
  const f = (i: number) => (fotos.length ? fotos[i % fotos.length] : undefined);
  const motivos = t.motivos.length ? t.motivos : c.servicios;
  const boton = "inline-flex min-h-14 items-center justify-center px-8 text-[14px] font-extrabold uppercase italic tracking-[.04em] transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4";
  const corte = { clipPath: "polygon(0 0, 100% 0, 100% 88%, 0 100%)" };
  return (
    <div style={{ ...cuerpo, background: k.fondo, color: k.tinta }} className="pu min-h-screen overflow-x-clip antialiased">
      <Movimiento />
      <Magia />
      <style>{`${estiloBase("pu", "opacity: 0; transform: translateX(-40px) skewX(-6deg);")}
        @keyframes pu-entra { from { opacity: 0; transform: translateY(80%) skewY(8deg); } to { opacity: 1; transform: none; } }
        @keyframes pu-late { 0%,100% { transform: scale(1); } 15% { transform: scale(1.18); } 30% { transform: scale(1); } 45% { transform: scale(1.12); } }
        .pu-entra { animation: pu-entra 1s cubic-bezier(.16,1,.3,1) both; }
        .pu-late { animation: pu-late 1.6s ease-in-out infinite; }
        .pu-estira { font-stretch: calc(125% - var(--p, 0) * 63%); }
        .pu img[data-foto] { filter: grayscale(1) contrast(1.25) brightness(.85); }
        /* La foto en blanco y negro con poco velo (sistema/193): el neón queda para el titular y el latido; sobre la foto se veía de plantilla. */
        .pu .pu-duo::after { content: ""; position: absolute; inset: 0; background: #000; opacity: .22; pointer-events: none; }
        .pu-prog .pu-fondo { opacity: 0; transition: opacity .6s ease, transform 1.2s cubic-bezier(.16,1,.3,1); transform: scale(1.1); }
        .pu-prog:hover .pu-fondo, .pu-prog:focus-within .pu-fondo { opacity: .55; transform: scale(1); }
        .pu-prog:hover .pu-nombre { color: var(--m-acento); }
        .pu-barra { transform-origin: left; transform: scaleX(var(--p, 1)); }
        .pu [data-cabecera][data-bajo="1"] { background: color-mix(in srgb, var(--m-fondo) 90%, transparent); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
        @media (hover: none) { .pu-prog .pu-fondo { opacity: .35; transform: none; } }
        /* La portada viva (sistema/149): un latido cruza la portada como en un monitor, y el botón late con él. */
        @keyframes pu-ecg { 0% { stroke-dashoffset: 1; } 55% { stroke-dashoffset: 0; opacity: 1; } 80%, 100% { stroke-dashoffset: 0; opacity: 0; } }
        .pu-ecg path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: pu-ecg 2.6s linear calc(var(--entrada, 0s) + .6s) infinite; }
        @keyframes pu-latido { 0%, 30%, 100% { scale: 1; } 12% { scale: 1.06; } 20% { scale: .99; } }
        .pu-latido { animation: pu-latido 2.6s ease-out calc(var(--entrada, 0s) + 2s) infinite; }
        @media (prefers-reduced-motion: reduce) { .pu-entra, .pu-late, .pu-ecg path, .pu-latido { animation: none; } .pu-ecg path { stroke-dashoffset: 0; opacity: .6; } }
      `}</style>

      <header data-cabecera className="sticky top-0 z-30 transition-[background] duration-300">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-5 md:h-20 md:px-8">
          <span style={{ ...ancha(118, 900), fontStyle: "italic" }} className="flex min-w-0 items-center gap-3 text-[15px] md:text-[22px]"><span className="pu-late h-3 w-3 shrink-0 rounded-full" style={{ background: k.acento }} /><span className="leading-[1.05] md:truncate">{c.nombre}</span></span>
          <nav className="hidden items-center gap-8 text-[13px] font-bold uppercase tracking-[.08em] lg:flex" style={{ color: k.texto }}><a href="#programas">Programas</a><a href="#plan">El plan</a><a href="#visitanos">Ubicación</a></nav>
          <button type="button" data-demo className={`${boton} min-h-11 shrink-0 px-5 text-[13px]`} style={{ background: k.acento, color: k.sobreAcento }}>Clase gratis</button>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada: foto en duotono con corte diagonal; el titular se comprime al bajar. */}
      <section id="inicio" data-progreso="salida" className="relative min-h-[100svh] overflow-hidden pt-4" style={corte}>
        <div className="pu-duo absolute inset-0"><div data-paralaje="0.2" className="absolute -inset-y-[12%] inset-x-0"><Img src={f(0)} alt={`${c.nombre}, ${c.ciudad}`} /></div></div>
        <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,0,0,.25), rgba(0,0,0,.1) 40%, rgba(0,0,0,.75))" }} />
        <svg aria-hidden viewBox="0 0 1000 200" preserveAspectRatio="none" className="pu-ecg pointer-events-none absolute inset-x-0 top-[22%] h-[16%] w-full md:top-[18%]" style={{ filter: `drop-shadow(0 0 8px ${k.acento})` }}>
          <path d="M0 120 H330 L360 120 L380 60 L400 180 L425 20 L450 160 L470 120 H620 L640 100 L660 120 H1000" pathLength={1} fill="none" stroke={k.acento} strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
        <div className="relative mx-auto flex min-h-[calc(100svh-1rem)] max-w-[1400px] flex-col justify-end px-5 pb-24 md:px-8 md:pb-32">
          <p className="pu-entra text-[13px] font-bold uppercase tracking-[.16em]" style={{ color: k.acento, animationDelay: tras(0.1) }}>{c.rubro} · {c.ciudad}</p>
          <h1 className="pu-estira mt-4 text-[clamp(48px,8.6vw,148px)] leading-[.86] tracking-[-0.02em]" style={{ ...ancha(125, 900), fontStretch: undefined }}>
            {t.promesa.split(". ").map((x, i) => <span key={i} className="pu-entra block" style={{ animationDelay: tras(0.2 + i * 0.15), color: i ? k.acento : "#fff" }}>{x.replace(/\.$/, "")}{i ? "" : "."}</span>)}
          </h1>
          <div className="pu-entra mt-10 flex flex-wrap items-center gap-4" style={{ animationDelay: tras(0.6) }}>
            <span className="pu-latido inline-flex"><button type="button" data-demo data-iman className={boton} style={{ background: k.acento, color: k.sobreAcento }}>Agenda tu clase gratis</button></span>
            {c.estrellas ? <span className="flex items-center gap-2 text-[15px] font-bold text-white"><Estrella className="h-4 w-4" color={k.acento} /> {nota(c.estrellas)} · {c.resenas} reseñas en Google</span> : null}
            <Vivo c={c} abierto={k.acento} className="text-[14px] font-bold uppercase tracking-[.08em] text-white" />
          </div>
        </div>
      </section></Sec>

      <Sec id="numeros" c={c}>{/* Números que suben. */}
      <section className={`mx-auto grid max-w-[1400px] gap-px px-5 py-16 ${c.estrellas ? "sm:grid-cols-3" : "sm:grid-cols-2"} md:px-8 md:py-24`}>
        {[
          ...(c.estrellas ? [[String(c.estrellas), "de 5 en Google"], [String(c.resenas), "personas nos calificaron"]] : []),
          ["1", "clase de prueba gratis"],
          [String(c.servicios.length), "formas de entrenar"],
        ].slice(0, 3).map(([n, x], i) => (
          <div key={x} data-rev className="py-6 sm:px-6" style={v({ borderTop: `3px solid ${i === 0 ? k.acento : k.linea}`, "--d": `${i * 0.1}s` })}>
            <p style={ancha(110, 900)} className="text-[clamp(72px,9vw,140px)] leading-none"><span data-cuenta={n}>{n.replace(".", ",")}</span></p>
            <p className="mt-3 text-[14px] font-bold uppercase tracking-[.08em]" style={{ color: k.texto }}>{x}</p>
          </div>
        ))}
      </section></Sec>

      <Sec id="servicios" c={c}>{/* Cinta ancha inclinada. */}
      <div aria-hidden className="-mx-4 -rotate-3 overflow-hidden py-5" style={{ background: k.acento, color: k.sobreAcento }}>
        <div className="pu-cinta" style={v({ "--vel": "22s" })}>
          {[0, 1].map((r) => <div key={r} className="flex shrink-0">{motivos.map((m) => <span key={m} style={{ ...ancha(120, 900), fontStyle: "italic" }} className="whitespace-nowrap px-6 text-[clamp(28px,4vw,54px)]">{m} //</span>)}</div>)}
        </div>
      </div>

      {/* Programas: filas grandes que muestran su foto al pasar. */}
      <section id="programas" className="mx-auto max-w-[1400px] px-5 py-24 md:px-8 md:py-36">
        <h2 data-rev style={ancha(120, 900)} className="text-[clamp(48px,8vw,130px)] leading-[.86]">Programas</h2>
        <div className="mt-12">
          {c.servicios.map((s, i) => (
            <article key={s} data-rev tabIndex={0} className="pu-prog relative overflow-hidden border-t py-10 outline-none md:py-14" style={v({ borderColor: k.linea, "--d": `${i * 0.06}s` })}>
              <div aria-hidden className="pu-fondo pu-duo absolute inset-0"><Img src={f(i + 1)} alt="" /></div>
              <div className="relative grid gap-4 md:grid-cols-[100px_1fr_1fr] md:items-center md:gap-10">
                <span style={ancha(100, 700)} className="text-[16px]" >{String(i + 1).padStart(2, "0")}</span>
                <p style={ancha(118, 900)} className="pu-nombre text-[clamp(34px,5vw,80px)] leading-[.9] transition-colors duration-300">{s}</p>
                <p className="max-w-[42ch] text-[17px] leading-relaxed" style={{ color: k.texto }}>{c.detalles[i] || "Un plan que se ajusta a tu nivel."}</p>
              </div>
            </article>
          ))}
        </div>
      </section></Sec>

      <Sec id="semana" c={c}>{/* Arma tu semana (sistema/193); sin «Horario de clases» no tiene de dónde sacar las clases. */}
      {clasesPorDia(c) && <TuSemana negocio={c.nombre} horario={clasesPorDia(c)!} bloque={bloqueDe(c, "semana")} titulo={ancha(118, 900)} boton={{ className: boton, style: { background: k.acento, color: k.sobreAcento } }} />}</Sec>

      <Sec id="rubro" grupo c={c}>{/* Lo propio de su rubro (sistema/135). */}
      <Extras c={c} k={k} fotos={fotos} e={{ titulo: ancha(118, 900), tituloClase: "text-[clamp(44px,7vw,110px)] leading-[.86]", nombre: ancha(110, 800), etiqueta: { fontWeight: 700, textTransform: "uppercase", letterSpacing: ".08em" }, radio: 0, tarjeta: { fondo: k.bloque, texto: k.tinta }, destacada: { fondo: k.acento, texto: k.sobreAcento }, boton: boton, botonEstilo: { background: k.tinta, color: k.fondo }, ancho: "mx-auto max-w-[1400px] px-5 md:px-8" }} /></Sec>

      <Sec id="pasos" c={c}>{/* El plan: una barra que se llena mientras bajas. */}
      <section id="plan" className="px-5 py-24 md:px-8 md:py-32" style={{ background: k.bloque, color: k.sobreBloque }}>
        <div className="mx-auto max-w-[1400px]">
          <h2 data-rev style={ancha(120, 900)} className="max-w-[14ch] text-[clamp(44px,7vw,112px)] leading-[.88]">Tu plan, paso a paso</h2>
          <div data-progreso className="relative mt-16">
            <div className="h-[6px] w-full" style={{ background: k.linea }}><div className="pu-barra h-full" style={{ background: k.acento }} /></div>
            <ol className={`mt-10 grid gap-10 ${t.proceso.length > 3 ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
              {t.proceso.map(([a, b], i) => (
                <li key={a} data-rev style={v({ "--d": `${i * 0.12}s` })}>
                  <p style={{ ...ancha(110, 900), color: k.acento }} className="text-[56px] leading-none">{String(i + 1).padStart(2, "0")}</p>
                  <p style={ancha(110, 800)} className="mt-5 text-[28px] leading-none">{a}</p>
                  <p className="mt-3 max-w-[32ch] text-[16px] leading-relaxed opacity-75">{b}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section></Sec>

      <Sec id="galeria" c={c}>{/* Fotos en una franja inclinada. */}
      {fotos.length > 2 && (
        <section aria-label="Fotos" className="overflow-hidden py-24 md:py-36">
          <div className="pu-gal flex -rotate-3 snap-x gap-3 overflow-x-auto px-5 md:gap-5">
            {[2, 3, 4, 5, 0].map((i, j) => (
              <div key={j} data-rev className="pu-duo relative aspect-[3/4] w-[66vw] shrink-0 snap-start overflow-hidden md:w-[24vw]" style={v({ "--d": `${j * 0.08}s` })}><Img src={f(i)} alt={c.nombre} /></div>
            ))}
          </div>
        </section>
      )}</Sec>

      <Sec id="equipo" c={c}>{/* Quién te entrena. */}
      <section className="mx-auto grid max-w-[1400px] items-center gap-10 px-5 md:grid-cols-2 md:px-8">
        <div data-rev className="pu-duo relative aspect-[4/5] overflow-hidden" style={corte}><Img src={f(1)} alt="Quién te entrena" /></div>
        <div>
          <p className="text-[13px] font-bold uppercase tracking-[.14em]" style={{ color: k.acento }}>{t.equipo.titulo}</p>
          <p data-rev style={ancha(110, 900)} className="mt-5 text-[clamp(36px,4.6vw,72px)] leading-[.9]">{t.equipo.frase}</p>
          <p data-rev className="mt-6 max-w-[44ch] text-[17px] leading-relaxed" style={{ color: k.texto }}>{t.equipo.detalle}</p>
        </div>
      </section></Sec>

      <Sec id="preguntas" c={c}>{/* Preguntas. */}
      <section className="mx-auto max-w-[1100px] px-5 py-24 md:px-8 md:py-36">
        <h2 data-rev style={ancha(120, 900)} className="text-[clamp(44px,6.4vw,100px)] leading-[.88]">Preguntas</h2>
        <div className="mt-10">
          {t.preguntas.map(([q, a]) => (
            <details key={q} data-rev className="border-t" style={{ borderColor: k.linea }}>
              <summary className="flex items-center justify-between gap-6 py-6"><span style={ancha(105, 800)} className="text-[20px] leading-tight md:text-[26px]">{q}</span><span className="pu-mas grid h-10 w-10 shrink-0 place-items-center text-[24px] font-black" style={{ background: k.acento, color: k.sobreAcento }}>+</span></summary>
              <p className="pb-7 text-[17px] leading-relaxed" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Ubicación. */}
      <section id="visitanos" className="mx-auto grid max-w-[1400px] gap-4 px-5 md:grid-cols-[1fr_1.3fr] md:px-8">
        <div className="p-8 md:p-10" style={{ background: k.bloque, color: k.sobreBloque }}>
          <p style={ancha(118, 900)} className="text-[clamp(36px,4.4vw,60px)] leading-[.9]">Ven a entrenar</p>
          <p className="mt-6 text-[18px] font-bold">{c.direccion || c.ciudad}</p>
          {c.telefono ? <p className="mt-1 text-[15px] opacity-70">{c.telefono}</p> : null}
          <dl className="mt-8">{c.horario.map(([d, h]) => <div key={d} className="flex justify-between gap-4 border-t py-4 text-[15px] font-bold uppercase" style={{ borderColor: k.linea }}><dt className="opacity-70">{d}</dt><dd>{h}</dd></div>)}</dl>
        </div>
        <div data-rev className="relative min-h-[420px] overflow-hidden"><Mapa c={c} filtro="grayscale(1) invert(.95) contrast(1.2)" /></div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre: el titular se estira de nuevo. */}
      <section data-progreso className="mt-24 px-5 pb-44 pt-24 md:px-8 md:pt-32" style={{ background: k.acento, color: k.sobreAcento, clipPath: "polygon(0 8%, 100% 0, 100% 100%, 0 100%)" }}>
        <div className="mx-auto max-w-[1400px]">
          <p className="pu-estira text-[clamp(56px,12vw,210px)] leading-[.84]" style={{ ...ancha(62, 900), fontStretch: undefined, fontStyle: "italic" }}>{t.cierre}</p>
          <button type="button" data-demo data-iman className={`${boton} mt-10 min-h-16 px-10`} style={{ background: k.sobreAcento, color: k.acento }}>Escríbenos por WhatsApp</button>
          <p className="mt-16 text-[13px] font-bold uppercase tracking-[.1em]">© {new Date().getFullYear()} {c.nombre} · {c.ciudad}</p>
        </div>
      </section></Sec>
      </Orden>
    </div>
  );
}
