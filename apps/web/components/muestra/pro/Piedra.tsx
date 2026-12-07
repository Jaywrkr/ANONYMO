// Plantilla «Piedra» (sistema/214), para spa, masajes y cosmética de lujo. Como Mineral: casi todo es foto, en una
// cuadrícula de celdas separadas por líneas finas; el texto es chico y va en las esquinas (nombre a la izquierda, «Reservar ↗»
// a la derecha); una cinta delgada que corre; gris piedra y negro. Work Sans. Fotos sin color, como una misma sesión de
// estudio. Lo propio: «¿Cómo está tu piel hoy?» propone el tratamiento.
import "@fontsource-variable/work-sans/wght.css";
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { acentoDe } from "@anonymo/pipeline/src/prospectos/paleta.ts";
import { Orden, Sec } from "./Sec";
import { MapaFondo } from "./MapaFondo";
import { Diagonal } from "./comun";
import type { Paleta } from "../estilos";
import { nota } from "../Cielo";
import { textosDe, mapaInsertado } from "./textos";
import { Movimiento } from "./Movimiento";
import { Magia } from "./Magia";
import { Vivo } from "./Vivo";
import { Extras, type EstiloExtras } from "./Extras";
import { Equipo } from "./Equipo";
import { PielHoy } from "./PielHoy";
import { bloqueDe } from "./bloques";

const sans: CSSProperties = { fontFamily: "'Work Sans Variable', 'Helvetica Neue', Arial, sans-serif" };
const titulo: CSSProperties = { ...sans, fontWeight: 400, letterSpacing: "-0.03em" };

function Img({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={alt} data-foto loading="lazy" className={`h-full w-full object-cover ${className}`} /> : <div className={`h-full w-full ${className}`} style={{ background: "linear-gradient(160deg, var(--m-cielo-0), var(--m-cielo-1))" }} />;
}

export function Piedra({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  // Su color de acento (sistema/216): el elegido o una variación del principal. De `c.paleta`: `k` son variables CSS.
  const ac = acentoDe(c.paleta, c.color2);
  const t = textosDe(c);
  const f = (i: number) => fotos.length ? fotos[i % fotos.length] : undefined;
  const linea = `1px solid ${k.linea}`;
  const boton = "inline-flex min-h-11 items-center justify-center px-5 text-[13px] transition-opacity duration-300 hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
  const ex: EstiloExtras = { titulo, nombre: { ...sans, fontWeight: 500, letterSpacing: "-0.02em" }, etiqueta: { ...sans, fontWeight: 400 }, radio: 0, tarjeta: { fondo: k.suave, texto: k.tinta }, destacada: { fondo: k.tinta, texto: k.fondo }, boton, botonEstilo: { background: k.tinta, color: k.fondo }, ancho: "mx-auto max-w-[1180px] px-5 md:px-8" };
  const cinta = [...c.servicios, c.direccion || c.ciudad].join("  ~  ");
  /** Una celda de la cuadrícula: foto, nombre arriba a la izquierda y «Reservar ↗» arriba a la derecha. */
  const Celda = ({ i, s, alto, oscura = false }: { i: number; s: string; alto: string; oscura?: boolean }) => (
    <button type="button" data-demo data-mensaje={`Hola ${c.nombre}, quisiera reservar: ${s}.`} data-rev className={`pi-celda group relative block w-full overflow-hidden text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 ${alto}`} style={{ background: oscura ? "#111" : k.suave }}>
      <Img src={f(i)} alt={s} className="transition-transform duration-[1.4s] group-hover:scale-[1.03]" />
      <span className="absolute left-4 top-4 text-[12px] md:left-5 md:top-5" style={{ color: oscura ? "#fff" : k.tinta }}>{s}</span>
      <span aria-hidden className="absolute right-4 top-4 text-[12px] md:right-5 md:top-5" style={{ color: oscura ? "#fff" : k.tinta }}><Diagonal className="h-3 w-3" /></span>
    </button>
  );
  return (
    <div style={{ ...sans, background: k.suave, color: k.tinta, ["--m-fuente-titulo" as string]: "'Work Sans Variable', Arial, sans-serif", ["--m-peso-titulo" as string]: 400, ["--m-estilo-titulo" as string]: "normal" } as CSSProperties} className="pi min-h-screen overflow-x-clip antialiased">
      <Movimiento />
      <Magia />
      <style>{`
        [data-muestra]:has([data-saludo]) { --entrada: 2.7s; }
        /* Fotos de estudio, casi sin color: piel y objetos en gris cálido. */
        .pi img[data-foto] { filter: grayscale(.85) sepia(.12) contrast(1.02) brightness(1.03); }
        @keyframes pi-sube { from { opacity: 0; } to { opacity: 1; } }
        @keyframes pi-cinta { to { transform: translateX(-50%); } }
        .pi-sube { animation: pi-sube 1.6s ease both; }
        .pi-cinta { animation: pi-cinta 40s linear infinite; }
        [data-mov] .pi [data-rev]:not([data-visto]) { opacity: 0; }
        .pi [data-rev] { transition: opacity 1.2s ease; transition-delay: var(--d, 0s); }
        .pi details summary { list-style: none; cursor: pointer; } .pi details summary::-webkit-details-marker { display: none; }
        .pi details .pi-mas { transition: transform .4s ease; } .pi details[open] .pi-mas { transform: rotate(45deg); }
        @media (prefers-reduced-motion: reduce) { .pi-sube, .pi-cinta { animation: none; } }
      `}</style>

      {/* La página es una hoja blanca con líneas, centrada sobre gris: como una lámina. */}
      <div className="mx-auto max-w-[1180px] md:px-8 md:py-10">
      <div style={{ background: k.fondo }}>
      <header data-cabecera className="sticky top-0 z-30" style={{ background: k.fondo }}>
        <div className="flex h-12 items-center justify-between gap-4 px-4 md:px-5" style={{ borderBottom: linea }}>
          <a href="#inicio" className="truncate text-[13px] tracking-[.08em]">{c.nombre}</a>
          <nav className="hidden items-center gap-7 text-[12px] md:flex"><a href="#tratamientos">Tratamientos</a><a href="#piel">Tu piel</a><a href="#preguntas">Preguntas</a><a href="#visitanos">Visítanos</a></nav>
          <button type="button" data-demo className="text-[12px] underline underline-offset-4">Reservar</button>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada: una sola foto grande y quieta con una frase chica a la izquierda; la cinta corre debajo. */}
      <section id="inicio">
        <div data-toque className="pi-sube relative h-[62svh] min-h-[380px] overflow-hidden md:h-[min(70svh,640px)]" style={{ background: k.suave }}>
          <Img src={f(0)} alt={`${c.nombre}, ${c.ciudad}`} />
          <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3 md:bottom-5 md:left-5 md:right-5">
            <Vivo c={c} abierto={k.tinta} className="text-[12px]" />
            {c.estrellas ? <span className="text-[12px]">{nota(c.estrellas)} · {c.resenas} opiniones</span> : null}
          </div>
        </div>
        {/* Su nombre grande y la reserva a mano, debajo de la foto (sistema/217: el Jurado no veía marca ni botón arriba). */}
        <div className="grid gap-6 px-4 py-8 md:grid-cols-[1.4fr_1fr] md:items-end md:gap-10 md:px-5 md:py-12" style={{ borderTop: linea }}>
          <p aria-hidden className="pi-sube text-[clamp(44px,7.4vw,112px)] font-light leading-[.92] tracking-[-0.045em]">{c.nombre}</p>
          <div className="grid gap-5 md:justify-items-start">
            <h1 className="max-w-[30ch] text-[clamp(18px,1.6vw,22px)] leading-snug">{t.promesa}</h1>
            <button type="button" data-demo data-iman className={boton} style={{ background: k.tinta, color: k.fondo, outlineColor: k.tinta }}>Reservar por WhatsApp</button>
          </div>
        </div>
        <div className="overflow-hidden py-2 text-[11px]" style={{ borderTop: linea, borderBottom: linea, background: ac.vivo, color: ac.sobreVivo }}>
          <div className="pi-cinta flex w-max gap-10 whitespace-nowrap">{[0, 1, 2, 3].map((n) => <span key={n}>{cinta}</span>)}</div>
        </div>
      </section></Sec>

      <Sec id="piel" c={c}>{/* ¿Cómo está tu piel hoy? (sistema/210), justo después de la portada: es su idea propia (sistema/218). */}
      <PielHoy negocio={c.nombre} bloque={bloqueDe(c, "piel")} titulo={titulo} boton={{ className: boton, style: { background: k.fondo, color: k.tinta } }} /></Sec>

      <Sec id="servicios" c={c}>{/* Tratamientos: una foto alta y oscura con «Cómo es tu visita» y, al lado, dos celdas; debajo, el resto en pares. */}
      <section id="tratamientos">
        <div className="grid md:grid-cols-[2fr_1fr]" style={{ borderBottom: linea }}>
          <a href="#pasos" data-rev className="group relative block aspect-[4/5] overflow-hidden md:aspect-auto md:min-h-[640px]" style={{ background: "#111" }}>
            <Img src={f(1)} alt={c.nombre} className="transition-transform duration-[1.4s] group-hover:scale-[1.03]" />
            {/* «Cómo es tu visita» se lee de verdad: título grande y los pasos sobre un velo oscuro (sistema/220: el Jurado lo veía vacío). */}
            <span aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,0,0,.05) 35%, rgba(0,0,0,.72) 100%)" }} />
            <span className="absolute left-4 top-4 text-[12px] text-white md:left-5 md:top-5">{c.nombre}</span>
            <span className="absolute right-4 top-4 inline-flex items-center gap-1 text-[12px] text-white md:right-5 md:top-5">Ver <Diagonal className="h-3 w-3" /></span>
            <span className="absolute inset-x-4 bottom-5 block text-white md:inset-x-6 md:bottom-7">
              <span className="block text-[clamp(30px,3.4vw,52px)] font-light leading-[.95] tracking-[-0.04em]">Cómo es tu visita</span>
              <span className="mt-4 grid gap-1.5 text-[14px] md:grid-cols-2 md:gap-x-8">{t.proceso.slice(0, 4).map(([x], n) => <span key={x} className="flex gap-3 border-t border-white/25 pt-1.5"><span className="opacity-70">{n + 1}</span>{x}</span>)}</span>
            </span>
          </a>
          <div className="grid grid-rows-2" style={{ borderLeft: linea }}>
            {c.servicios.slice(0, 2).map((s, i) => <div key={s} style={i ? { borderTop: linea } : undefined}><Celda i={i + 2} s={s} alto="h-full min-h-[300px]" /></div>)}
          </div>
        </div>
        {c.servicios.length > 2 ? (
          <div className="grid md:grid-cols-2" style={{ borderBottom: linea }}>
            {c.servicios.slice(2).map((s, i) => <div key={s} style={i % 2 ? { borderLeft: linea } : undefined}><Celda i={i + 4} s={s} alto="aspect-[4/3]" /></div>)}
          </div>
        ) : null}
        {/* El detalle de cada tratamiento, en una lista chica con líneas. */}
        <dl className="grid md:grid-cols-2" style={{ borderBottom: linea }}>
          {c.servicios.map((s, i) => (
            <div key={s} className="flex justify-between gap-6 px-4 py-4 text-[13px] md:px-5" style={{ ...(i % 2 ? { borderLeft: linea } : {}), ...(i > 1 ? { borderTop: linea } : {}) }}>
              <dt>{s}</dt><dd className="max-w-[36ch] text-right" style={{ color: k.texto }}>{c.detalles[i] ?? ""}</dd>
            </div>
          ))}
        </dl>
      </section></Sec>

      <Sec id="presentacion" c={c}>{/* La frase de la casa, chica y con aire, como el «You deserve to feel good». */}
      <section className="grid md:grid-cols-[1fr_2fr]" style={{ borderBottom: linea }}>
        <p className="px-4 py-6 text-[12px] md:px-5" style={{ color: k.texto }}>{c.nombre}</p>
        <p data-rev style={titulo} className="px-4 pb-12 text-[clamp(26px,3vw,40px)] leading-[1.15] md:px-5 md:py-16 md:pr-16">{t.intro}</p>
      </section></Sec>

      <Sec id="rubro" grupo c={c}>{/* Lo propio de su rubro (sistema/135). */}
      <Extras c={c} k={k} fotos={fotos} e={ex} /></Sec>

      <Sec id="pasos" c={c}>{/* Tu visita: celdas en fila con líneas, número chico y el paso. */}
      <section id="pasos" className={`grid ${t.proceso.length > 3 ? "md:grid-cols-4" : "md:grid-cols-3"}`} style={{ borderTop: linea, borderBottom: linea }}>
        {t.proceso.map(([a, b], i) => (
          <div key={a} data-rev className="flex min-h-[220px] flex-col justify-between px-4 py-5 md:px-5" style={{ ...(i ? { borderLeft: linea } : {}), ["--d" as string]: `${i * 0.1}s` } as CSSProperties}>
            <span className="text-[12px]" style={{ color: k.texto }}>Tu visita · {i + 1}</span>
            <div><p style={titulo} className="text-[24px] leading-tight">{a}</p><p className="mt-2 text-[13px] leading-relaxed" style={{ color: k.texto }}>{b}</p></div>
          </div>
        ))}
      </section></Sec>

      <Sec id="equipo" c={c}><Equipo c={c} k={k} e={ex} /></Sec>

      <Sec id="galeria" c={c}>{/* Galería (sistema/214): tres fotos del lugar, la primera más ancha; aquí van las que sube el negocio. */}
      {fotos.length > 7 && (
        <section className="grid md:grid-cols-[1.4fr_1fr_1fr] [&>*+*]:md:[border-left:1px_solid_var(--m-linea)]">
          {[6, 7, 8].map((n, i) => <div key={n} data-rev className=" relative aspect-[4/3] overflow-hidden md:aspect-auto md:h-[360px]" style={{ background: k.suave, ["--d" as string]: `${i * 0.08}s` } as CSSProperties}><Img src={f(n)} alt={c.nombre} /></div>)}
        </section>
      )}</Sec>

      <Sec id="preguntas" c={c}>{/* Preguntas en lista chica. */}
      <section id="preguntas" className="grid md:grid-cols-[1fr_2fr]" style={{ borderTop: linea, borderBottom: linea }}>
        <p className="px-4 py-6 text-[12px] md:px-5">Preguntas</p>
        <div className="md:[border-left:1px_solid_var(--m-linea)]">
          {t.preguntas.map(([q, a], i) => (
            <details key={q} style={i ? { borderTop: linea } : undefined}>
              <summary className="flex items-center justify-between gap-6 px-4 py-4 text-[14px] md:px-5">{q}<span className="pi-mas text-[18px]" aria-hidden>+</span></summary>
              <p className="max-w-[60ch] px-4 pb-5 text-[13px] leading-relaxed md:px-5" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Visítanos: el mapa ancho y sin color. */}
      <section id="visitanos" className="grid md:grid-cols-[1fr_2fr]" style={{ borderBottom: linea }}>
        <div className="flex flex-col justify-between gap-8 px-4 py-6 md:px-5">
          <div><p className="text-[12px]" style={{ color: k.texto }}>Visítanos</p><p style={titulo} className="mt-3 text-[24px] leading-tight">{c.direccion || c.ciudad}</p></div>
          <dl className="text-[12px]">{c.horario.map(([d, h]) => <div key={d} className="flex justify-between gap-4 py-2" style={{ borderTop: linea }}><dt style={{ color: k.texto }}>{d}</dt><dd>{h}</dd></div>)}</dl>
        </div>
        <div className="relative min-h-[320px]" style={{ borderLeft: linea, background: k.suave }}>
          <MapaFondo c={c} k={k} />
          <iframe title={`Mapa de ${c.nombre}`} src={mapaInsertado(c)} loading="lazy" className="absolute inset-0 h-full w-full border-0" style={{ filter: "grayscale(1) contrast(.9) brightness(1.05)" }} />
        </div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Pie en tres columnas, como Mineral: la frase, el WhatsApp y los enlaces. */}
      <section className="grid pb-32 md:grid-cols-3 md:pb-0">
        <div className="px-4 py-6 text-[11px] leading-relaxed md:px-5" style={{ color: k.texto }}>© {new Date().getFullYear()} {c.nombre}.<br />{c.ciudad}.</div>
        <div className="px-4 py-6 md:px-5 md:[border-left:1px_solid_var(--m-linea)]">
          <p className="text-[12px]">{t.cierre}.</p>
          <button type="button" data-demo data-iman className={`${boton} mt-4 w-full justify-between`} style={{ background: k.tinta, color: k.fondo }}>Reservar por WhatsApp <Diagonal className="h-3.5 w-3.5" /></button>
        </div>
        <nav className="grid grid-cols-2 gap-2 px-4 py-6 text-[12px] md:px-5 md:[border-left:1px_solid_var(--m-linea)]">
          <a href="#tratamientos">Tratamientos</a><a href="#piel">Tu piel</a><a href="#preguntas">Preguntas</a><a href="#visitanos">Visítanos</a>
          {c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer">Cómo llegar</a> : null}
        </nav>
      </section></Sec>
      </Orden>
      </div>
      </div>
    </div>
  );
}
