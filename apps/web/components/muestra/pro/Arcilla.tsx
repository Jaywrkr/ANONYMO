// Plantilla «Arcilla» (sistema/214), para yoga y pilates: la segunda opción, como OOMA. Arena y arcilla; un
// marco de arena con el titular espaciado a la izquierda y la clase en un arco a la derecha, que se dibuja al entrar (sistema/222);
// tarjetas redondeadas y etiquetas en IBM Plex Mono.
// Lo propio: «Encuentra tu clase». Nació como Pausa en sistema/211.
import "@fontsource/gloock/400.css";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource/ibm-plex-mono/400.css";
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { acentoDe } from "@anonymo/pipeline/src/prospectos/paleta.ts";
import { Orden, Sec } from "./Sec";
import { MapaFondo } from "./MapaFondo";
import type { Paleta } from "../estilos";
import { nota } from "../Cielo";
import { palabrasDe, textosDe, mapaInsertado } from "./textos";
import { Movimiento } from "./Movimiento";
import { Magia } from "./Magia";
import { Vivo } from "./Vivo";
import { Extras, type EstiloExtras } from "./Extras";
import { Equipo } from "./Equipo";
import { TuClase } from "./TuClase";
import { bloqueDe } from "./bloques";

const sans: CSSProperties = { fontFamily: "'DM Sans Variable', 'Helvetica Neue', Arial, sans-serif" };
const serif: CSSProperties = { fontFamily: "'Gloock', Georgia, serif", fontWeight: 400, letterSpacing: "-0.01em" };
const mono: CSSProperties = { fontFamily: "'IBM Plex Mono', ui-monospace, monospace", letterSpacing: ".02em" };

function Img({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={alt} data-foto loading="lazy" className={`h-full w-full object-cover ${className}`} /> : <div className={`h-full w-full ${className}`} style={{ background: "linear-gradient(160deg, var(--m-cielo-0), var(--m-cielo-1))" }} />;
}

export function Arcilla({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  // Su color de acento (sistema/216): el elegido o una variación del principal. De `c.paleta`: `k` son variables CSS.
  const ac = acentoDe(c.paleta, c.color2);
  const t = textosDe(c);
  // Arcilla nació para yoga y pilates, pero también le toca a fisioterapia (sistema/252): cambian las palabras y «Encuentra tu clase» solo va donde hay clases.
  const W = palabrasDe(c);
  const f = (i: number) => fotos.length ? fotos[i % fotos.length] : undefined;
  const boton = "inline-flex min-h-12 items-center justify-center rounded-full px-6 text-[14px] transition-[transform,opacity] duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
  const ex: EstiloExtras = { titulo: serif, nombre: serif, etiqueta: mono, radio: 22, tarjeta: { fondo: k.suave, texto: k.tinta }, destacada: { fondo: k.bloque, texto: k.sobreBloque }, boton, botonEstilo: { ...mono, background: k.tinta, color: k.fondo }, ancho: "mx-auto max-w-[1440px] px-5 md:px-12" };
  return (
    <div style={{ ...sans, background: k.fondo, color: k.tinta, ["--m-fuente-titulo" as string]: "'Gloock', Georgia, serif", ["--m-peso-titulo" as string]: 400, ["--m-estilo-titulo" as string]: "normal" } as CSSProperties} className="ar min-h-screen overflow-x-clip antialiased">
      <Movimiento />
      <Magia />
      <style>{`
        [data-muestra]:has([data-saludo]) { --entrada: 2.7s; }
        /* Un solo tono cálido para todas las fotos, como OOMA: arcilla suave por encima. */
        .ar img[data-foto] { filter: grayscale(.5) sepia(.55) saturate(.8) contrast(.95) brightness(1.04) hue-rotate(-6deg); }
        .ar div:has(> img[data-foto]):not(.absolute) { position: relative; }
        .ar div:has(> img[data-foto])::after { content: ""; position: absolute; inset: 0; pointer-events: none; mix-blend-mode: soft-light; background: color-mix(in srgb, var(--m-bloque) 45%, transparent); }
        @keyframes ar-sube { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: none; } }
        @keyframes ar-arco { from { clip-path: inset(100% 0 0 0 round 999px 999px 32px 32px); } to { clip-path: inset(0 0 0 0 round 999px 999px 32px 32px); } }
        @keyframes ar-titulo { from { opacity: 0; letter-spacing: .3em; } to { opacity: 1; letter-spacing: .12em; } }
        .ar-sube { animation: ar-sube 1.1s cubic-bezier(.16,1,.3,1) both; }
        .ar-arco { clip-path: inset(0 0 0 0 round 999px 999px 32px 32px); animation: ar-arco 1.6s cubic-bezier(.7,0,.2,1) calc(var(--entrada, 0s) + .2s) both; }
        .ar-titulo { animation: ar-titulo 1.6s cubic-bezier(.16,1,.3,1) calc(var(--entrada, 0s) + .7s) both; }
        @keyframes ar-traza { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        .ar-traza { stroke-dasharray: 1; animation: ar-traza 2.4s cubic-bezier(.6,0,.2,1) calc(var(--entrada, 0s) + 1s) both; }
        [data-mov] .ar [data-rev]:not([data-visto]) { opacity: 0; transform: translateY(24px); }
        .ar [data-rev] { transition: opacity 1s cubic-bezier(.16,1,.3,1), transform 1s cubic-bezier(.16,1,.3,1); transition-delay: var(--d, 0s); }
        .ar details summary { list-style: none; cursor: pointer; } .ar details summary::-webkit-details-marker { display: none; }
        .ar details .ar-mas { transition: transform .4s ease; } .ar details[open] .ar-mas { transform: rotate(45deg); }
        .ar [data-cabecera] > div { transition: background .4s, box-shadow .4s; }
        .ar [data-cabecera][data-bajo="1"] > div { background: color-mix(in srgb, var(--m-fondo) 90%, transparent); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); box-shadow: inset 0 0 0 1px var(--m-linea); }
        @media (prefers-reduced-motion: reduce) { .ar-sube, .ar-arco, .ar-titulo, .ar-traza { animation: none; } }
      `}</style>

      {/* Cabecera en una cápsula, como la barra de OOMA: el nombre al centro y las acciones a los lados. */}
      <header data-cabecera className="sticky top-0 z-30 px-3 pt-3 md:px-6">
        <div className="mx-auto grid h-14 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-full px-3 md:h-16 md:px-4" style={{ background: k.suave }}>
          <nav className="hidden items-center gap-2 lg:flex">
            {[["#clases", W.nav], ...(W.clase ? [["#clase", "Tu clase"]] : []), ["#visitanos", "Visítanos"]].map(([h, n]) => <a key={h} href={h} style={{ ...mono, boxShadow: `inset 0 0 0 1px ${k.linea}` }} className="rounded-full px-3.5 py-1.5 text-[12px]">{n}</a>)}
          </nav>
          <a href="#inicio" style={serif} className="col-start-2 truncate text-center text-[22px] leading-none md:text-[26px]">{c.nombre}</a>
          <div className="col-start-3 flex justify-end"><button type="button" data-demo style={{ ...mono, background: k.tinta, color: k.fondo }} className="rounded-full px-4 py-2 text-[12px]">{W.corta}</button></div>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada (sistema/222): ya no un hero centrado con el titular encima del arco. A la izquierda el titular en
           mayúsculas espaciadas, la segunda frase, la acción y la nota; a la derecha el arco grande con la clase, un arco chico
           que se le monta abajo y una línea fina que dibuja el contorno del arco al entrar. */}
      <section id="inicio" className="px-3 pt-3 md:px-6">
        {(() => { const [a, ...b] = t.promesa.split(/(?<=\.)\s+/); return (
        <div data-toque className="relative mx-auto grid max-w-[1440px] gap-10 overflow-hidden rounded-[28px] px-5 pb-8 pt-10 md:rounded-[44px] md:px-12 md:pb-12 md:pt-16 lg:min-h-[min(88svh,860px)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)] lg:items-center lg:gap-16" style={{ background: k.suave }}>
          <div className="relative z-10 flex flex-col">
            <h1 style={serif} className="ar-titulo text-balance text-[clamp(36px,5.6vw,92px)] uppercase leading-[1.02] tracking-[.12em]">{a.replace(/\.$/, "")}</h1>
            {b.length ? <p className="ar-sube mt-6 max-w-[34ch] text-[13px] uppercase leading-relaxed tracking-[.18em]" style={{ ...mono, color: k.texto, animationDelay: "calc(var(--entrada, 0s) + .9s)" }}>{b.join(" ")}</p> : null}
            <p className="ar-sube mt-8 max-w-[40ch] text-[16px] leading-relaxed" style={{ animationDelay: "calc(var(--entrada, 0s) + 1s)" }}>{c.bajada}</p>
            <div className="ar-sube mt-8 flex flex-wrap items-center gap-3" style={{ animationDelay: "calc(var(--entrada, 0s) + 1.1s)" }}>
              <button type="button" data-demo data-iman style={{ ...mono, background: k.tinta, color: k.fondo, outlineColor: k.tinta }} className={`${boton} text-[13px]`}>{W.clase ? "Reservar clase de prueba" : W.larga}</button>
            </div>
            <div className="ar-sube mt-4" style={{ animationDelay: "calc(var(--entrada, 0s) + 1.2s)" }}><Vivo c={c} abierto={k.acento} className="text-[13px]" style={{ color: k.texto }} /></div>
          </div>
          <div className="relative mx-auto w-[min(78vw,420px)] pb-10 pl-6 lg:mx-0 lg:ml-auto lg:w-[min(36vw,480px)] lg:pb-16 lg:pl-0">
            <svg aria-hidden viewBox="0 0 300 400" preserveAspectRatio="none" className="absolute -right-3 -top-3 h-[calc(100%-2.5rem+24px)] w-[calc(100%-1.5rem+24px)] overflow-visible lg:h-[calc(100%-4rem+24px)] lg:w-[calc(100%+24px)]"><path d="M2 398 V150 A148 148 0 0 1 298 150 V398 Z" fill="none" stroke={ac.vivo} strokeWidth="1.5" vectorEffect="non-scaling-stroke" pathLength={1} className="ar-traza" /></svg>
            <div data-paralaje="0.04" className="ar-arco relative aspect-[3/4] overflow-hidden" style={{ background: k.fondo }}><Img src={f(0)} alt={`Clase en ${c.nombre}`} className="object-[50%_30%]" /></div>
            <div className="ar-sube absolute bottom-0 left-0 w-[42%] overflow-hidden lg:-left-10" style={{ borderRadius: "999px 999px 18px 18px", boxShadow: `0 0 0 6px ${k.suave}`, animationDelay: "calc(var(--entrada, 0s) + 1.3s)" }}>{/* Con menos de diez fotos, la novena daba la vuelta y repetía la portada (sistema/255): va la última, que es otra. */}<div className="aspect-[3/4]"><Img src={f(fotos.length > 9 ? 9 : Math.max(1, fotos.length - 1))} alt={`Estudio de ${c.nombre}`} /></div></div>
          </div>
        </div>
        ); })()}
      </section></Sec>

      <Sec id="presentacion" c={c}>{/* La idea del estudio en una tarjeta grande de arcilla, con su foto. */}
      <section className="px-3 pt-3 md:px-6 md:pt-6">
        <div className="mx-auto grid max-w-[1440px] overflow-hidden rounded-[28px] md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:rounded-[44px]" style={{ background: k.bloque, color: k.sobreBloque }}>
          <div className="flex flex-col justify-between gap-10 p-7 md:p-14">
            <p data-rev style={serif} className="max-w-[18ch] text-[clamp(34px,4.2vw,64px)] leading-[1.02]">{t.intro}</p>
            <div>
              {t.motivos.length ? <p style={mono} className=" max-w-[60ch] text-[12px] leading-relaxed opacity-85">{t.motivos.join(" · ")}</p> : null}
            </div>
          </div>
          <div data-rev className="relative min-h-[320px] overflow-hidden md:min-h-[520px]"><Img src={f(2)} alt={c.nombre} /></div>
        </div>
      </section></Sec>

      <Sec id="servicios" c={c}>{/* Las clases (sistema/223): cada una dentro de su arco, el motivo de la portada, en una fila pareja (sin
           tarjetas huérfanas); en el celular se deslizan de lado. */}
      <section id="clases" className="mx-auto max-w-[1440px] py-20 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6 px-5 md:px-12">
          <h2 data-rev style={serif} className="text-[clamp(44px,6vw,96px)] leading-[.95]">{W.nav}</h2>
        </div>
        <div className="mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 [scrollbar-width:thin] md:grid md:grid-cols-[repeat(var(--n),minmax(0,1fr))] md:gap-8 md:overflow-visible md:px-12" style={{ ["--n" as string]: Math.min(c.servicios.length, 4) } as CSSProperties}>
          {c.servicios.map((s, i) => (
            <article key={s} data-rev className="w-[72vw] max-w-[320px] shrink-0 snap-start md:w-auto md:max-w-none" style={{ ["--d" as string]: `${(i % 4) * 0.08}s` } as CSSProperties}>
              <div className="relative aspect-[3/4] overflow-hidden" style={{ borderRadius: "999px 999px 22px 22px", background: k.suave }}><Img src={f(i + 3)} alt={s} /></div>
              <h3 style={serif} className="mt-6 text-[clamp(24px,2.2vw,32px)] leading-tight">{s}</h3>
              {c.detalles[i] ? <p className="mt-2 max-w-[36ch] text-[15px] leading-relaxed" style={{ color: k.texto }}>{c.detalles[i]}</p> : null}
              <button type="button" data-demo data-mensaje={`Hola ${c.nombre}, ${W.pedir}: ${s}.`} style={{ ...mono, boxShadow: `inset 0 0 0 1px ${k.tinta}` }} className={`${boton} mt-5 min-h-11 text-[12px]`}>{W.corta}</button>
            </article>
          ))}
        </div>
      </section></Sec>

      {W.clase && <Sec id="clase" c={c}>{/* Encuentra tu clase (sistema/211). */}
      <TuClase negocio={c.nombre} bloque={bloqueDe(c, "clase")} titulo={serif} mono={mono} boton={{ className: boton, style: { ...mono, background: k.tinta, color: k.fondo } }} /></Sec>}

      <Sec id="rubro" grupo c={c}>{/* Lo propio de su rubro: horario de la semana y planes. */}
      <Extras c={c} k={k} fotos={fotos} e={ex} /></Sec>

      <Sec id="pasos" c={c}>{/* Cómo empezar (sistema/222): una escalera, no tres tarjetas iguales. Cada paso baja y se corre a la derecha,
           unidos por una línea fina; el número grande en la serif. */}
      <section className="mx-auto max-w-[1440px] px-5 py-16 md:px-12 md:py-24">
        <h2 data-rev style={serif} className="text-[clamp(40px,5vw,80px)] leading-[.95]">Cómo empezar</h2>
        <ol className="mt-12">
          {t.proceso.map(([a, b], i) => (
            <li key={a} data-rev className="relative grid grid-cols-[56px_minmax(0,1fr)] gap-5 pb-10 md:grid-cols-[96px_minmax(0,1fr)] md:gap-8 md:pb-14" style={{ marginLeft: `min(${i * 12}vw, ${i * 180}px)`, ["--d" as string]: `${i * 0.12}s` } as CSSProperties}>
              {i < t.proceso.length - 1 ? <span aria-hidden className="absolute left-[27px] top-[64px] h-[calc(100%-56px)] w-px md:left-[47px] md:top-[104px] md:h-[calc(100%-96px)]" style={{ background: k.linea }} /> : null}
              <span style={{ ...serif, background: i === 0 ? k.bloque : k.suave, color: i === 0 ? k.sobreBloque : k.tinta }} className="grid h-14 w-14 place-items-center rounded-full text-[26px] md:h-24 md:w-24 md:text-[44px]">{i + 1}</span>
              <div className="max-w-[44ch] pt-2 md:pt-5">
                <p style={serif} className="text-[clamp(26px,2.6vw,38px)] leading-tight">{a}</p>
                <p className="mt-2 text-[15px] leading-relaxed" style={{ color: k.texto }}>{b}</p>
              </div>
            </li>
          ))}
        </ol>
      </section></Sec>

      <Sec id="equipo" c={c}><Equipo c={c} k={k} e={ex} /></Sec>

      <Sec id="galeria" c={c}>{/* Galería (sistema/214): tres fotos del lugar, la primera más ancha; aquí van las que sube el negocio. */}
      {fotos.length > 7 && (
        <section className="mx-auto grid max-w-[1440px] gap-3 px-5 py-10 md:grid-cols-[1.4fr_1fr_1fr] md:px-12">
          {[6, 7, 8].map((n, i) => <div key={n} data-rev className="rounded-[22px] relative aspect-[4/3] overflow-hidden md:aspect-auto md:h-[360px]" style={{ background: k.suave, ["--d" as string]: `${i * 0.08}s` } as CSSProperties}><Img src={f(n)} alt={c.nombre} /></div>)}
        </section>
      )}</Sec>

      <Sec id="preguntas" c={c}>{/* Preguntas. */}
      <section id="preguntas" className="mx-auto max-w-[960px] px-5 py-16 md:px-10 md:py-24">
        <h2 data-rev style={serif} className="text-[clamp(40px,5vw,76px)] leading-[.95]">Preguntas</h2>
        <div className="mt-10" style={{ borderTop: `1px solid ${k.linea}` }}>
          {t.preguntas.map(([q, a]) => (
            <details key={q} data-rev style={{ borderBottom: `1px solid ${k.linea}` }}>
              <summary className="flex items-center justify-between gap-6 py-6">
                <span className="text-[18px] font-medium md:text-[20px]">{q}</span>
                <span className="ar-mas text-[24px] font-light" aria-hidden>+</span>
              </summary>
              <p className="max-w-[56ch] pb-7 text-[16px] leading-relaxed" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Visítanos: tarjeta con dirección y horario, y el mapa en otra tarjeta. */}
      <section id="visitanos" className="px-3 md:px-6">
        <div className="mx-auto grid max-w-[1440px] gap-3 lg:grid-cols-[1fr_1.3fr]">
          <div className="flex flex-col justify-between gap-10 rounded-[28px] p-7 md:p-12" style={{ background: k.suave }}>
            <div>
              <p style={mono} className="text-[12px]">Visítanos</p>
              <p style={serif} className="mt-4 text-[clamp(30px,3.2vw,48px)] leading-[1.05]">{c.direccion || c.ciudad}</p>
            </div>
            <dl>
              {c.horario.map(([d, h]) => (
                <div key={d} className="flex justify-between gap-4 py-3.5 text-[15px]" style={{ borderTop: `1px solid ${k.linea}` }}><dt style={{ color: k.texto }}>{d}</dt><dd className="text-right">{h}</dd></div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-3">
              <button type="button" data-demo style={{ ...mono, background: k.tinta, color: k.fondo }} className={`${boton} text-[13px]`}>Escribir por WhatsApp</button>
              {c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer" style={{ ...mono, boxShadow: `inset 0 0 0 1px ${k.tinta}` }} className={`${boton} text-[13px]`}>Abrir en Maps</a> : null}
            </div>
          </div>
          <div className="relative min-h-[380px] overflow-hidden rounded-[28px]" style={{ background: k.suave }}>
            <MapaFondo c={c} k={k} />
            <iframe title={`Mapa de ${c.nombre}`} src={mapaInsertado(c)} loading="lazy" className="absolute inset-0 h-full w-full border-0" style={{ filter: "grayscale(1) sepia(.35) contrast(.92)" }} />
          </div>
        </div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre: el arco otra vez, chico, sobre la arcilla, con una sola acción. */}
      <section className="px-3 pb-3 pt-16 md:px-6 md:pb-6 md:pt-24">
        <div className="mx-auto grid max-w-[1440px] justify-items-center rounded-[28px] px-5 pb-40 pt-16 text-center md:rounded-[44px] md:pb-44 md:pt-20" style={{ background: k.bloque, color: k.sobreBloque }}>
          <div data-rev className="h-[180px] w-[130px] overflow-hidden md:h-[240px] md:w-[170px]" style={{ borderRadius: "999px 999px 22px 22px" }}><Img src={f(5)} alt={c.nombre} /></div>
          <p data-rev style={serif} className="mt-8 max-w-[14ch] text-balance text-[clamp(44px,7vw,110px)] leading-[.95]">{t.cierre}</p>
          <button type="button" data-demo data-iman style={{ ...mono, background: k.tinta, color: k.fondo }} className={`${boton} mt-10 text-[13px]`}>{W.wa}</button>
          <p style={mono} className="mt-14 text-[11px] opacity-75">© {new Date().getFullYear()} {c.nombre} · {c.ciudad}</p>
        </div>
      </section></Sec>
      </Orden>
    </div>
  );
}
