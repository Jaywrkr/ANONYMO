// Plantilla pro «Taller» (sistema/133): industrial y práctica, para mecánica, construcción, carpintería, electricistas,
// plomeros y limpieza. Familjen Grotesk con JetBrains Mono, gris concreto, negro y naranja de seguridad. Fondo de
// cuadrícula de plano, cotas con medidas, franjas de seguridad, un antes y después que se arrastra y un proceso que avanza.
import "@fontsource-variable/familjen-grotesk/wght.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import type { Paleta } from "../estilos";
import { Estrella, nota } from "../Cielo";
import { textosDe } from "./textos";
import { Movimiento } from "./Movimiento";
import { Magia } from "./Magia";
import { Vivo } from "./Vivo";
import { Extras } from "./Extras";
import { Comparar } from "./Comparar";
import { Img, Mapa, estiloBase, tras, v } from "./comun";
import { Orden, Sec } from "./Sec";
import { OrdenTrabajo } from "./OrdenTrabajo";
import { bloqueDe } from "./bloques";

const grotesca: CSSProperties = { fontFamily: "'Familjen Grotesk Variable', 'Helvetica Neue', Arial, sans-serif" };
const mono: CSSProperties = { fontFamily: "'JetBrains Mono Variable', ui-monospace, monospace" };
const PLANO = "linear-gradient(var(--m-linea) 1px, transparent 1px), linear-gradient(90deg, var(--m-linea) 1px, transparent 1px)";

/** Una cota de plano: línea con topes y su medida al centro. */
function Cota({ texto, color }: { texto: string; color: string }) {
  return (
    <span aria-hidden className="flex items-center gap-2 text-[11px] uppercase" style={{ ...mono, color }}>
      <span className="h-3 w-px" style={{ background: color }} /><span className="h-px flex-1" style={{ background: color }} />{texto}<span className="h-px flex-1" style={{ background: color }} /><span className="h-3 w-px" style={{ background: color }} />
    </span>
  );
}

export function Taller({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  const t = textosDe(c);
  const f = (i: number) => (fotos.length ? fotos[i % fotos.length] : undefined);
  const franja = `repeating-linear-gradient(-45deg, ${k.acento} 0 14px, ${k.tinta} 14px 28px)`;
  const boton = "inline-flex min-h-14 items-center justify-center gap-3 px-7 text-[15px] font-bold transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4";
  return (
    <div style={{ ...grotesca, background: k.fondo, color: k.tinta }} className="tl min-h-screen overflow-x-clip antialiased">
      <Movimiento />
      <Magia />
      <style>{`${estiloBase("tl", "opacity: 0; transform: translateY(24px);")}
        @keyframes tl-traza { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
        @keyframes tl-franja { to { background-position: 56px 0; } }
        .tl-traza { animation: tl-traza 1s cubic-bezier(.7,0,.2,1) both; }
        .tl-franja { animation: tl-franja 2s linear infinite; }
        .tl-avance { transform-origin: left; transform: scaleX(var(--p, 1)); }
        .tl img[data-foto] { filter: saturate(.85) contrast(1.1); }
        .tl-tarjeta { transition: transform .35s cubic-bezier(.16,1,.3,1), box-shadow .35s; }
        .tl-tarjeta:hover { transform: translateY(-6px); box-shadow: 0 0 0 3px var(--m-acento); }
        .tl [data-cabecera][data-bajo="1"] { background: var(--m-fondo); box-shadow: 0 1px 0 var(--m-tinta); }
        /* La portada viva (sistema/149): una escuadra sigue el dedo por el plano, y la cuadrícula se enciende donde pasa. */
        .tl-mira { -webkit-mask-image: radial-gradient(circle at calc(var(--tx, .5) * 100%) calc(var(--ty, .4) * 100%), #000 0, transparent 220px); mask-image: radial-gradient(circle at calc(var(--tx, .5) * 100%) calc(var(--ty, .4) * 100%), #000 0, transparent 220px); }
        .tl-eje-x { top: calc(var(--ty, .4) * 100%); } .tl-eje-y { left: calc(var(--tx, .5) * 100%); }
        @media (prefers-reduced-motion: reduce) { .tl-traza, .tl-franja { animation: none; } .tl-mira, .tl-eje-x, .tl-eje-y { display: none; } }
      `}</style>

      <div aria-hidden className="tl-franja h-2" style={{ backgroundImage: franja, backgroundSize: "56px 100%" }} />
      <header data-cabecera className="sticky top-0 z-30 transition-[box-shadow] duration-300">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-5 md:h-20 md:px-8">
          <span className="flex min-w-0 items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center text-[16px] font-black" style={{ background: k.acento, color: k.sobreAcento }}>{c.nombre.charAt(0)}</span><span className="truncate text-[18px] font-bold tracking-[-0.01em] md:text-[20px]">{c.nombre}</span></span>
          <nav className="hidden items-center gap-8 text-[13px] uppercase lg:flex" style={{ ...mono, color: k.texto }}><a href="#servicios">Servicios</a><a href="#trabajos">Trabajos</a><a href="#proceso">Proceso</a><a href="#visitanos">Contacto</a></nav>
          <button type="button" data-demo className={`${boton} min-h-11 shrink-0 px-5 text-[14px]`} style={{ background: k.tinta, color: k.fondo }}>Cotizar</button>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada sobre cuadrícula de plano, con cotas. */}
      <section id="inicio" data-toque className="relative isolate overflow-hidden" style={{ backgroundImage: PLANO, backgroundSize: "32px 32px" }}>
        <div aria-hidden className="tl-mira pointer-events-none absolute inset-0 -z-10" style={{ backgroundImage: `linear-gradient(${k.acento} 1px, transparent 1px), linear-gradient(90deg, ${k.acento} 1px, transparent 1px)`, backgroundSize: "32px 32px", opacity: 0.55 }} />
        <div aria-hidden className="tl-eje-x pointer-events-none absolute inset-x-0 -z-10 h-px" style={{ background: `repeating-linear-gradient(90deg, ${k.acento} 0 6px, transparent 6px 10px)`, opacity: 0.7 }} />
        <div aria-hidden className="tl-eje-y pointer-events-none absolute inset-y-0 -z-10 w-px" style={{ background: `repeating-linear-gradient(180deg, ${k.acento} 0 6px, transparent 6px 10px)`, opacity: 0.7 }} />
        <div className="mx-auto grid max-w-[1360px] gap-12 px-5 pb-20 pt-12 md:px-8 md:pt-20 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="tl-traza text-[12px] uppercase" style={{ ...mono, color: k.texto, animationDelay: tras(0.05) }}>{c.rubro} / {c.ciudad} / Desde la primera visita</p>
            <h1 className="mt-6 text-[clamp(48px,8vw,128px)] font-bold leading-[.92] tracking-[-0.045em]">
              {t.promesa.split(", ").map((x, i, xs) => <span key={i} className="tl-traza block" style={{ animationDelay: tras(0.2 + i * 0.15) }}>{x}{i < xs.length - 1 ? "," : ""}</span>)}
            </h1>
            <div className="tl-traza mt-6 max-w-[520px]" style={{ animationDelay: tras(0.6) }}><Cota texto="Presupuesto por escrito" color={k.acento} /></div>
            <p className="tl-traza mt-6 max-w-[44ch] text-[18px] leading-relaxed" style={{ color: k.texto, animationDelay: tras(0.7) }}>{t.intro}</p>
            <div className="tl-traza mt-4" style={{ animationDelay: tras(0.75) }}><Vivo c={c} abierto={k.acento} className="text-[12px] uppercase" style={{ ...mono, color: k.tinta }} /></div>
            <div className="tl-traza mt-8 flex flex-wrap gap-3" style={{ animationDelay: tras(0.85) }}>
              <button type="button" data-demo data-iman className={boton} style={{ background: k.acento, color: k.sobreAcento }}>Pedir presupuesto gratis</button>
              {c.telefono ? <span className="inline-flex min-h-14 items-center px-5 text-[15px]" style={{ ...mono, boxShadow: `inset 0 0 0 2px ${k.tinta}` }}>{c.telefono}</span> : null}
            </div>
          </div>
          <figure className="relative">
            <div className="tl-traza relative aspect-[4/5] overflow-hidden" style={{ animationDelay: tras(0.35), boxShadow: `14px 14px 0 ${k.acento}` }}><Img src={f(0)} alt={`${c.nombre}, ${c.ciudad}`} /></div>
            <figcaption className="mt-6 flex justify-between text-[11px] uppercase" style={{ ...mono, color: k.texto }}><span>Fig. 01 — {c.ciudad}</span>{c.estrellas ? <span>★ {nota(c.estrellas)} · {c.resenas} reseñas</span> : null}</figcaption>
          </figure>
        </div>
      </section></Sec>

      <Sec id="presentacion" c={c}>{/* Garantías en fila. */}
      <section className="border-y" style={{ borderColor: k.tinta, background: k.tinta, color: k.fondo }}>
        <div className="mx-auto grid max-w-[1360px] sm:grid-cols-2 lg:grid-cols-4">
          {t.motivos.slice(0, 4).map((m, i) => (
            <p key={m} data-rev className="flex items-center gap-3 px-5 py-6 text-[16px] font-bold md:px-8" style={v({ borderLeft: i ? "1px solid color-mix(in srgb, var(--m-fondo) 20%, transparent)" : "0", "--d": `${i * 0.08}s` })}><span className="h-2.5 w-2.5" style={{ background: k.acento }} />{m}</p>
          ))}
        </div>
      </section></Sec>

      <Sec id="servicios" c={c}>{/* Servicios en fichas. */}
      <section id="servicios" className="mx-auto max-w-[1360px] px-5 py-24 md:px-8 md:py-32">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 data-rev className="text-[clamp(44px,6.4vw,100px)] font-bold leading-[.92] tracking-[-0.045em]">Servicios</h2>
          <p className="text-[12px] uppercase" style={{ ...mono, color: k.texto }}>{String(c.servicios.length).padStart(2, "0")} servicios / todos con garantía</p>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {c.servicios.map((s, i) => (
            <article key={s} data-rev className="tl-tarjeta grid grid-cols-[1fr_120px] gap-5 p-6 md:grid-cols-[1fr_180px] md:p-8" style={v({ background: k.suave, "--d": `${(i % 2) * 0.08}s` })}>
              <div className="flex flex-col justify-between gap-8">
                <span className="text-[12px]" style={{ ...mono, color: k.acento === k.tinta ? k.texto : k.acento }}>S-{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-[clamp(24px,2.4vw,34px)] font-bold leading-tight tracking-[-0.03em]">{s}</h3>
                  <p className="mt-2 text-[16px] leading-relaxed" style={{ color: k.texto }}>{c.detalles[i] || "Bien hecho y a tiempo."}</p>
                </div>
              </div>
              <div className="relative aspect-square overflow-hidden"><Img src={f(i + 1)} alt={s} /></div>
            </article>
          ))}
        </div>
      </section></Sec>

      <Sec id="orden" c={c}>{/* Orden de trabajo con sello (sistema/193). */}
      <OrdenTrabajo negocio={c.nombre} trabajos={c.servicios} bloque={bloqueDe(c, "orden")} titulo={grotesca} mono={mono} boton={{ className: boton, style: { background: k.acento, color: k.sobreAcento } }} /></Sec>

      <Sec id="rubro" grupo c={c}>{/* Lo propio de su rubro (sistema/135). */}
      <Extras c={c} k={k} fotos={fotos} e={{ titulo: { fontWeight: 700, letterSpacing: "-0.045em" }, tituloClase: "text-[clamp(40px,5.6vw,88px)] leading-[.92]", nombre: { fontWeight: 700, letterSpacing: "-0.03em" }, etiqueta: mono, radio: 0, tarjeta: { fondo: k.suave, texto: k.tinta }, destacada: { fondo: k.tinta, texto: k.fondo }, boton: boton, botonEstilo: { background: k.acento, color: k.sobreAcento }, ancho: "mx-auto max-w-[1360px] px-5 md:px-8" }} /></Sec>

      <Sec id="antesdespues" c={c}>{/* Antes y después. */}
      <section id="trabajos" className="mx-auto max-w-[1360px] px-5 md:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 data-rev className="max-w-[14ch] text-[clamp(40px,5.6vw,88px)] font-bold leading-[.92] tracking-[-0.045em]">Así queda un trabajo</h2>
          <p className="text-[12px] uppercase" style={{ ...mono, color: k.texto }}>Arrastra para comparar · fotos de ejemplo</p>
        </div>
        <div data-rev style={{ boxShadow: `0 0 0 2px ${k.tinta}` }}>
          <Comparar color={k.acento} antes={<Img src={f(2)} alt="Antes" style={{ filter: "grayscale(1) brightness(.75) contrast(1.1)" }} />} despues={<Img src={f(2)} alt="Después" />} />
        </div>
      </section></Sec>

      <Sec id="pasos" c={c}>{/* Proceso con barra de avance. */}
      <section id="proceso" className="mx-auto max-w-[1360px] px-5 py-24 md:px-8 md:py-32">
        <h2 data-rev className="text-[clamp(40px,5.6vw,88px)] font-bold leading-[.92] tracking-[-0.045em]">Cómo trabajamos</h2>
        <div data-progreso className="mt-14">
          <div className="h-2 w-full" style={{ background: k.suave }}><div className="tl-avance h-full" style={{ background: k.acento }} /></div>
          <ol className={`mt-8 grid gap-8 ${t.proceso.length > 3 ? "sm:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-3"}`}>
            {t.proceso.map(([a, b], i) => (
              <li key={a} data-rev style={v({ "--d": `${i * 0.1}s` })}>
                <span className="text-[13px]" style={{ ...mono, color: k.texto }}>Paso {String(i + 1).padStart(2, "0")}</span>
                <p className="mt-3 text-[28px] font-bold leading-tight tracking-[-0.03em]">{a}</p>
                <p className="mt-2 text-[16px] leading-relaxed" style={{ color: k.texto }}>{b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section></Sec>

      <Sec id="galeria" c={c}>{/* Trabajos. */}
      {fotos.length > 2 && (
        <section aria-label="Trabajos" className="mx-auto grid max-w-[1360px] grid-cols-2 gap-3 px-5 md:grid-cols-4 md:px-8">
          {[3, 4, 5, 1].map((i, j) => (
            <figure key={j} data-rev style={v({ "--d": `${j * 0.08}s` })}>
              <div className={`relative overflow-hidden ${j % 3 === 0 ? "aspect-[3/4]" : "aspect-square"}`}><Img src={f(i)} alt={c.nombre} /></div>
              <figcaption className="mt-2 text-[11px] uppercase" style={{ ...mono, color: k.texto }}>Fig. {String(j + 2).padStart(2, "0")}</figcaption>
            </figure>
          ))}
        </section>
      )}</Sec>

      <Sec id="resenas" c={c}>{/* Nota de Google y equipo. */}
      <section className="mx-auto grid max-w-[1360px] gap-4 px-5 py-24 md:grid-cols-2 md:px-8 md:py-32">
        <div className={`p-8 md:p-12 ${c.estrellas ? "" : "md:col-span-2"}`} style={{ background: k.tinta, color: k.fondo }}>
          <p className="text-[12px] uppercase" style={{ ...mono, color: k.acento }}>{t.equipo.titulo}</p>
          <p data-rev className="mt-6 text-[clamp(30px,3.4vw,48px)] font-bold leading-[1.02] tracking-[-0.03em]">{t.equipo.frase}</p>
          <p data-rev className="mt-5 max-w-[42ch] text-[17px] leading-relaxed opacity-75">{t.equipo.detalle}</p>
        </div>
        {c.estrellas ? (
          <div className="flex flex-col justify-between p-8 md:p-12" style={{ boxShadow: `inset 0 0 0 2px ${k.tinta}` }}>
            <div className="flex gap-1">{[0, 1, 2, 3, 4].map((i) => <Estrella key={i} className="h-6 w-6" color={i < Math.round(c.estrellas!) ? k.acento : k.linea} />)}</div>
            <p className="mt-8 text-[clamp(100px,14vw,200px)] font-bold leading-[.8] tracking-[-0.06em]"><span data-cuenta={String(c.estrellas)}>{nota(c.estrellas)}</span></p>
            <p className="mt-4 text-[13px] uppercase" style={{ ...mono, color: k.texto }}>{c.resenas} clientes en Google</p>
          </div>
        ) : null}
      </section></Sec>

      <Sec id="preguntas" c={c}>{/* Preguntas. */}
      <section className="mx-auto max-w-[1000px] px-5 md:px-8">
        <h2 data-rev className="text-[clamp(40px,5vw,76px)] font-bold leading-[.92] tracking-[-0.045em]">Preguntas</h2>
        <div className="mt-8">
          {t.preguntas.map(([q, a], i) => (
            <details key={q} data-rev className="border-t" style={{ borderColor: k.tinta }}>
              <summary className="flex items-center gap-5 py-6"><span className="text-[12px]" style={{ ...mono, color: k.texto }}>{String(i + 1).padStart(2, "0")}</span><span className="flex-1 text-[20px] font-bold leading-tight md:text-[24px]">{q}</span><span className="tl-mas grid h-9 w-9 place-items-center text-[20px] font-bold" style={{ background: k.acento, color: k.sobreAcento }}>+</span></summary>
              <p className="pb-7 pl-9 text-[17px] leading-relaxed" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Contacto. */}
      <section id="visitanos" className="mx-auto mt-24 grid max-w-[1360px] gap-4 px-5 md:mt-32 md:grid-cols-[1fr_1.3fr] md:px-8">
        <div className="p-8 md:p-10" style={{ background: k.suave }}>
          <p className="text-[12px] uppercase" style={{ ...mono, color: k.texto }}>Dónde estamos</p>
          <p className="mt-4 text-[clamp(28px,3vw,42px)] font-bold leading-tight tracking-[-0.03em]">{c.direccion || c.ciudad}</p>
          <dl className="mt-8">{c.horario.map(([d, h]) => <div key={d} className="flex justify-between gap-4 border-t py-4 text-[15px]" style={{ borderColor: k.linea }}><dt style={{ color: k.texto }}>{d}</dt><dd style={mono}>{h}</dd></div>)}</dl>
          <button type="button" data-demo className={`${boton} mt-8 w-full`} style={{ background: k.tinta, color: k.fondo }}>Escribir por WhatsApp</button>
        </div>
        <div data-rev className="relative min-h-[420px] overflow-hidden" style={{ boxShadow: `0 0 0 2px ${k.tinta}` }}><Mapa c={c} filtro="grayscale(1) contrast(1.1)" /></div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre con franjas de seguridad. */}
      <section className="mt-24 md:mt-32">
        <div aria-hidden className="tl-franja h-4" style={{ backgroundImage: franja, backgroundSize: "56px 100%" }} />
        <div className="px-5 pb-44 pt-20 md:px-8 md:pt-28" style={{ background: k.acento, color: k.sobreAcento }}>
          <div className="mx-auto max-w-[1360px]">
            <p data-rev className="max-w-[12ch] text-[clamp(56px,10vw,170px)] font-bold leading-[.86] tracking-[-0.055em]">{t.cierre}</p>
            <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
              <button type="button" data-demo data-iman className={`${boton} min-h-16 px-9`} style={{ background: k.tinta, color: k.fondo }}>Escribir por WhatsApp</button>
              <p className="text-[12px] uppercase" style={mono}>© {new Date().getFullYear()} {c.nombre} / {c.ciudad}</p>
            </div>
          </div>
        </div>
      </section></Sec>
      </Orden>
    </div>
  );
}
