// Plantilla «Refugio» (sistema/213), para psicología. La web personal de quien atiende, como «Bent Ginsburg, Psychologist»:
// su nombre enorme arriba, una franja ancha con su retrato y, debajo, una cuadrícula de líneas finas dentro de un marco
// (lo que dice, sus números, conocerla, lo que trabaja). Hanken Grotesk apretada, papel cálido y un solo verde oliva.
// Las fotos son una misma sesión (Vitaly Gariev) con el mismo tono. Lo propio: tocar lo que sientes arma el primer mensaje.
import "@fontsource-variable/hanken-grotesk/wght.css";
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
import { Equipo, fotoValida } from "./Equipo";
import { Respira } from "./Respira";
import { PrimerMensaje, TemasEnLinea } from "./PrimerMensaje";
import { bloqueDe } from "./bloques";

const grot: CSSProperties = { fontFamily: "'Hanken Grotesk Variable', 'Helvetica Neue', Arial, sans-serif" };
const titulo: CSSProperties = { ...grot, fontWeight: 600, letterSpacing: "-0.045em" };

function Img({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={alt} data-foto loading="lazy" className={`h-full w-full object-cover ${className}`} /> : <div className={`h-full w-full ${className}`} style={{ background: "linear-gradient(160deg, var(--m-cielo-0), var(--m-cielo-1))" }} />;
}

/** Íconos de línea, uno por cada cosa que se siente (como los de Bent): círculos y cuadros finos. */
function Icono({ i }: { i: number }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.2 } as const;
  const formas = [
    <><rect x="4" y="4" width="22" height="22" {...p} /><rect x="9" y="9" width="17" height="17" {...p} /><rect x="14" y="14" width="12" height="12" {...p} /></>,
    <><circle cx="11" cy="15" r="7" {...p} /><circle cx="19" cy="15" r="7" {...p} /><circle cx="15" cy="9" r="7" {...p} /></>,
    <><circle cx="15" cy="15" r="11" {...p} /><circle cx="15" cy="15" r="7" {...p} /><circle cx="15" cy="15" r="3" {...p} /></>,
    <><circle cx="11" cy="15" r="7" {...p} /><circle cx="19" cy="15" r="7" {...p} /></>,
    <><circle cx="13" cy="17" r="9" {...p} /><circle cx="17" cy="13" r="9" {...p} /></>,
    <><path d="M4 22 L14 6 M9 24 L19 8 M14 26 L24 10" {...p} /></>,
  ];
  return <svg aria-hidden viewBox="0 0 30 30" className="h-8 w-8 shrink-0">{formas[i % formas.length]}</svg>;
}

export function Refugio({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  // Su color de acento (sistema/216): el elegido o una variación del principal. De `c.paleta`: `k` son variables CSS.
  const ac = acentoDe(c.paleta, c.color2);
  const t = textosDe(c);
  const f = (i: number) => fotos.length ? fotos[i % fotos.length] : undefined;
  const persona = c.secciones?.ocultas?.includes("equipo") ? undefined : bloqueDe(c, "equipo").filas.find((x) => x[0]?.trim());
  // El nombre arriba es el de quien atiende (como «Bent Ginsburg / Psychologist»); sin equipo, el del consultorio.
  const [nombre, oficio] = persona ? [persona[0]!, (persona[1] ?? "").split("·")[0]!.trim() || "Psicóloga"] : [c.nombre, c.rubro.charAt(0).toUpperCase() + c.rubro.slice(1)];
  const retrato = persona && fotoValida(persona[3]) ? persona[3] : f(0);
  // La frase grande en dos tonos: la primera parte en tinta, el resto en gris (como Bent).
  const partes = t.intro.split(/(?<=[.,:;])\s+/);
  const [d1, d2] = partes.length > 1 ? [partes[0], partes.slice(1).join(" ")] : [t.intro, ""];
  const temas = bloqueDe(c, "empezar").filas.filter((x) => x[0]).slice(0, 6);
  const linea = `1px solid ${k.linea}`;
  const boton = "inline-flex min-h-12 items-center justify-center rounded-[6px] px-5 text-[15px] font-medium transition-[transform,opacity] duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
  const ex: EstiloExtras = { titulo, nombre: { ...grot, fontWeight: 600, letterSpacing: "-0.03em" }, etiqueta: { ...grot, fontWeight: 500 }, radio: 6, tarjeta: { fondo: k.suave, texto: k.tinta }, destacada: { fondo: k.bloque, texto: k.sobreBloque }, boton, botonEstilo: { background: k.bloque, color: k.sobreBloque }, ancho: "mx-auto max-w-[1180px] px-5 md:px-10" };
  return (
    <div style={{ ...grot, background: k.suave, color: k.tinta, ["--m-fuente-titulo" as string]: "'Hanken Grotesk Variable', Arial, sans-serif", ["--m-peso-titulo" as string]: 600, ["--m-estilo-titulo" as string]: "normal" } as CSSProperties} className="rf min-h-screen overflow-x-clip antialiased">
      <Movimiento />
      <Magia />
      <style>{`
        @keyframes rf-respira { 0%, 100% { transform: scale(.94); } 45%, 55% { transform: scale(1.03); } }
        @keyframes rf-anillo { 0%, 100% { transform: scale(.97); } 50% { transform: scale(1.02); } }
        @keyframes rf-in { 0%, 40% { opacity: 1; } 50%, 90% { opacity: 0; } 100% { opacity: 1; } }
        @keyframes rf-ex { 0%, 40% { opacity: 0; } 50%, 90% { opacity: 1; } 100% { opacity: 0; } }
        .rf-respira { animation: rf-respira 10s ease-in-out infinite; }
        .rf-anillo { animation: rf-anillo 10s ease-in-out infinite; }
        .rf-in { animation: rf-in 10s ease-in-out infinite; }
        .rf-ex { animation: rf-ex 10s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rf-respira, .rf-anillo, .rf-in, .rf-ex { animation: none; } .rf-ex { opacity: 0; } }
        [data-muestra]:has([data-saludo]) { --entrada: 2.7s; }
        /* Una sola sesión de fotos: cálidas, suaves, sobre papel. */
        .rf img[data-foto] { filter: sepia(.14) saturate(.8) contrast(.97) brightness(1.01); }
        @keyframes rf-sube { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: none; } }
        @keyframes rf-abre { from { clip-path: inset(0 0 100% 0); } to { clip-path: inset(0); } }
        .rf-sube { animation: rf-sube 1.1s cubic-bezier(.16,1,.3,1) both; }
        .rf-abre { animation: rf-abre 1.4s cubic-bezier(.7,0,.2,1) calc(var(--entrada, 0s) + .35s) both; }
        [data-mov] .rf [data-rev]:not([data-visto]) { opacity: 0; transform: translateY(22px); }
        .rf [data-rev] { transition: opacity 1s cubic-bezier(.16,1,.3,1), transform 1s cubic-bezier(.16,1,.3,1); transition-delay: var(--d, 0s); }
        .rf details summary { list-style: none; cursor: pointer; } .rf details summary::-webkit-details-marker { display: none; }
        .rf details .rf-mas { transition: transform .4s ease; } .rf details[open] .rf-mas { transform: rotate(45deg); }
        .rf [data-cabecera][data-bajo="1"] { box-shadow: 0 1px 0 var(--m-linea); }
        .rf-tema { transition: background .3s; } .rf-tema:hover { background: color-mix(in srgb, var(--m-acento) 8%, transparent); }
        @media (prefers-reduced-motion: reduce) { .rf-sube, .rf-abre { animation: none; } }
      `}</style>

      {/* Todo dentro de un marco de líneas finas, como una hoja. */}
      <div className="mx-auto max-w-[1240px] md:px-6 md:py-6">
      <div style={{ background: k.fondo, border: linea }}>
      <header data-cabecera className="sticky top-0 z-30" style={{ background: k.fondo }}>
        <div className="mx-5 flex h-14 items-center justify-between gap-4 md:mx-10 md:h-16" style={{ borderBottom: linea }}>
          <a href="#inicio" className="truncate text-[15px] font-semibold tracking-[-0.02em]">{c.nombre}</a>
          <nav className="hidden items-center gap-8 text-[14px] lg:flex" style={{ color: k.texto }}><a href="#sobre">Sobre mí</a><a href="#que-trabajo">Qué trabajo</a><a href="#preguntas">Preguntas</a><a href="#visitanos">Dónde</a></nav>
          <button type="button" data-demo className={`${boton} min-h-9 px-4 text-[13px]`} style={{ background: k.bloque, color: k.sobreBloque }}>Agendar sesión</button>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada (sistema/219): la calma desde el primer segundo. A la izquierda quién es y la acción; a la
           derecha su retrato dentro de un círculo que respira (inhala, exhala) con anillos de su color. Ya no es nombre + foto de franja. */}
      <section id="inicio" className="px-5 pb-12 pt-8 md:px-10 md:pb-20 md:pt-12" style={{ borderBottom: linea }}>
        <div className="mx-auto grid max-w-[1280px] gap-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)] md:items-center md:gap-16">
          <div className="order-2 md:order-1">
            <h1 style={titulo} className="text-[clamp(46px,7vw,112px)] leading-[.9]">
              <span className="rf-sube block" style={{ animationDelay: "calc(var(--entrada, 0s) + .1s)" }}>{nombre}</span>
              <span className="rf-sube block" style={{ animationDelay: "calc(var(--entrada, 0s) + .22s)", color: k.texto }}>{oficio}</span>
            </h1>
            <p className="rf-sube mt-7 max-w-[30ch] text-[clamp(20px,1.8vw,26px)] leading-snug" style={{ animationDelay: "calc(var(--entrada, 0s) + .4s)" }}>{t.promesa}</p>
            <div className="rf-sube mt-8 flex flex-wrap items-center gap-x-6 gap-y-4" style={{ animationDelay: "calc(var(--entrada, 0s) + .55s)" }}>
              <button type="button" data-demo data-iman className={boton} style={{ background: k.bloque, color: k.sobreBloque }}>Agendar sesión</button>
              <Vivo c={c} abierto={k.acento} className="text-[14px]" style={{ color: k.texto }} />
            </div>
          </div>
          <div data-toque className="rf-sube relative order-1 mx-auto aspect-square w-[84%] max-w-[520px] md:order-2 md:w-full" style={{ animationDelay: "calc(var(--entrada, 0s) + .15s)" }}>
            {[0, 1, 2].map((n) => <span key={n} aria-hidden className="rf-anillo absolute rounded-full" style={{ inset: `${n * 6}%`, border: `1px solid ${k.acento}`, opacity: 0.22 + n * 0.12, animationDelay: `${n * 0.35}s` }} />)}
            <div className="rf-respira absolute inset-[18%] overflow-hidden rounded-full" style={{ background: k.suave }}><Img src={retrato} alt={nombre} className="object-[60%_25%]" /></div>
            <p aria-hidden style={titulo} className="pointer-events-none absolute inset-x-0 bottom-[4%] text-center text-[13px] font-medium tracking-[.02em]" ><span className="rf-in absolute inset-x-0" style={{ color: k.acento }}>inhala</span><span className="rf-ex absolute inset-x-0" style={{ color: k.acento }}>exhala</span></p>
          </div>
        </div>
      </section></Sec>

      <Sec id="presentacion" c={c}>{/* Lo que dice y sus números, separados por una línea vertical. */}
      <section id="sobre" className="mx-5 grid gap-10 py-12 md:mx-10 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] md:gap-0 md:py-16" style={{ borderBottom: linea }}>
        <p data-rev style={titulo} className="text-[clamp(30px,3.6vw,50px)] leading-[1.04] md:pr-12">{d1} {d2 ? <span style={{ color: k.texto, opacity: 0.7 }}>{d2}</span> : null}</p>
        <div className="md:pl-10" style={{ borderLeft: linea }}>
          <p className="text-[17px] font-semibold">Sobre mí</p>
          <dl className="mt-8 grid grid-cols-2 gap-y-8 text-center">
            {c.estrellas ? <div><dt className="sr-only">Nota en Google</dt><dd style={{ color: ac.vivoTexto }} className="text-[34px] font-semibold leading-none tracking-[-0.03em]">{nota(c.estrellas)}</dd><p className="mt-1.5 text-[13px] leading-tight" style={{ color: k.texto }}>nota en<br />Google</p></div> : null}
            {c.resenas ? <div><dt className="sr-only">Opiniones</dt><dd style={{ color: ac.vivoTexto }} className="text-[34px] font-semibold leading-none tracking-[-0.03em]">{c.resenas}</dd><p className="mt-1.5 text-[13px] leading-tight" style={{ color: k.texto }}>personas que<br />opinaron</p></div> : null}
            <div><dt className="sr-only">Hoy</dt><dd style={{ color: ac.vivoTexto }} className="text-[24px] font-semibold leading-tight tracking-[-0.03em]">{c.hoy}</dd><p className="mt-1.5 text-[13px] leading-tight" style={{ color: k.texto }}>{c.hoy === "Cerrado" ? "hoy" : "abierto hoy"}</p></div>
            <div><dt className="sr-only">Ciudad</dt><dd style={{ color: ac.vivoTexto }} className="text-[24px] font-semibold leading-tight tracking-[-0.03em]">{c.ciudad}</dd><p className="mt-1.5 text-[13px] leading-tight" style={{ color: k.texto }}>dónde atiendo</p></div>
          </dl>
        </div>
      </section>
      {/* Conóceme: otra foto de la misma sesión y quién es, con su formación. */}
      <section className="mx-5 grid gap-8 py-12 md:mx-10 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] md:gap-0 md:py-14" style={{ borderBottom: linea }}>
        <div data-rev className="relative aspect-[16/10] overflow-hidden rounded-[6px] md:mr-12" style={{ background: k.suave }}><Img src={f(1)} alt={nombre} className="object-[50%_30%]" /></div>
        <div className="flex flex-col gap-8 md:pl-10" style={{ borderLeft: linea }}>
          <div>
            <p className="text-[22px] font-semibold leading-tight tracking-[-0.03em]">Conóceme<br />un poco más</p>
            <p className="mt-4 max-w-[34ch] text-[15px] leading-relaxed" style={{ color: k.texto }}>{persona?.[2] || c.bajada}</p>
          </div>
          <button type="button" data-demo className={`${boton} self-start`} style={{ background: k.bloque, color: k.sobreBloque }}>Agendar sesión</button>
        </div>
      </section></Sec>

      <Sec id="servicios" c={c}>{/* Qué trabajo: lo que se siente, con su ícono de línea (tocarlo arma el mensaje), y a la derecha lo que hace. */}
      <section id="que-trabajo" className="mx-5 grid gap-10 py-12 md:mx-10 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] md:gap-0 md:py-14" style={{ borderBottom: linea }}>
        <TemasEnLinea temas={temas.length ? temas.map((x) => [x[1] || x[0]!, x[2] || ""] as [string, string]) : c.servicios.map((s, i) => [s, c.detalles[i] ?? ""] as [string, string])} linea={k.linea} texto={k.texto} iconos={[0, 1, 2, 3, 4, 5].map((i) => <Icono key={i} i={i} />)} />
        <div className="flex flex-col gap-8 md:pl-10" style={{ borderLeft: linea }}>
          <div>
            <p className="text-[22px] font-semibold tracking-[-0.03em]">Lo que hago</p>
            <ul className="mt-4 space-y-3 text-[15px] leading-relaxed" style={{ color: k.texto }}>
              {c.servicios.map((s, i) => <li key={s}><span className="font-medium" style={{ color: k.tinta }}>{s}.</span> {c.detalles[i] ?? ""}</li>)}
            </ul>
          </div>
          <button type="button" data-demo className={`${boton} self-start`} style={{ background: k.bloque, color: k.sobreBloque }}>Agendar sesión</button>
        </div>
      </section></Sec>

      <Sec id="empezar" c={c}>{/* ¿Qué te trae por aquí? Arma el primer mensaje (sistema/191). */}
      <PrimerMensaje negocio={c.nombre} bloque={bloqueDe(c, "empezar")} titulo={titulo} cursiva={{ ...titulo, color: k.acento }} boton={{ className: boton, style: { background: k.bloque, color: k.sobreBloque } }} /></Sec>

      <Sec id="rubro" grupo c={c}>{/* Lo propio de su rubro (sistema/135). */}
      <Extras c={c} k={k} fotos={fotos} e={ex} /></Sec>

      <Sec id="respira" c={c}>{/* Treinta segundos para ti: el círculo que respira, en la franja oliva. */}
      <section id="respira" className="grid items-center gap-10 px-5 py-16 md:grid-cols-2 md:px-10 md:py-20" style={{ background: k.bloque, color: k.sobreBloque }}>
        <div>
          <p className="text-[14px] opacity-75">Antes de escribirme</p>
          <h2 data-rev style={titulo} className="mt-4 text-[clamp(38px,4.6vw,66px)] leading-[.98]">Tómate treinta segundos para ti.</h2>
          <p className="mt-5 max-w-[38ch] text-[17px] leading-relaxed opacity-85">Sigue el círculo: inhala mientras crece, exhala mientras se encoge. Cuatro veces.</p>
        </div>
        <div data-rev><Respira acento={c.color2 ? ac.vivo : k.sobreBloque} sobre={k.bloque} tinta={k.sobreBloque} /></div>
      </section></Sec>

      <Sec id="pasos" c={c}>{/* Cómo empezar: tres columnas con líneas finas. */}
      <section className="mx-5 py-12 md:mx-10 md:py-16" style={{ borderBottom: linea }}>
        <h2 data-rev style={titulo} className="text-[clamp(36px,4.4vw,60px)] leading-[1]">Cómo empezar</h2>
        <ol className={`mt-10 grid ${t.proceso.length > 3 ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
          {t.proceso.map(([a, b], i) => (
            <li key={a} data-rev className="py-6 md:px-6 md:first:pl-0" style={{ borderTop: linea, ...(i ? { borderLeft: linea } : {}), ["--d" as string]: `${i * 0.1}s` } as CSSProperties}>
              <span className="text-[13px]" style={{ color: ac.vivoTexto }}>0{i + 1}</span>
              <p className="mt-3 text-[21px] font-semibold tracking-[-0.025em]">{a}</p>
              <p className="mt-2 max-w-[32ch] text-[15px] leading-relaxed" style={{ color: k.texto }}>{b}</p>
            </li>
          ))}
        </ol>
      </section></Sec>

      <Sec id="equipo" c={c}><Equipo c={c} k={k} e={ex} /></Sec>

      <Sec id="galeria" c={c}>{/* Galería (sistema/214): tres fotos del lugar, la primera más ancha; aquí van las que sube el negocio. */}
      {fotos.length > 7 && (
        <section className="mx-5 grid gap-3 py-10 md:mx-10 md:grid-cols-[1.4fr_1fr_1fr]">
          {[6, 7, 8].map((n, i) => <div key={n} data-rev className="rounded-[6px] relative aspect-[4/3] overflow-hidden md:aspect-auto md:h-[360px]" style={{ background: k.suave, ["--d" as string]: `${i * 0.08}s` } as CSSProperties}><Img src={f(n)} alt={c.nombre} /></div>)}
        </section>
      )}</Sec>

      <Sec id="preguntas" c={c}>{/* Preguntas. */}
      <section id="preguntas" className="mx-5 grid gap-8 py-12 md:mx-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:py-16" style={{ borderBottom: linea }}>
        <h2 data-rev style={titulo} className="text-[clamp(36px,4.4vw,60px)] leading-[1]">Preguntas</h2>
        <div style={{ borderTop: linea }}>
          {t.preguntas.map(([q, a]) => (
            <details key={q} data-rev style={{ borderBottom: linea }}>
              <summary className="flex items-center justify-between gap-6 py-5">
                <span className="text-[18px] font-medium tracking-[-0.015em]">{q}</span>
                <span className="rf-mas text-[24px] font-light" aria-hidden>+</span>
              </summary>
              <p className="max-w-[56ch] pb-6 text-[15px] leading-relaxed" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Dónde: dirección y horario, y el mapa. */}
      <section id="visitanos" className="mx-5 grid gap-8 py-12 md:mx-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-0 md:py-16" style={{ borderBottom: linea }}>
        <div className="flex flex-col justify-between gap-8 md:pr-10">
          <div>
            <p className="text-[22px] font-semibold tracking-[-0.03em]">Dónde atiendo</p>
            <p className="mt-3 text-[16px] leading-relaxed" style={{ color: k.texto }}>{c.direccion || c.ciudad}</p>
          </div>
          <dl>
            {c.horario.map(([d, h]) => <div key={d} className="flex justify-between gap-4 py-3 text-[14px]" style={{ borderTop: linea }}><dt style={{ color: k.texto }}>{d}</dt><dd className="text-right">{h}</dd></div>)}
          </dl>
          <div className="flex flex-wrap gap-2">
            <button type="button" data-demo className={boton} style={{ background: k.bloque, color: k.sobreBloque }}>Escribir por WhatsApp</button>
            {c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer" className={boton} style={{ boxShadow: `inset 0 0 0 1px ${k.linea}` }}>Abrir en Maps</a> : null}
          </div>
        </div>
        <div className="relative min-h-[340px] overflow-hidden rounded-[6px] md:ml-0" style={{ background: k.suave }}>
          <MapaFondo c={c} k={k} />
          <iframe title={`Mapa de ${c.nombre}`} src={mapaInsertado(c)} loading="lazy" className="absolute inset-0 h-full w-full border-0" style={{ filter: "grayscale(1) sepia(.2) contrast(.92)" }} />
        </div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre: el nombre otra vez, grande, y una sola acción. */}
      <section className="px-5 pb-36 pt-14 md:px-10 md:pb-40 md:pt-20">
        <p className="text-[15px]" style={{ color: k.texto }}>{t.cierre}</p>
        <p data-rev style={titulo} className="mt-3 text-[clamp(48px,8vw,116px)] leading-[.9]">{nombre}</p>
        <button type="button" data-demo data-iman className={`${boton} mt-8`} style={{ background: k.bloque, color: k.sobreBloque }}>Agendar sesión</button>
        <p className="mt-12 text-[12px]" style={{ color: k.texto }}>© {new Date().getFullYear()} {c.nombre} · {c.ciudad}</p>
      </section></Sec>
      </Orden>
      </div>
      </div>
    </div>
  );
}
