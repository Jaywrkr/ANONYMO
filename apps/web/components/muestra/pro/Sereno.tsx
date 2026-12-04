// Plantilla pro «Sereno» rehecha (sistema/135): japandi. Piedra y madera clara, mucho blanco, Italiana finísima con
// Karla, una columna de texto vertical junto a la foto, líneas de un pelo, todo entra despacio y con calma. Fotos que se
// revelan como cortinas de papel, una franja de fotos que se desliza y un cierre casi vacío. Para spa, yoga, interiorismo,
// hoteles de montaña y florerías finas.
import "@fontsource/italiana/400.css";
import "@fontsource-variable/karla/wght.css";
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

const fina: CSSProperties = { fontFamily: "'Italiana', 'Didot', Georgia, serif", fontWeight: 400 };
const cuerpo: CSSProperties = { fontFamily: "'Karla Variable', 'Helvetica Neue', Arial, sans-serif", fontWeight: 350 };
const PUNTOS = ["·", "··", "···", "····", "·····", "······"];

export function Sereno({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  const t = textosDe(c);
  const f = (i: number) => (fotos.length ? fotos[i % fotos.length] : undefined);
  const etiqueta = "text-[11px] uppercase tracking-[.36em]";
  const boton = "inline-flex min-h-[52px] items-center justify-center px-9 text-[12px] uppercase tracking-[.3em] transition-colors duration-700 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4";
  return (
    <div style={{ ...cuerpo, background: k.fondo, color: k.tinta }} className="se min-h-screen overflow-x-clip pb-40 antialiased">
      <Movimiento />
      <Magia />
      <style>{`${estiloBase("se", "opacity: 0; transform: translateY(14px);")}
        .se [data-rev] { transition-duration: 2s; }
        [data-mov] .se [data-rev="papel"]:not([data-visto]) { opacity: 1; transform: none; clip-path: inset(0 0 90% 0); }
        .se [data-rev="papel"] { clip-path: inset(0 0 0 0); transition: clip-path 2.2s cubic-bezier(.65,0,.15,1); }
        @keyframes se-aparece { from { opacity: 0; } to { opacity: 1; } }
        @keyframes se-baja { from { clip-path: inset(0 0 100% 0); } to { clip-path: inset(0 0 0 0); } }
        .se-aparece { animation: se-aparece 2.4s ease both; }
        .se-baja { animation: se-baja 2.4s cubic-bezier(.65,0,.15,1) both; }
        .se img[data-foto] { filter: saturate(.62) contrast(.92) brightness(1.06) sepia(.08); }
        .se [data-cabecera][data-bajo="1"] { background: color-mix(in srgb, var(--m-fondo) 92%, transparent); }
        /* La portada viva (sistema/149): todo entra desenfocado y se pone nítido, como piel sana; una luz suave sigue el dedo sobre la foto. */
        @keyframes se-enfoca { from { filter: blur(14px); opacity: .2; } to { filter: blur(0); opacity: 1; } }
        .se-enfoca { animation: se-enfoca 2.2s cubic-bezier(.2,.6,.2,1) calc(var(--entrada, 0s) + .6s) both; }
        .se-luz { background: radial-gradient(circle at calc(var(--tx, .5) * 100%) calc(var(--ty, .4) * 100%), rgba(255,248,236,.38), rgba(255,248,236,0) 45%); mix-blend-mode: soft-light; }
        @media (prefers-reduced-motion: reduce) { .se-aparece, .se-baja, .se-enfoca { animation: none; } }
      `}</style>

      <header data-cabecera className="sticky top-0 z-30 transition-[background] duration-700">
        <div className="mx-auto grid h-20 max-w-[1280px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 md:h-24 md:px-12">
          <nav className={`hidden gap-10 md:flex ${etiqueta}`} style={{ color: k.texto }}><a href="#rituales">Rituales</a><a href="#visitanos">Visita</a></nav>
          <span style={fina} className="col-start-2 truncate text-center text-[19px] tracking-[.08em] md:text-[30px]">{c.nombre}</span>
          <button type="button" data-demo className={`${etiqueta} justify-self-end`}>Reservar</button>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada: una foto alta a la izquierda, una columna vertical de texto y mucho aire. */}
      <section id="inicio" className="mx-auto grid max-w-[1280px] items-end gap-10 px-6 pb-24 pt-6 md:grid-cols-[1.1fr_auto_1fr] md:gap-16 md:px-12 md:pb-40 md:pt-16">
        <div data-toque className="se-baja relative aspect-[4/3] overflow-hidden md:aspect-[3/4]" style={{ animationDelay: tras(0.2) }}><div data-paralaje="0.06" className="absolute -inset-y-[6%] inset-x-0"><Img src={f(0)} alt={`${c.nombre}, ${c.ciudad}`} /></div><div aria-hidden className="se-luz pointer-events-none absolute inset-0" /></div>
        <p aria-hidden style={fina} className="se-aparece hidden text-[22px] tracking-[.3em] [writing-mode:vertical-rl] md:block" >{c.rubro} · {c.ciudad}</p>
        <div className="se-aparece" style={{ animationDelay: tras(0.8) }}>
          <h1 style={fina} className="se-enfoca text-[clamp(48px,6.4vw,104px)] leading-[1.02]">{t.promesa}</h1>
          <p className="mt-8 max-w-[34ch] text-[17px] leading-[1.9]" style={{ color: k.texto }}>{c.bajada}</p>
          <Vivo c={c} abierto={k.acento} className="mt-5 text-[13px] tracking-[.12em]" style={{ color: k.texto }} />
          <button type="button" data-demo data-iman className={`${boton} mt-10`} style={{ boxShadow: `inset 0 0 0 1px ${k.tinta}` }}>Reservar</button>
        </div>
      </section></Sec>

      <Sec id="frase" c={c}>{/* Una sola frase, centrada, con silencio alrededor. */}
      <section className="mx-auto max-w-[900px] px-6 py-24 text-center md:py-44">
        <span aria-hidden className="mx-auto block h-16 w-px" style={{ background: k.tinta }} />
        <p data-rev style={fina} className="mt-12 text-[clamp(30px,3.8vw,56px)] leading-[1.25]">{t.intro}</p>
        {c.estrellas ? <p data-rev className={`mt-12 ${etiqueta}`} style={{ color: k.texto }}>{nota(c.estrellas)} de 5 · {c.resenas} opiniones en Google</p> : null}
      </section></Sec>

      <Sec id="servicios" c={c}>{/* Rituales: filas anchas con su foto a un lado, alternando, sin cajas. */}
      <section id="rituales" className="mx-auto max-w-[1280px] px-6 md:px-12">
        <p className={etiqueta} style={{ color: k.texto }}>Rituales</p>
        {c.servicios.map((s, i) => (
          <article key={s} className="grid items-center gap-8 border-t py-14 md:grid-cols-[120px_1fr_1fr] md:gap-16 md:py-20" style={{ borderColor: k.linea }}>
            <span style={{ ...fina, color: k.acento }} className="text-[28px] tracking-[.2em]">{PUNTOS[i % 6]}</span>
            <div>
              <h2 data-rev style={fina} className="text-[clamp(36px,4vw,60px)] leading-[1.05]">{s}</h2>
              <p data-rev className="mt-4 max-w-[38ch] text-[16px] leading-[1.9]" style={{ color: k.texto }}>{c.detalles[i] || "Con calma y atención."}</p>
            </div>
            <div data-rev="papel" className="relative aspect-[4/3] overflow-hidden"><Img src={f(i + 1)} alt={s} /></div>
          </article>
        ))}
      </section></Sec>

      <Sec id="rubro" grupo c={c}><Extras c={c} k={k} fotos={fotos} e={{ titulo: fina, tituloClase: "text-[clamp(40px,5vw,76px)] leading-[1.05]", nombre: fina, etiqueta: { textTransform: "uppercase", letterSpacing: ".3em", fontSize: 11 }, radio: 0, tarjeta: { fondo: k.suave, texto: k.tinta }, destacada: { fondo: k.tinta, texto: k.fondo }, boton, botonEstilo: { boxShadow: `inset 0 0 0 1px ${k.tinta}` }, ancho: "mx-auto max-w-[1280px] px-6 md:px-12" }} /></Sec>

      <Sec id="galeria" c={c}>{/* Franja de fotos que se desliza. */}
      {fotos.length > 2 && (
        <section aria-label="Fotos" className="se-gal mt-20 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 md:mt-32 md:gap-10 md:px-12">
          {[2, 3, 4, 5, 6].map((i, j) => <div key={j} data-rev="papel" className={`relative shrink-0 snap-start overflow-hidden ${j % 2 ? "aspect-[3/4] w-[62vw] md:w-[26vw]" : "aspect-[4/5] w-[70vw] md:w-[30vw]"}`} style={v({ "--d": `${j * 0.15}s` })}><Img src={f(i)} alt={c.nombre} /></div>)}
        </section>
      )}</Sec>

      <Sec id="pasos" c={c}>{/* Cómo llegar a tu primera visita. */}
      <section className="mx-auto max-w-[1280px] px-6 py-24 md:px-12 md:py-40">
        <p className={etiqueta} style={{ color: k.texto }}>Tu primera visita</p>
        <ol className={`mt-12 grid gap-14 ${t.proceso.length > 3 ? "md:grid-cols-4" : "md:grid-cols-3"} md:gap-10`}>
          {t.proceso.map(([a, b], i) => (
            <li key={a} data-rev style={v({ "--d": `${i * 0.2}s` })}>
              <span aria-hidden className="block h-px w-12" style={{ background: k.acento }} />
              <p style={fina} className="mt-8 text-[34px] leading-tight">{a}</p>
              <p className="mt-3 max-w-[30ch] text-[16px] leading-[1.9]" style={{ color: k.texto }}>{b}</p>
            </li>
          ))}
        </ol>
      </section></Sec>

      <Sec id="equipo" c={c}>{/* Equipo. */}
      <section className="mx-auto grid max-w-[1280px] items-center gap-12 px-6 md:grid-cols-2 md:gap-20 md:px-12">
        <div data-rev="papel" className="relative aspect-[4/5] overflow-hidden"><Img src={f(7)} alt={t.equipo.titulo} /></div>
        <div>
          <p className={etiqueta} style={{ color: k.texto }}>{t.equipo.titulo}</p>
          <p data-rev style={fina} className="mt-8 text-[clamp(34px,3.8vw,58px)] leading-[1.1]">{t.equipo.frase}</p>
          <p data-rev className="mt-6 max-w-[42ch] text-[16px] leading-[1.9]" style={{ color: k.texto }}>{t.equipo.detalle}</p>
        </div>
      </section></Sec>

      <Sec id="preguntas" c={c}>{/* Preguntas. */}
      <section className="mx-auto max-w-[820px] px-6 py-24 md:py-40">
        <p className={`text-center ${etiqueta}`} style={{ color: k.texto }}>Preguntas</p>
        <div className="mt-12">
          {t.preguntas.map(([q, a]) => (
            <details key={q} data-rev className="border-t" style={{ borderColor: k.linea }}>
              <summary className="flex items-center justify-between gap-6 py-8"><span style={fina} className="text-[26px] leading-tight md:text-[32px]">{q}</span><span className="se-mas text-[22px] font-light" style={{ color: k.texto }}>+</span></summary>
              <p className="pb-9 text-[16px] leading-[1.9]" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Visita. */}
      <section id="visitanos" className="mx-auto grid max-w-[1280px] gap-12 px-6 md:grid-cols-2 md:px-12">
        <div className="flex flex-col justify-center">
          <p className={etiqueta} style={{ color: k.texto }}>Visita</p>
          <p style={fina} className="mt-6 text-[clamp(34px,3.6vw,54px)] leading-[1.1]">{c.direccion || c.ciudad}</p>
          {c.telefono ? <p className="mt-3 text-[16px]" style={{ color: k.texto }}>{c.telefono}</p> : null}
          <dl className="mt-10">{c.horario.map(([d, h]) => <div key={d} className="flex justify-between gap-4 border-t py-5 text-[15px]" style={{ borderColor: k.linea }}><dt style={{ color: k.texto }}>{d}</dt><dd>{h}</dd></div>)}</dl>
        </div>
        <div data-rev="papel" className="relative min-h-[440px] overflow-hidden"><Mapa c={c} filtro="grayscale(1) sepia(.3) contrast(.85) brightness(1.05)" /></div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre casi vacío. */}
      <section className="mx-auto max-w-[900px] px-6 pt-32 text-center md:pt-48">
        <p data-rev style={fina} className="text-[clamp(52px,8vw,120px)] leading-[1]">{t.cierre}</p>
        <button type="button" data-demo data-iman className={`${boton} mt-12`} style={{ background: k.tinta, color: k.fondo }}>Reservar por WhatsApp</button>
        <span aria-hidden className="mx-auto mt-20 block h-16 w-px" style={{ background: k.tinta }} />
        <p className={`mt-10 ${etiqueta}`} style={{ color: k.texto }}>{c.nombre} · {c.ciudad} · {new Date().getFullYear()}</p>
      </section></Sec>
      </Orden>
    </div>
  );
}
