// Plantilla pro «Navaja» (sistema/133): oscura y de oficio, para barberías y estudios de tatuaje. Oswald condensada con
// Space Mono, negro, hueso y bronce, grano de película, fotos en blanco y negro que toman color al pasar, una lista de
// servicios como pizarra de barbería con puntitos, el poste de barbero girando y un sello circular.
import "@fontsource-variable/oswald/wght.css";
import "@fontsource/space-mono/400.css";
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import type { Paleta } from "../estilos";
import { Estrella, nota } from "../Cielo";
import { textosDe } from "./textos";
import { Movimiento } from "./Movimiento";
import { Magia } from "./Magia";
import { Vivo } from "./Vivo";
import { Extras, type EstiloExtras } from "./Extras";
import { Equipo } from "./Equipo";
import { Img, Mapa, estiloBase, tras, Luz, v } from "./comun";
import { Orden, Sec } from "./Sec";
import { TicketCorte } from "./TicketCorte";
import { bloqueDe, estilosDe } from "./bloques";

const oswald: CSSProperties = { fontFamily: "'Oswald Variable', 'Arial Narrow', sans-serif", fontWeight: 600, textTransform: "uppercase" };
const mono: CSSProperties = { fontFamily: "'Space Mono', ui-monospace, monospace" };
const GRANO = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .5 0'/></filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>\")";

/** El poste de barbero, con sus franjas que suben. */
function Poste({ acento, className = "" }: { acento: string; className?: string }) {
  return (
    <span aria-hidden className={`relative block overflow-hidden rounded-full ${className}`} style={{ boxShadow: `inset 0 0 0 2px ${acento}` }}>
      <span className="nv-poste absolute inset-0" style={{ backgroundImage: `repeating-linear-gradient(135deg, #EDE6DA 0 10px, #B3261E 10px 20px, #EDE6DA 20px 30px, #1F3A93 30px 40px)`, backgroundSize: "100% 56px" }} />
    </span>
  );
}

export function Navaja({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  const t = textosDe(c);
  const f = (i: number) => (fotos.length ? fotos[i % fotos.length] : undefined);
  const motivos = t.motivos.length ? t.motivos : c.servicios;
  const lineas = t.promesa.replace(/\.$/, "").split(/\.\s*/).filter(Boolean);
  const boton = "inline-flex min-h-14 items-center justify-center px-8 text-[13px] uppercase tracking-[.2em] transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4";
  // El estilo de las secciones de listas y de «Quién atiende» (sistema/204).
  const ex: EstiloExtras = { titulo: oswald, tituloClase: "text-[clamp(48px,7vw,104px)] leading-[.9]", nombre: oswald, etiqueta: mono, radio: 0, tarjeta: { fondo: k.bloque, texto: k.tinta, borde: k.linea }, destacada: { fondo: k.acento, texto: k.sobreAcento }, boton: boton, botonEstilo: { boxShadow: `inset 0 0 0 1px ${k.tinta}` }, ancho: "mx-auto max-w-[1360px] px-5 md:px-8" };
  return (
    <div style={{ ...mono, background: k.fondo, color: k.tinta }} className="nv relative min-h-screen overflow-x-clip pb-40 antialiased">
      <Movimiento />
      <Magia />
      <span aria-hidden className="pointer-events-none fixed inset-0 z-[5] opacity-[.08] mix-blend-screen" style={{ backgroundImage: GRANO }} />
      <style>{`${estiloBase("nv", "opacity: 0; transform: translateY(30px); filter: blur(4px);")}
        @keyframes nv-poste { to { background-position: 0 56px; } }
        @keyframes nv-gira { to { transform: rotate(360deg); } }
        @keyframes nv-corte { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
        .nv-poste { animation: nv-poste 1.6s linear infinite; }
        .nv-gira { animation: nv-gira 22s linear infinite; }
        .nv-corte { animation: nv-corte 1.1s cubic-bezier(.7,0,.2,1) both; }
        .nv img[data-foto] { filter: grayscale(1) contrast(1.15) brightness(.9); transition: filter .9s ease; }
        .nv .nv-color:hover img[data-foto] { filter: grayscale(0) contrast(1.05) sepia(.25); }
        .nv-puntos { flex: 1; border-bottom: 2px dotted color-mix(in srgb, var(--m-tinta) 35%, transparent); transform: translateY(-.35em); margin: 0 .6em; min-width: 1.5em; }
        .nv [data-cabecera][data-bajo="1"] { background: color-mix(in srgb, var(--m-fondo) 92%, transparent); box-shadow: 0 1px 0 var(--m-linea); }
        /* La portada viva (sistema/149): un filo de bronce pasa por el titular, y la foto toma color donde está el dedo. */
        @keyframes nv-filo { 0% { translate: -5% 0; opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { translate: 105% 0; opacity: 0; } }
        .nv-filo { width: 30%; background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--m-acento) 90%, #fff) 70%, #fff 72%, transparent 74%); animation: nv-filo 1.15s cubic-bezier(.7,0,.3,1) calc(var(--entrada, 0s) + 1.25s) both; mix-blend-mode: screen; }
        .nv .nv-tinte img[data-foto] { filter: contrast(1.05) sepia(.2); }
        .nv-tinte { -webkit-mask-image: radial-gradient(circle at calc(var(--tx, .5) * 100%) calc(var(--ty, .4) * 100%), #000 0, #000 18%, transparent 42%); mask-image: radial-gradient(circle at calc(var(--tx, .5) * 100%) calc(var(--ty, .4) * 100%), #000 0, #000 18%, transparent 42%); }
        @media (prefers-reduced-motion: reduce) { .nv-poste, .nv-gira, .nv-corte, .nv-filo { animation: none; } .nv-filo { display: none; } }
      `}</style>

      <header data-cabecera className="sticky top-0 z-30 transition-[background,box-shadow] duration-300">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-5 md:h-20 md:px-8">
          <span className="flex min-w-0 items-center gap-3"><Poste acento={k.acento} className="h-9 w-3 shrink-0" /><span style={oswald} className="truncate text-[17px] tracking-[.04em] md:text-[24px]">{c.nombre}</span></span>
          <nav className="hidden items-center gap-8 text-[12px] uppercase tracking-[.18em] lg:flex" style={{ color: k.texto }}><a href="#servicios">Servicios</a><a href="#galeria">Trabajos</a><a href="#visitanos">Ubicación</a></nav>
          <button type="button" data-demo className={`${boton} min-h-11 shrink-0 px-5`} style={{ background: k.acento, color: k.sobreAcento }}>Reservar</button>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada: frases en columna, la foto en blanco y negro con un marco de bronce corrido. */}
      <section id="inicio" className="mx-auto grid max-w-[1360px] items-center gap-12 px-5 pb-20 pt-10 md:px-8 md:pt-16 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="nv-corte text-[12px] uppercase tracking-[.24em]" style={{ color: k.acento, animationDelay: tras(0.1) }}>{c.rubro} — {c.ciudad}</p>
          <h1 style={oswald} className="relative mt-6 overflow-hidden text-[clamp(52px,7.6vw,116px)] leading-[.92] tracking-[-0.005em]">
            <span aria-hidden className="nv-filo pointer-events-none absolute inset-y-0 left-0" />
            {lineas.map((x, i) => <span key={i} className="nv-corte block" style={{ animationDelay: tras(0.25 + i * 0.18), color: i === lineas.length - 1 ? k.acento : undefined }}>{x}.</span>)}
          </h1>
          <p className="nv-corte mt-8 max-w-[44ch] text-[15px] leading-[1.8]" style={{ color: k.texto, animationDelay: tras(0.9) }}>{t.intro}</p>
          <div className="nv-corte mt-5" style={{ animationDelay: tras(0.95) }}><Vivo c={c} abierto={k.acento} className="text-[12px] uppercase tracking-[.18em]" style={{ color: k.tinta }} /></div>
          <div className="nv-corte mt-9 flex flex-wrap gap-4" style={{ animationDelay: tras(1.05) }}>
            <button type="button" data-demo data-iman className={boton} style={{ background: k.acento, color: k.sobreAcento }}>Reservar tu silla</button>
            {c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer" className={boton} style={{ boxShadow: `inset 0 0 0 1px ${k.tinta}` }}>Cómo llegar</a> : null}
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[520px]">
          <span aria-hidden className="absolute -right-3 -top-3 h-full w-full md:-right-5 md:-top-5" style={{ border: `2px solid ${k.acento}` }} />
          <div data-toque className="nv-color nv-corte relative aspect-[4/5] overflow-hidden" style={{ animationDelay: tras(0.4) }}>
            <Img src={f(0)} alt={`${c.nombre}, ${c.ciudad}`} />
            {/* La misma foto, a color, solo donde está el dedo (o donde pasea sola). */}
            {f(0) ? <div aria-hidden className="nv-tinte pointer-events-none absolute inset-0"><Img src={f(0)} alt="" /></div> : null}
          </div>
          <div data-arrastra="0" className="absolute -bottom-10 -left-6 z-10 grid h-32 w-32 place-items-center md:-left-12 md:h-40 md:w-40">
            <svg aria-hidden viewBox="0 0 200 200" className="nv-gira absolute inset-0">
              <defs><path id="nv-c" d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0" /></defs>
              <circle cx="100" cy="100" r="98" fill={k.fondo} stroke={k.acento} strokeWidth="2" />
              <text style={{ ...mono, fontSize: 15, letterSpacing: 3, fill: k.tinta }}><textPath href="#nv-c" textLength="476" lengthAdjust="spacing">{`${c.rubro.toUpperCase()} · ${c.ciudad.toUpperCase()} · `.repeat(2)}</textPath></text>
            </svg>
            <p style={{ ...oswald, color: k.acento }} className="relative text-center leading-none">{c.estrellas ? <><span className="block text-[36px] md:text-[44px]">{nota(c.estrellas)}</span><span className="text-[11px] tracking-[.14em]">Google</span></> : <span className="text-[22px]">{c.ciudad}</span>}</p>
          </div>
        </div>
      </section></Sec>

      <Sec id="servicios" c={c}>{/* Cinta. */}
      <div aria-hidden className="overflow-hidden border-y py-5" style={{ borderColor: k.linea }}>
        <div className="nv-cinta" style={v({ "--vel": "36s" })}>
          {[0, 1].map((r) => <div key={r} className="flex shrink-0 items-center">{motivos.map((m) => <span key={m} style={oswald} className="flex items-center whitespace-nowrap px-8 text-[clamp(30px,4vw,56px)] tracking-[.02em]">{m}<span className="ml-16 h-2 w-2 rotate-45" style={{ background: k.acento }} /></span>)}</div>)}
        </div>
      </div>

      {/* Servicios como pizarra. */}
      <section id="servicios" className="mx-auto max-w-[1100px] px-5 py-24 md:px-8 md:py-36">
        <p className="text-center text-[12px] uppercase tracking-[.24em]" style={{ color: k.acento }}>La pizarra</p>
        <h2 data-rev style={oswald} className="mt-4 text-center text-[clamp(52px,8vw,120px)] leading-[.9]">Servicios</h2>
        <ul className="mt-14">
          {c.servicios.map((s, i) => (
            <li key={s} data-rev className="py-6" style={v({ borderBottom: `1px solid ${k.linea}`, "--d": `${i * 0.08}s` })}>
              <div className="flex items-baseline"><span style={oswald} className="text-[clamp(26px,3.4vw,44px)] leading-none">{s}</span><span className="nv-puntos" /><button type="button" data-demo className="text-[13px] uppercase tracking-[.14em] underline underline-offset-4" style={{ color: k.acento }}>Reservar</button></div>
              {c.detalles[i] ? <p className="mt-2 text-[14px] leading-relaxed" style={{ color: k.texto }}>{c.detalles[i]}</p> : null}
            </li>
          ))}
        </ul>
      </section></Sec>

      <Sec id="proximo" c={c}>{/* Tu próximo corte: el ticket de la barbería (sistema/193). */}
      <TicketCorte negocio={c.nombre} estilos={estilosDe(c) ?? c.servicios} bloque={bloqueDe(c, "proximo")} titulo={oswald} mono={mono} boton={{ className: boton, style: { background: k.acento, color: k.sobreAcento } }} /></Sec>

      <Sec id="rubro" grupo c={c}>{/* Lo propio de su rubro (sistema/135). */}
      <Extras c={c} k={k} fotos={fotos} e={ex} /></Sec>

      <Sec id="frase" c={c}>{/* El texto que se enciende. */}
      <section className="px-5 py-20 md:px-8 md:py-32" style={{ background: k.bloque }}>
        <Luz texto={t.intro} className="nv-luz mx-auto max-w-[1100px] text-[clamp(36px,5.4vw,84px)] leading-[1]" style={oswald} />
      </section></Sec>

      <Sec id="pasos" c={c}>{/* Cómo funciona. */}
      <section className="mx-auto max-w-[1360px] px-5 py-24 md:px-8 md:py-32">
        <ol className={`grid gap-px ${t.proceso.length > 3 ? "md:grid-cols-4" : "md:grid-cols-3"}`} style={{ background: k.linea }}>
          {t.proceso.map(([a, b], i) => (
            <li key={a} data-rev className="p-8 md:p-10" style={v({ background: k.fondo, "--d": `${i * 0.1}s` })}>
              <p style={{ ...oswald, color: k.acento }} className="text-[72px] leading-none">{String(i + 1).padStart(2, "0")}</p>
              <p style={oswald} className="mt-8 text-[32px] leading-none">{a}</p>
              <p className="mt-4 text-[14px] leading-[1.8]" style={{ color: k.texto }}>{b}</p>
            </li>
          ))}
        </ol>
      </section></Sec>

      <Sec id="galeria" c={c}>{/* Trabajos: en blanco y negro, toman color al pasar. */}
      {fotos.length > 2 && (
        <section id="galeria" aria-label="Trabajos" className="mx-auto max-w-[1360px] px-5 md:px-8">
          <h2 data-rev style={oswald} className="text-[clamp(52px,8vw,120px)] leading-[.9]">Trabajos</h2>
          {/* Diez cuadros que cierran el rectángulo (sistema/207): con ocho, la segunda foto grande dejaba un hueco negro abajo. */}
          <div className="mt-10 grid grid-flow-dense grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {[1, 2, 3, 4, 5, 0, 2, 4, 1, 3].map((i, j) => (
              <div key={j} data-rev className={`nv-color relative overflow-hidden ${j === 0 ? "col-span-2 row-span-2 aspect-square" : j === 5 ? "col-span-2 row-span-2 aspect-square md:col-start-3" : "aspect-square"}`} style={v({ "--d": `${(j % 4) * 0.08}s` })}><Img src={f(i)} alt={c.nombre} /></div>
            ))}
          </div>
        </section>
      )}</Sec>

      <Sec id="resenas" c={c}>{/* Nota de Google. */}
      {c.estrellas ? (
        <section className="mx-auto max-w-[1360px] px-5 py-24 text-center md:px-8 md:py-36">
          <div className="flex justify-center gap-2">{[0, 1, 2, 3, 4].map((i) => <Estrella key={i} className="h-7 w-7" color={i < Math.round(c.estrellas!) ? k.acento : k.linea} />)}</div>
          <p style={oswald} className="mt-6 text-[clamp(130px,26vw,360px)] leading-[.8]"><span data-cuenta={String(c.estrellas)}>{nota(c.estrellas)}</span></p>
          <p className="mt-6 text-[13px] uppercase tracking-[.24em]" style={{ color: k.texto }}>{c.resenas} clientes en Google</p>
        </section>
      ) : null}</Sec>

      <Sec id="equipo" c={c}><Equipo c={c} k={k} e={ex} /></Sec>

      <Sec id="preguntas" c={c}>{/* Preguntas. */}
      <section className="mx-auto max-w-[1000px] px-5 py-16 md:px-8">
        {t.preguntas.map(([q, a]) => (
          <details key={q} data-rev className="border-t" style={{ borderColor: k.linea }}>
            <summary className="flex items-center justify-between gap-6 py-6"><span style={oswald} className="text-[24px] leading-tight md:text-[30px]">{q}</span><span className="nv-mas text-[26px]" style={{ color: k.acento }}>+</span></summary>
            <p className="pb-8 text-[14px] leading-[1.8]" style={{ color: k.texto }}>{a}</p>
          </details>
        ))}
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Ubicación. */}
      <section id="visitanos" className="mx-auto grid max-w-[1360px] gap-4 px-5 py-20 md:grid-cols-[1fr_1.3fr] md:px-8">
        <div className="p-8 md:p-10" style={{ boxShadow: `inset 0 0 0 1px ${k.linea}` }}>
          <p style={oswald} className="text-[clamp(40px,4.6vw,64px)] leading-[.9]">Pásate</p>
          <p className="mt-6 text-[16px]">{c.direccion || c.ciudad}</p>
          {c.telefono ? <p className="mt-1 text-[14px]" style={{ color: k.texto }}>{c.telefono}</p> : null}
          <dl className="mt-8">{c.horario.map(([d, h]) => <div key={d} className="flex justify-between gap-4 border-t py-4 text-[14px]" style={{ borderColor: k.linea }}><dt style={{ color: k.texto }}>{d}</dt><dd>{h}</dd></div>)}</dl>
          <button type="button" data-demo className={`${boton} mt-8 w-full`} style={{ background: k.acento, color: k.sobreAcento }}>Reservar por WhatsApp</button>
        </div>
        <div data-rev className="relative min-h-[420px] overflow-hidden"><Mapa c={c} filtro="grayscale(1) invert(.92) contrast(1.15)" /></div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre. */}
      <section className="mx-auto flex max-w-[1360px] flex-col items-center px-5 pt-16 text-center md:px-8">
        <Poste acento={k.acento} className="h-40 w-8 md:h-56 md:w-10" />
        <p data-rev style={oswald} className="mt-10 text-[clamp(64px,13vw,200px)] leading-[.86]">{t.cierre}</p>
        <button type="button" data-demo data-iman className={`${boton} mt-10 min-h-16 px-10`} style={{ background: k.acento, color: k.sobreAcento }}>Reservar por WhatsApp</button>
        <p className="mt-16 text-[12px] uppercase tracking-[.2em]" style={{ color: k.texto }}>© {new Date().getFullYear()} {c.nombre} · {c.ciudad}</p>
      </section></Sec>
      </Orden>
    </div>
  );
}
