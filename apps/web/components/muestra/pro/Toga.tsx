// Plantilla pro «Toga» (sistema/133): sobria y con autoridad, para abogados, notarías, contadores y consultoras.
// Libre Caslon con Hanken Grotesk, marfil, azul tinta y vino. Se lee como una revista jurídica: titular con letra capital,
// un sello que gira despacio, áreas con el signo §, una línea de tiempo que se dibuja, citas grandes y mucho orden.
import "@fontsource/libre-caslon-text/400.css";
import "@fontsource/libre-caslon-text/400-italic.css";
import "@fontsource/libre-caslon-text/700.css";
import "@fontsource-variable/hanken-grotesk/wght.css";
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import type { Paleta } from "../estilos";
import { RAZONES } from "../estilos";
import { nota } from "../Cielo";
import { textosDe } from "./textos";
import { Movimiento } from "./Movimiento";
import { Magia } from "./Magia";
import { Vivo } from "./Vivo";
import { Extras, type EstiloExtras } from "./Extras";
import { Equipo } from "./Equipo";
import { Img, Mapa, estiloBase, tras, Luz, v } from "./comun";
import { Orden, Sec } from "./Sec";
import { PrimeraReunion } from "./PrimeraReunion";
import { bloqueDe } from "./bloques";

const caslon: CSSProperties = { fontFamily: "'Libre Caslon Text', 'Baskerville', Georgia, serif", fontWeight: 400 };
const cursiva: CSSProperties = { ...caslon, fontStyle: "italic" };
const cuerpo: CSSProperties = { fontFamily: "'Hanken Grotesk Variable', 'Helvetica Neue', Arial, sans-serif" };

export function Toga({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  const t = textosDe(c);
  const f = (i: number) => (fotos.length ? fotos[i % fotos.length] : undefined);
  const razones = RAZONES[c.tono];
  const etiqueta = "text-[12px] font-semibold uppercase tracking-[.2em]";
  const boton = "inline-flex min-h-[52px] items-center justify-center px-7 text-[14px] font-semibold tracking-[.02em] transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4";
  const [capital, ...resto] = t.promesa;
  // El estilo de las secciones de listas y de «Quién atiende» (sistema/204).
  const ex: EstiloExtras = { titulo: caslon, tituloClase: "text-[clamp(40px,4.8vw,72px)] leading-[1.02]", nombre: caslon, etiqueta: { fontWeight: 600, textTransform: "uppercase", letterSpacing: ".16em", fontSize: 12 }, radio: 0, tarjeta: { fondo: k.fondo, texto: k.tinta, borde: k.linea }, destacada: { fondo: k.bloque, texto: k.sobreBloque }, boton: boton, botonEstilo: { background: k.acento, color: k.sobreAcento }, ancho: "mx-auto max-w-[1320px] px-5 md:px-10" };
  return (
    <div style={{ ...cuerpo, background: k.fondo, color: k.tinta, ["--m-fuente-titulo" as string]: "'Libre Caslon Text', Georgia, serif", ["--m-peso-titulo" as string]: 400, ["--m-estilo-titulo" as string]: "normal" } as CSSProperties} className="tg min-h-screen overflow-x-clip pb-40 antialiased">
      <Movimiento />
      <Magia />
      <style>{`${estiloBase("tg", "opacity: 0; transform: translateY(20px);")}
        @keyframes tg-aparece { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        @keyframes tg-regla { from { transform: scaleX(0); } to { transform: none; } }
        @keyframes tg-gira { to { transform: rotate(360deg); } }
        .tg-aparece { animation: tg-aparece 1.2s cubic-bezier(.16,1,.3,1) both; }
        .tg-regla { transform-origin: left; animation: tg-regla 1.4s cubic-bezier(.7,0,.2,1) both; }
        .tg-gira { animation: tg-gira 60s linear infinite; }
        .tg-linea { transform-origin: top; transform: scaleY(var(--p, 1)); }
        .tg img[data-foto] { filter: grayscale(.55) contrast(1.05) brightness(.95) sepia(.12); }
        .tg div:has(> img[data-foto])::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: var(--m-bloque); mix-blend-mode: soft-light; opacity: .5; }
        .tg details[open] { background: color-mix(in srgb, var(--m-suave) 70%, transparent); }
        .tg [data-cabecera][data-bajo="1"] { background: var(--m-fondo); box-shadow: 0 1px 0 var(--m-linea); }
        /* La portada viva (sistema/149): la letra capital se escribe con tinta que se asienta, y el sello cae como un timbre. */
        @keyframes tg-tinta { from { filter: blur(14px); opacity: 0; scale: 1.25; } 60% { filter: blur(1px); opacity: 1; } to { filter: none; scale: 1; } }
        @keyframes tg-mancha { from { scale: .2; opacity: 0; } 30% { opacity: .22; } to { scale: 1.6; opacity: 0; } }
        .tg-tinta { display: inline-block; animation: tg-tinta 1.4s cubic-bezier(.2,.7,.2,1) calc(var(--entrada, 0s) + .15s) both; }
        .tg-mancha { animation: tg-mancha 1.8s ease-out calc(var(--entrada, 0s) + .2s) both; }
        @keyframes tg-timbre { 0% { scale: 2.4; opacity: 0; rotate: -14deg; } 55% { scale: .94; opacity: 1; rotate: 3deg; } 70% { scale: 1.02; } 100% { scale: 1; rotate: 0deg; } }
        .tg-timbre { animation: tg-timbre .7s cubic-bezier(.3,1.4,.5,1) calc(var(--entrada, 0s) + 1.1s) both; }
        @media (prefers-reduced-motion: reduce) { .tg-aparece, .tg-regla, .tg-gira, .tg-tinta, .tg-mancha, .tg-timbre { animation: none; } .tg-mancha { display: none; } }
      `}</style>

      <div className="px-5 py-2 text-center text-[12px] tracking-[.06em] md:px-10" style={{ background: k.bloque, color: k.sobreBloque }}>Atención con cita previa{c.telefono ? ` · ${c.telefono}` : ""} · Presencial y en línea</div>

      <header data-cabecera className="sticky top-0 z-30 transition-[box-shadow] duration-300">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 px-5 md:h-20 md:px-10">
          <span style={caslon} className="min-w-0 truncate text-[20px] md:text-[24px]">{c.nombre}</span>
          <nav className="hidden items-center gap-8 text-[14px] font-medium lg:flex" style={{ color: k.texto }}><a href="#areas">Áreas</a><a href="#proceso">Cómo trabajamos</a><a href="#preguntas">Preguntas</a><a href="#visitanos">Oficina</a></nav>
          <button type="button" data-demo className={`${boton} min-h-11 shrink-0 px-5`} style={{ background: k.bloque, color: k.sobreBloque }}>Agendar reunión</button>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada: titular con letra capital y una foto con su sello. */}
      <section id="inicio" className="mx-auto max-w-[1320px] px-5 pt-10 md:px-10 md:pt-16">
        <div className="tg-regla h-[3px]" style={{ background: k.tinta, animationDelay: tras(0) }} />
        <div className="flex justify-between py-3 text-[12px] font-semibold uppercase tracking-[.2em]" style={{ color: k.texto }}><span>{c.rubro}</span><span>{c.ciudad}</span></div>
        <div className="h-px" style={{ background: k.tinta }} />
        <div className="grid gap-12 pt-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16 md:pt-16">
          <div>
            <h1 style={caslon} className="tg-aparece text-[clamp(42px,5.6vw,88px)] leading-[1.02] tracking-[-0.02em]">
              <span className="relative float-left mr-3 mt-[.06em] text-[2.6em] leading-[.78]" style={{ ...caslon, fontWeight: 700, color: k.acento }}><span aria-hidden className="tg-mancha pointer-events-none absolute left-1/2 top-1/2 -ml-[.6em] -mt-[.6em] h-[1.2em] w-[1.2em] rounded-full" style={{ background: k.acento }} /><span className="tg-tinta relative">{capital}</span></span>{resto.join("")}
            </h1>
            <p className="tg-aparece clear-both mt-8 max-w-[46ch] text-[18px] leading-[1.7]" style={{ color: k.texto, animationDelay: tras(0.4) }}>{t.intro}</p>
            <div className="tg-aparece mt-9 flex flex-wrap items-center gap-4" style={{ animationDelay: tras(0.55) }}>
              <button type="button" data-demo data-iman className={boton} style={{ background: k.acento, color: k.sobreAcento }}>Agendar una reunión</button>
              {c.estrellas ? <span className="text-[15px]" style={{ color: k.texto }}><span style={caslon} className="text-[22px]" >{nota(c.estrellas)}</span> de 5 · {c.resenas} opiniones en Google</span> : null}
            </div>
            <div className="tg-aparece mt-5" style={{ animationDelay: tras(0.6) }}><Vivo c={c} abierto={k.acento} className="text-[13px] font-semibold uppercase tracking-[.14em]" style={{ color: k.texto }} /></div>
          </div>
          {/* El índice del estudio (sistema/205): sus áreas como párrafos numerados. Antes, una foto de banco de manos escribiendo. */}
          <div className="relative self-start">
            <div className="tg-aparece relative px-6 pb-24 pt-8 md:px-10 md:pb-28 md:pt-10" style={{ background: k.suave, boxShadow: `inset 0 0 0 1px ${k.linea}`, animationDelay: tras(0.25) }}>
              <p className="text-[12px] font-semibold uppercase tracking-[.2em]" style={{ color: k.texto }}>Índice · en qué le ayudamos</p>
              <ol className="mt-5">
                {c.servicios.slice(0, 6).map((s, i) => (
                  <li key={s} className="tg-aparece" style={{ animationDelay: tras(0.4 + i * 0.08), borderTop: `1px solid ${k.linea}` }}>
                    <a href="#areas" className="group flex items-baseline gap-4 py-4">
                      <span style={{ ...caslon, color: k.acento }} className="w-10 shrink-0 text-[18px]">§ {i + 1}</span>
                      <span style={caslon} className="min-w-0 text-[clamp(20px,1.9vw,26px)] leading-tight transition-transform duration-300 group-hover:translate-x-1">{s}</span>
                      <span aria-hidden className="mb-1.5 hidden flex-1 border-b border-dotted sm:block" style={{ borderColor: k.texto, opacity: 0.4 }} />
                      <span aria-hidden className="shrink-0 text-[13px] font-semibold" style={{ color: k.texto }}>{String(i + 1).padStart(2, "0")}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
            <div data-arrastra="0" className="tg-timbre absolute -bottom-14 right-4 z-10 grid h-32 w-32 place-items-center rounded-full md:-bottom-16 md:right-8 md:h-40 md:w-40" style={{ background: k.fondo }}>
              <svg aria-hidden viewBox="0 0 200 200" className="tg-gira absolute inset-2">
                <defs><path id="tg-c" d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0" /></defs>
                <circle cx="100" cy="100" r="94" fill="none" stroke={k.tinta} strokeWidth="1" /><circle cx="100" cy="100" r="54" fill="none" stroke={k.tinta} strokeWidth="1" />
                <text style={{ ...caslon, fontSize: 14, letterSpacing: 2.5, fill: k.tinta }}><textPath href="#tg-c" textLength="450" lengthAdjust="spacing">{`${c.rubro.toUpperCase()} · ${c.ciudad.toUpperCase()} · CLARIDAD · CRITERIO · `}</textPath></text>
              </svg>
              <span style={{ ...caslon, color: k.acento }} className="relative text-[34px]">§</span>
            </div>
          </div>
        </div>
      </section></Sec>

      <Sec id="presentacion" c={c}>{/* Tres compromisos. */}
      {/* Tres compromisos (sistema/206): uno debajo del otro, como cláusulas, en vez de tres columnas iguales. */}
      <section className="mx-auto mt-24 max-w-[1100px] px-5 md:mt-32 md:px-10">
        {razones.map(([a, b], i) => (
          <div key={a} data-rev className="grid gap-3 py-8 md:grid-cols-[180px_minmax(0,1fr)_minmax(0,1fr)] md:gap-10 md:py-10" style={v({ borderTop: `1px solid ${k.linea}`, "--d": `${i * 0.1}s` })}>
            <p style={{ ...cursiva, color: k.acento }} className="text-[24px] md:text-[28px]">{["Primero", "Segundo", "Tercero"][i]}</p>
            <p style={caslon} className="text-[28px] leading-tight md:text-[32px]">{a}</p>
            <p className="text-[16px] leading-[1.7] md:pt-1.5" style={{ color: k.texto }}>{b}</p>
          </div>
        ))}
      </section></Sec>

      <Sec id="servicios" c={c}>{/* Áreas de práctica. */}
      <section id="areas" className="mx-auto max-w-[1320px] px-5 py-24 md:px-10 md:py-36">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className={etiqueta} style={{ color: k.acento }}>Áreas de práctica</p>
            <h2 data-rev style={caslon} className="mt-5 text-[clamp(40px,4.8vw,72px)] leading-[1.02]">En qué podemos ayudarle</h2>
            <p data-rev className="mt-6 max-w-[36ch] text-[16px] leading-[1.7]" style={{ color: k.texto }}>{t.motivos.join(" · ")}</p>
          </div>
          <div className="border-t" style={{ borderColor: k.tinta }}>
            {c.servicios.map((s, i) => (
              <details key={s} data-rev className="border-b px-2 transition-colors duration-300 md:px-4" style={v({ borderColor: k.linea, "--d": `${i * 0.06}s` })} open={i === 0}>
                <summary className="flex items-center gap-6 py-7">
                  <span style={{ ...caslon, color: k.acento }} className="w-14 text-[20px]">§ {String(i + 1).padStart(2, "0")}</span>
                  <span style={caslon} className="flex-1 text-[clamp(24px,2.6vw,36px)] leading-tight">{s}</span>
                  <span className="tg-mas text-[24px] font-light">+</span>
                </summary>
                <div className="grid gap-6 pb-8 pl-0 md:grid-cols-[1fr_200px] md:pl-20">
                  <p className="text-[17px] leading-[1.7]" style={{ color: k.texto }}>{c.detalles[i] || "Plazos y costos claros antes de empezar."}</p>
                  <div className="relative aspect-[4/3] overflow-hidden"><Img src={f(i + 1)} alt={s} /></div>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section></Sec>

      <Sec id="reunion" c={c}>{/* Su primera reunión: qué llevar, para ir marcando (sistema/192). */}
      <PrimeraReunion negocio={c.nombre} bloque={bloqueDe(c, "reunion")} titulo={caslon} cursiva={cursiva} etiqueta={etiqueta} boton={{ className: boton, style: { background: k.acento, color: k.sobreAcento } }} /></Sec>

      <Sec id="rubro" grupo c={c}>{/* Lo propio de su rubro (sistema/135). */}
      <Extras c={c} k={k} fotos={fotos} e={ex} /></Sec>

      <Sec id="frase" c={c}>{/* Cita grande. */}
      <section className="px-5 py-24 md:px-10 md:py-36" style={{ background: k.bloque, color: k.sobreBloque }}>
        <div className="mx-auto max-w-[1100px]">
          <p aria-hidden style={{ ...caslon, color: k.acento }} className="text-[120px] leading-[.5] md:text-[180px]">“</p>
          <Luz texto="Un buen asesor no le dice lo que quiere oír. Le dice lo que necesita saber, a tiempo y con claridad." className="tg-luz mt-6 text-[clamp(32px,4.4vw,64px)] leading-[1.15]" style={cursiva} />
        </div>
      </section></Sec>

      <Sec id="pasos" c={c}>{/* Cómo trabajamos: línea de tiempo que se dibuja. */}
      <section id="proceso" className="mx-auto max-w-[1100px] px-5 pb-24 pt-16 md:px-10 md:pb-36 md:pt-24">
        <p className={etiqueta} style={{ color: k.acento }}>Cómo trabajamos</p>
        <h2 data-rev style={caslon} className="mt-5 text-[clamp(40px,4.8vw,72px)] leading-[1.02]">De la primera reunión al cierre</h2>
        <ol data-progreso className="relative mt-14 pl-12 md:pl-20">
          <span aria-hidden className="absolute bottom-2 left-[11px] top-2 w-px md:left-[19px]" style={{ background: k.linea }} />
          <span aria-hidden className="tg-linea absolute bottom-2 left-[11px] top-2 w-px md:left-[19px]" style={{ background: k.acento }} />
          {t.proceso.map(([a, b], i) => (
            <li key={a} data-rev className="relative pb-14 last:pb-0">
              <span aria-hidden className="absolute -left-12 top-1 h-6 w-6 rotate-45 md:-left-20 md:h-10 md:w-10" style={{ background: k.fondo, border: `1px solid ${k.acento}` }} />
              <p style={{ ...cursiva, color: k.acento }} className="text-[18px]">Paso {i + 1}</p>
              <p style={caslon} className="mt-2 text-[30px] leading-tight">{a}</p>
              <p className="mt-3 max-w-[50ch] text-[17px] leading-[1.7]" style={{ color: k.texto }}>{b}</p>
            </li>
          ))}
        </ol>
      </section></Sec>

      <Sec id="galeria" c={c}>{/* La oficina. */}
      {fotos.length > 2 && (
        <section aria-label="La oficina" className="mx-auto grid max-w-[1320px] gap-4 px-5 md:grid-cols-3 md:px-10">
          {[2, 3, 4].map((i, j) => (
            <figure key={j} data-rev style={v({ "--d": `${j * 0.1}s` })}>
              <div className={`relative overflow-hidden ${j === 1 ? "aspect-[3/4]" : "aspect-[4/5] md:mt-16"}`}><Img src={f(i)} alt={c.nombre} /></div>
              <figcaption style={cursiva} className="mt-3 text-[15px]" >{["La oficina", "Cada caso, con su tiempo", "Documentos en orden"][j]}</figcaption>
            </figure>
          ))}
        </section>
      )}</Sec>

      <Sec id="equipo" c={c}><Equipo c={c} k={k} e={ex} /></Sec>

      <Sec id="preguntas" c={c}>{/* Preguntas. */}
      <section id="preguntas" className="mx-auto max-w-[1320px] px-5 md:px-10">
        <h2 data-rev style={caslon} className="text-[clamp(40px,4.8vw,72px)] leading-[1.02]">Preguntas frecuentes</h2>
        <div className="mt-10 grid gap-x-12 md:grid-cols-2">
          {t.preguntas.map(([q, a]) => (
            <details key={q} data-rev className="border-t px-2" style={{ borderColor: k.linea }}>
              <summary className="flex items-start justify-between gap-6 py-6"><span style={caslon} className="text-[22px] leading-snug">{q}</span><span className="tg-mas text-[22px] font-light">+</span></summary>
              <p className="pb-7 text-[16px] leading-[1.7]" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Oficina. */}
      <section id="visitanos" className="mx-auto mt-24 grid max-w-[1320px] gap-4 px-5 md:mt-36 md:grid-cols-[1fr_1.3fr] md:px-10">
        <div className="p-8 md:p-12" style={{ background: k.bloque, color: k.sobreBloque }}>
          <p className={etiqueta} style={{ color: k.acento === k.bloque ? k.sobreBloque : "color-mix(in srgb, var(--m-sobreBloque) 75%, transparent)" }}>Oficina</p>
          <p style={caslon} className="mt-5 text-[clamp(30px,3vw,44px)] leading-tight">{c.direccion || c.ciudad}</p>
          {c.telefono ? <p className="mt-2 text-[16px] opacity-75">{c.telefono}</p> : null}
          <dl className="mt-8">{c.horario.map(([d, h]) => <div key={d} className="flex justify-between gap-4 border-t py-4 text-[15px]" style={{ borderColor: "color-mix(in srgb, var(--m-sobreBloque) 22%, transparent)" }}><dt className="opacity-75">{d}</dt><dd>{h}</dd></div>)}</dl>
          <button type="button" data-demo className={`${boton} mt-8`} style={{ background: k.sobreBloque, color: k.bloque }}>Escribir por WhatsApp</button>
        </div>
        <div data-rev className="relative min-h-[420px] overflow-hidden"><Mapa c={c} filtro="grayscale(1) sepia(.15) contrast(.95)" /></div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre. */}
      <section className="mx-auto max-w-[1320px] px-5 pt-24 text-center md:px-10 md:pt-36">
        <div className="mx-auto h-px w-24" style={{ background: k.acento }} />
        <p data-rev style={caslon} className="mx-auto mt-10 max-w-[16ch] text-[clamp(48px,7.4vw,116px)] leading-[1]">{t.cierre}</p>
        <button type="button" data-demo data-iman className={`${boton} mt-10 min-h-14 px-9`} style={{ background: k.acento, color: k.sobreAcento }}>Agendar por WhatsApp</button>
        <p className="mt-16 text-[13px]" style={{ color: k.texto }}>© {new Date().getFullYear()} {c.nombre} · {c.ciudad}</p>
      </section></Sec>
      </Orden>
    </div>
  );
}
