// Plantilla «Bruma» (sistema/214), para dermatología y medicina estética. Como Synora: la portada es una foto grande en un
// marco redondeado; el titular enorme en mayúsculas a la izquierda, dos píldoras y los números a la derecha. Su firma
// (sistema/222): una lupa redonda que mira la piel de cerca, que se repite en las fotos redondas de los tratamientos. Archivo para todo. Lo propio: «¿Cómo está tu piel hoy?» propone el tratamiento.
import "@fontsource-variable/archivo/wght.css";
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { acentoDe } from "@anonymo/pipeline/src/prospectos/paleta.ts";
import { Orden, Sec } from "./Sec";
import { MapaFondo } from "./MapaFondo";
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

const sans: CSSProperties = { fontFamily: "'Archivo Variable', 'Helvetica Neue', Arial, sans-serif" };
const titulo: CSSProperties = { ...sans, fontWeight: 600, letterSpacing: "-0.035em" };
const enorme: CSSProperties = { ...sans, fontWeight: 500, fontStretch: "82%", letterSpacing: "-0.04em" };

function Img({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={alt} data-foto loading="lazy" className={`h-full w-full object-cover ${className}`} /> : <div className={`h-full w-full ${className}`} style={{ background: "linear-gradient(160deg, var(--m-cielo-0), var(--m-cielo-1))" }} />;
}

export function Bruma({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  // Su color de acento (sistema/216): el elegido o una variación del principal. De `c.paleta`: `k` son variables CSS.
  const ac = acentoDe(c.paleta, c.color2);
  const t = textosDe(c);
  const f = (i: number) => fotos.length ? fotos[i % fotos.length] : undefined;
  const pill = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-[13px] font-medium transition-[transform,opacity] duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
  const tarjeta = "overflow-hidden rounded-[18px] md:rounded-[22px]";
  const ex: EstiloExtras = { titulo, nombre: titulo, etiqueta: { ...sans, fontWeight: 500 }, radio: 18, tarjeta: { fondo: k.suave, texto: k.tinta }, destacada: { fondo: k.tinta, texto: k.fondo }, boton: pill, botonEstilo: { background: k.tinta, color: k.fondo }, ancho: "mx-auto max-w-[1320px] px-5 md:px-10" };
  return (
    <div style={{ ...sans, background: k.fondo, color: k.tinta, ["--m-fuente-titulo" as string]: "'Archivo Variable', Arial, sans-serif", ["--m-peso-titulo" as string]: 600, ["--m-estilo-titulo" as string]: "normal" } as CSSProperties} className="br min-h-screen overflow-x-clip antialiased">
      <Movimiento />
      <Magia />
      <style>{`
        [data-muestra]:has([data-saludo]) { --entrada: 2.7s; }
        /* Una misma luz para todas las fotos (sistema/222): neutra, apenas fría, poco saturada, como una sola sesión de estudio. */
        .br img[data-foto] { filter: grayscale(.18) sepia(.08) saturate(.78) contrast(1.02) brightness(1.03); }
        .br div:has(> img[data-foto]):not(.absolute) { position: relative; }
        .br div:has(> img[data-foto])::after { content: ""; position: absolute; inset: 0; pointer-events: none; mix-blend-mode: soft-light; background: color-mix(in srgb, var(--m-bloque) 26%, transparent); }
        @keyframes br-lupa { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(-4%, 3%); } }
        @keyframes br-anillo { from { opacity: 0; transform: scale(.6); } to { opacity: 1; transform: none; } }
        .br-lupa img { animation: br-lupa 16s ease-in-out infinite; }
        .br-anillo { animation: br-anillo 1.2s cubic-bezier(.16,1,.3,1) calc(var(--entrada, 0s) + .8s) both; }
        @keyframes br-sube { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: none; } }
        .br-sube { animation: br-sube 1.1s cubic-bezier(.16,1,.3,1) both; }
        .br-carril { scrollbar-width: none; } .br-carril::-webkit-scrollbar { display: none; }
        [data-mov] .br [data-rev]:not([data-visto]) { opacity: 0; transform: translateY(24px); }
        .br [data-rev] { transition: opacity 1s cubic-bezier(.16,1,.3,1), transform 1s cubic-bezier(.16,1,.3,1); transition-delay: var(--d, 0s); }
        .br details summary { list-style: none; cursor: pointer; } .br details summary::-webkit-details-marker { display: none; }
        .br details .br-mas { transition: transform .4s ease; } .br details[open] .br-mas { transform: rotate(45deg); }
        @media (prefers-reduced-motion: reduce) { .br-sube, .br-lupa img, .br-anillo { animation: none; } }
      `}</style>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada: la foto en su marco, la barra flotante arriba, el titular enorme, los números y la lupa (sistema/222). */}
      <section id="inicio" className="px-3 pt-3 md:px-6 md:pt-5">
        <div data-toque className={`${tarjeta} relative mx-auto min-h-[92svh] max-w-[1440px] md:min-h-[min(92svh,860px)]`} style={{ background: k.suave }}>
          {/* Como Synora (sistema/221): en escritorio la foto llena el marco, volteada para que la persona quede a la derecha, y el titular blanco va a la izquierda sobre la bruma; en el celular la foto va abajo y el titular oscuro arriba. */}
          <div data-paralaje="0.06" className="absolute inset-x-0 bottom-[-6%] top-[58%] [mask-image:linear-gradient(180deg,transparent,black_22%)] md:-top-[6%] md:[mask-image:none]"><Img src={f(0)} alt={`${c.nombre}, ${c.ciudad}`} className="object-[40%_22%] md:-scale-x-100 md:object-[20%_30%]" /></div>
          {/* La firma de Bruma (sistema/222): una lupa redonda que mira la piel de cerca, con su línea y su nota. Reemplaza la
              bruma pastel, que el Jurado veía como un degradado por defecto. */}
          <figure aria-hidden className="br-anillo pointer-events-none absolute bottom-[8%] right-[6%] z-10 md:bottom-[12%] md:right-[42%]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <div className="br-lupa relative h-[132px] w-[132px] overflow-hidden rounded-full md:h-[200px] md:w-[200px]" style={{ boxShadow: "0 0 0 1px rgba(255,255,255,.9), 0 0 0 7px rgba(255,255,255,.18), 0 20px 50px rgba(20,16,28,.25)", background: k.suave }}>{f(0) ? <img src={f(0)} alt="" data-foto loading="lazy" className="absolute max-w-none object-cover" style={{ width: "420%", height: "420%", left: "-174%", top: "-154%", objectPosition: "0% 50%" }} /> : null}</div>
            <span className="absolute -right-14 top-1/2 hidden h-px w-14 bg-white/90 md:block" /><span className="absolute -right-[60px] top-1/2 hidden h-2 w-2 -translate-y-1/2 rounded-full bg-white md:block" />
            <figcaption className="mt-3 text-center text-[11px] font-medium text-white [text-shadow:0_1px_10px_rgba(0,0,0,.4)]">Tu piel, de cerca</figcaption>
          </figure>
          {/* En escritorio un velo a la izquierda para que el titular blanco se lea sobre la bruma (sistema/221). */}
          <div aria-hidden className="absolute inset-0 hidden md:block" style={{ background: "linear-gradient(90deg, rgba(28,26,36,.42), rgba(28,26,36,.12) 45%, transparent 70%)" }} />
          <header data-cabecera className="absolute inset-x-3 top-3 z-20 md:inset-x-6 md:top-5">
            <div className="flex h-12 items-center justify-between gap-4 rounded-full px-5" style={{ background: "rgba(255,255,255,.55)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.6)" }}>
              <a href="#inicio" className="truncate text-[15px] font-semibold tracking-[-0.02em]">{c.nombre}</a>
              <nav className="hidden items-center gap-6 text-[13px] lg:flex"><a href="#tratamientos">Tratamientos</a><a href="#piel">Tu piel</a><a href="#equipo">Especialistas</a><a href="#visitanos">Dónde</a></nav>
              <button type="button" data-demo className={`${pill} min-h-9`} style={{ background: k.tinta, color: k.fondo }}>Agendar cita</button>
            </div>
          </header>
          <div className="relative z-10 grid min-h-[inherit] grid-rows-[1fr_auto] px-5 pb-6 pt-28 md:px-10 md:pb-10 md:pt-36">
            <div className="flex flex-col justify-between gap-10 md:flex-row">
              <div>
                <p className="br-sube text-[12px] font-medium" style={{ color: k.tinta, animationDelay: "calc(var(--entrada, 0s) + .1s)" }}>{c.rubro.charAt(0).toUpperCase() + c.rubro.slice(1)} · {c.ciudad}</p>
                <h1 style={enorme} className="br-sube mt-3 max-w-[11ch] text-balance text-[clamp(48px,7vw,104px)] uppercase leading-[.9] text-[color:var(--m-tinta)] md:text-white md:[text-shadow:0_2px_30px_rgba(40,30,60,.18)]" >{t.promesa.replace(/\.$/, "")}</h1>
                <div className="br-sube mt-7 flex flex-wrap gap-2" style={{ animationDelay: "calc(var(--entrada, 0s) + .4s)" }}>
                  <button type="button" data-demo data-iman className={pill} style={{ background: k.tinta, color: k.fondo, outlineColor: k.tinta }}>Agendar una cita</button>
                  <a href="#equipo" className={pill} style={c.color2 ? { background: ac.vivo, color: ac.sobreVivo } : { background: "#FFFFFF", color: k.tinta }}>Conoce a tu especialista</a>
                </div>
                <div className="br-sube mt-4" style={{ animationDelay: "calc(var(--entrada, 0s) + .5s)" }}><Vivo c={c} abierto={k.acento} className="text-[13px] text-[color:var(--m-tinta)] md:text-white" /></div>
              </div>
              {c.estrellas ? (
                <dl className="br-sube hidden gap-8 self-start text-white md:flex md:flex-col md:items-end md:gap-6 md:text-right" style={{ animationDelay: "calc(var(--entrada, 0s) + .6s)", textShadow: "0 1px 14px rgba(0,0,0,.4)" }}>
                  <div><dd className="text-[clamp(30px,3vw,44px)] font-medium leading-none tracking-[-0.04em]">{nota(c.estrellas)}/5</dd><dt className="mt-1 text-[11px] opacity-85">nota en Google</dt></div>
                  <div><dd className="text-[clamp(30px,3vw,44px)] font-medium leading-none tracking-[-0.04em]">{c.resenas}</dd><dt className="mt-1 text-[11px] opacity-85">pacientes opinaron</dt></div>
                </dl>
              ) : null}
            </div>
            <p className="br-sube mt-10 hidden max-w-[40ch] text-[14px] leading-relaxed text-white md:block" style={{ animationDelay: "calc(var(--entrada, 0s) + .7s)" }}>{c.bajada}</p>
          </div>
        </div>
      </section></Sec>

      <Sec id="servicios" c={c}>{/* Tratamientos (sistema/222): filas con una foto redonda, como la lupa de la portada, en vez de cuatro tarjetas
           iguales. El nombre grande, su detalle y la acción; tocar la fila arma el mensaje. */}
      <section id="tratamientos" className="mx-auto max-w-[1320px] px-5 py-16 md:px-10 md:py-24">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-end">
          <h2 data-rev style={enorme} className="max-w-[14ch] text-[clamp(36px,4.6vw,68px)] uppercase leading-[.92]">Todo lo que tu piel necesita</h2>
          <p className="max-w-[52ch] text-[15px] leading-relaxed md:justify-self-end" style={{ color: k.texto }}>{t.intro}</p>
        </div>
        <div className="mt-12" style={{ borderTop: `1px solid ${k.linea}` }}>
          {c.servicios.map((s, i) => (
            <button key={s} type="button" data-demo data-mensaje={`Hola ${c.nombre}, quisiera una cita para: ${s}.`} data-rev className="group grid w-full grid-cols-[72px_minmax(0,1fr)] items-center gap-x-5 gap-y-2 py-6 text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 md:grid-cols-[112px_minmax(0,1.1fr)_minmax(0,1fr)_auto] md:gap-x-10 md:py-8" style={{ borderBottom: `1px solid ${k.linea}`, ["--d" as string]: `${i * 0.05}s` } as CSSProperties}>
              <span className="row-span-2 block h-[72px] w-[72px] overflow-hidden rounded-full transition-transform duration-700 group-hover:scale-105 md:row-span-1 md:h-[112px] md:w-[112px]" style={{ background: k.suave, boxShadow: `0 0 0 1px ${k.linea}` }}><Img src={f(i + 1)} alt="" /></span>
              <span style={enorme} className="text-[clamp(24px,2.6vw,38px)] uppercase leading-[.95]">{s}</span>
              {c.detalles[i] ? <span className="text-[14px] leading-relaxed" style={{ color: k.texto }}>{c.detalles[i]}</span> : <span />}
              <span className="hidden h-11 items-center rounded-full px-5 text-[13px] font-medium md:inline-flex" style={{ background: k.tinta, color: k.fondo }}>Agendar</span>
            </button>
          ))}
        </div>
      </section></Sec>

      <Sec id="piel" c={c}>{/* ¿Cómo está tu piel hoy? (sistema/210). */}
      <PielHoy negocio={c.nombre} bloque={bloqueDe(c, "piel")} titulo={titulo} boton={{ className: pill, style: { background: k.fondo, color: k.tinta } }} /></Sec>

      <Sec id="equipo" c={c}><Equipo c={c} k={k} e={ex} /></Sec>

      <Sec id="rubro" grupo c={c}>{/* Lo propio de su rubro (sistema/135). */}
      <Extras c={c} k={k} fotos={fotos} e={ex} /></Sec>

      <Sec id="pasos" c={c}>{/* Tu primera cita (sistema/222): una línea de tiempo, no tarjetas; en el celular la línea baja por la izquierda. */}
      <section className="mx-auto max-w-[1320px] px-5 py-14 md:px-10 md:py-20">
        <h2 data-rev style={titulo} className="text-[clamp(32px,3.6vw,50px)] leading-[1.02]">Tu primera cita</h2>
        <div className="relative mt-10 pl-8 md:pl-0 md:pt-10">
          <span aria-hidden className="absolute bottom-2 left-[7px] top-2 w-px md:bottom-auto md:left-0 md:right-0 md:top-[7px] md:h-px md:w-auto" style={{ background: k.tinta }} />
          <ol className="grid gap-8 md:grid-cols-[repeat(var(--n),minmax(0,1fr))]" style={{ ["--n" as string]: t.proceso.length } as CSSProperties}>
            {t.proceso.map(([a, b], i) => (
              <li key={a} data-rev className="relative" style={{ ["--d" as string]: `${i * 0.1}s` } as CSSProperties}>
                <span aria-hidden className="absolute -left-8 top-1 h-[15px] w-[15px] rounded-full md:-top-10 md:left-0" style={{ background: i === 0 ? k.tinta : k.fondo, boxShadow: `inset 0 0 0 1px ${k.tinta}` }} />
                <p className="text-[12px] font-medium" style={{ color: k.texto }}>Paso {i + 1}</p>
                <p className="mt-1 text-[22px] font-semibold tracking-[-0.02em]">{a}</p>
                <p className="mt-2 max-w-[34ch] text-[14px] leading-relaxed" style={{ color: k.texto }}>{b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section></Sec>

      <Sec id="galeria" c={c}>{/* Galería (sistema/214): tres fotos del lugar, la primera más ancha; aquí van las que sube el negocio. */}
      {fotos.length > 7 && (
        <section className="mx-auto grid max-w-[1320px] gap-3 px-5 py-10 md:grid-cols-[1.4fr_1fr_1fr] md:px-10">
          {[6, 7, 8].map((n, i) => <div key={n} data-rev className="rounded-[18px] relative aspect-[4/3] overflow-hidden md:aspect-auto md:h-[360px]" style={{ background: k.suave, ["--d" as string]: `${i * 0.08}s` } as CSSProperties}><Img src={f(n)} alt={c.nombre} /></div>)}
        </section>
      )}</Sec>

      <Sec id="preguntas" c={c}>{/* Preguntas. */}
      <section id="preguntas" className="mx-auto grid max-w-[1320px] gap-8 px-5 py-14 md:grid-cols-[1fr_1.6fr] md:px-10 md:py-20">
        <h2 data-rev style={titulo} className="text-[clamp(32px,3.6vw,50px)] leading-[1.02]">Preguntas</h2>
        <div style={{ borderTop: `1px solid ${k.linea}` }}>
          {t.preguntas.map(([q, a]) => (
            <details key={q} data-rev style={{ borderBottom: `1px solid ${k.linea}` }}>
              <summary className="flex items-center justify-between gap-6 py-5"><span className="text-[17px] font-medium">{q}</span><span className="br-mas text-[22px] font-light" aria-hidden>+</span></summary>
              <p className="max-w-[56ch] pb-6 text-[15px] leading-relaxed" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Dónde: el mapa en su marco con la dirección encima, en una tarjeta de vidrio. */}
      <section id="visitanos" className="px-3 md:px-6">
        <div className={`${tarjeta} relative mx-auto min-h-[480px] max-w-[1440px]`} style={{ background: k.suave }}>
          <MapaFondo c={c} k={k} />
          <iframe title={`Mapa de ${c.nombre}`} src={mapaInsertado(c)} loading="lazy" className="absolute inset-0 h-full w-full border-0" style={{ filter: "grayscale(.7) contrast(.92)" }} />
          <div className="absolute bottom-4 left-4 right-4 rounded-[18px] p-5 md:right-auto md:w-[360px] md:p-6" style={{ background: "rgba(255,255,255,.82)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}>
            <p style={titulo} className="text-[22px] leading-tight">{c.direccion || c.ciudad}</p>
            <dl className="mt-4 text-[13px]">{c.horario.map(([d, h]) => <div key={d} className="flex justify-between gap-4 py-1.5" style={{ borderTop: `1px solid ${k.linea}` }}><dt style={{ color: k.texto }}>{d}</dt><dd>{h}</dd></div>)}</dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" data-demo className={pill} style={{ background: k.tinta, color: k.fondo }}>Escribir por WhatsApp</button>
              {c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer" className={pill} style={{ boxShadow: `inset 0 0 0 1px ${k.linea}` }}>Cómo llegar</a> : null}
            </div>
          </div>
        </div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre: la bruma de color otra vez, con el titular y una acción. */}
      <section className="px-3 pb-36 pt-6 md:px-6 md:pb-40">
        <div className={`${tarjeta} relative mx-auto max-w-[1440px] px-6 py-20 text-center md:py-28`} style={{ background: k.suave }}>
          <div aria-hidden data-rev className="mx-auto mb-10 h-[120px] w-[120px] overflow-hidden rounded-full md:h-[150px] md:w-[150px]" style={{ boxShadow: `0 0 0 1px ${k.tinta}, 0 0 0 8px ${k.fondo}` }}><Img src={f(5)} alt="" /></div>
          <p data-rev style={enorme} className="mx-auto max-w-[14ch] text-[clamp(40px,6vw,88px)] uppercase leading-[.92]">{t.cierre}</p>
          <button type="button" data-demo data-iman className={`${pill} mt-8`} style={{ background: k.tinta, color: k.fondo }}>Agendar por WhatsApp</button>
          <p className="mt-10 text-[12px]" style={{ color: k.texto }}>© {new Date().getFullYear()} {c.nombre} · {c.ciudad}</p>
        </div>
      </section></Sec>
      </Orden>
    </div>
  );
}
