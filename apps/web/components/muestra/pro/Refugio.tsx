// Plantilla pro «Refugio» (sistema/132), pensada para psicología: arena y salvia, una serif de libro (Newsreader) liviana y
// enorme, Figtree para leer. Formas orgánicas en vez de cajas, bordes curvos entre secciones, tarjetas que se apilan al
// bajar, una frase que se enciende palabra por palabra y un ejercicio de respiración que se puede hacer ahí mismo.
// Lo que la hace memorable (sistema/191): «¿Qué te trae por aquí?» arma el primer mensaje, que es lo que más cuesta.
import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource-variable/newsreader/opsz-italic.css";
import "@fontsource-variable/figtree/wght.css";
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { Orden, Sec } from "./Sec";
import type { Paleta } from "../estilos";
import { nota } from "../Cielo";
import { textosDe, mapaInsertado } from "./textos";
import { Movimiento } from "./Movimiento";
import { Magia } from "./Magia";
import { Vivo } from "./Vivo";
import { Extras } from "./Extras";
import { Respira } from "./Respira";
import { PrimerMensaje } from "./PrimerMensaje";
import { bloqueDe } from "./bloques";

const cuerpo: CSSProperties = { fontFamily: "'Figtree Variable', 'Helvetica Neue', Arial, sans-serif" };
const libro: CSSProperties = { fontFamily: "'Newsreader Variable', Georgia, serif", fontWeight: 300, fontVariationSettings: "'opsz' 72" };
const cursiva: CSSProperties = { ...libro, fontStyle: "italic" };
const FRASE = "Pedir ayuda no es rendirse. Es empezar a cuidarte, a tu ritmo y con alguien que te escucha.";

function Img({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={alt} data-foto loading="lazy" className={`h-full w-full object-cover ${className}`} /> : <div className={`h-full w-full ${className}`} style={{ background: "linear-gradient(160deg, var(--m-cielo-0), var(--m-cielo-1))" }} />;
}

/** Un borde ondulado entre dos secciones. */
function Onda({ color, arriba = false }: { color: string; arriba?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 1440 120" preserveAspectRatio="none" className={`block h-[48px] w-full md:h-[110px] ${arriba ? "rotate-180" : ""}`}>
      <path d="M0,64 C240,128 480,0 720,48 C960,96 1200,16 1440,56 L1440,120 L0,120 Z" fill={color} />
    </svg>
  );
}

export function Refugio({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  const t = textosDe(c);
  const f = (i: number) => fotos.length ? fotos[i % fotos.length] : undefined;
  const frase = FRASE.split(" ");
  const motivos = t.motivos.length ? t.motivos : c.servicios;
  const boton = "inline-flex min-h-[52px] items-center justify-center rounded-[14px] px-6 text-[15px] font-medium transition-[transform,opacity] duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
  const enlace = "text-[16px] font-medium underline decoration-1 underline-offset-[7px] transition-[text-underline-offset] hover:underline-offset-[4px]";
  const fondos = [k.suave, k.bloque, k.acento, k.fondo];
  const tintas = [k.tinta, k.sobreBloque, k.sobreAcento, k.tinta];
  return (
    <div style={{ ...cuerpo, background: k.fondo, color: k.tinta, ["--m-fuente-titulo" as string]: "'Newsreader Variable', Georgia, serif", ["--m-peso-titulo" as string]: 300, ["--m-estilo-titulo" as string]: "normal" } as CSSProperties} className="rf min-h-screen overflow-x-clip antialiased">
      <Movimiento />
      <Magia />
      <style>{`
        [data-muestra]:has([data-saludo]) { --entrada: 2.7s; }
        /* Todas las fotos con el mismo tono (sistema/132): cálidas, suaves, como de una misma sesión en película. */
        .rf img[data-foto] { filter: sepia(.2) saturate(.78) contrast(.94) brightness(1.03); }
        .rf div:has(> img[data-foto]):not(.absolute) { position: relative; }
        .rf div:has(> img[data-foto])::after { content: ""; position: absolute; inset: 0; pointer-events: none; mix-blend-mode: multiply; background: linear-gradient(180deg, rgba(214,180,140,.18), rgba(150,120,90,.22)); }
        @keyframes rf-aparece { from { opacity: 0; filter: blur(10px); transform: translateY(14px); } to { opacity: 1; filter: none; transform: none; } }
        @keyframes rf-forma { 0%,100% { border-radius: 58% 42% 46% 54% / 52% 44% 56% 48%; } 33% { border-radius: 44% 56% 58% 42% / 46% 58% 42% 54%; } 66% { border-radius: 52% 48% 40% 60% / 60% 40% 60% 40%; } }
        .rf-pal { animation: rf-aparece 1.2s cubic-bezier(.16,1,.3,1) both; }
        .rf-forma { animation: rf-forma 16s ease-in-out infinite; border-radius: 58% 42% 46% 54% / 52% 44% 56% 48%; }
        [data-mov] .rf [data-rev]:not([data-visto]) { opacity: 0; transform: translateY(26px); filter: blur(6px); }
        .rf [data-rev] { transition: opacity 1.1s cubic-bezier(.16,1,.3,1), transform 1.1s cubic-bezier(.16,1,.3,1), filter 1.1s; transition-delay: var(--d, 0s); }
        .rf-luz span { opacity: clamp(.18, calc(var(--p, 1) * var(--n) * 1.5 - var(--i)), 1); }
        .rf details summary { list-style: none; cursor: pointer; } .rf details summary::-webkit-details-marker { display: none; }
        .rf details .rf-mas { transition: transform .4s ease; } .rf details[open] .rf-mas { transform: rotate(45deg); }
        .rf [data-cabecera][data-bajo="1"] { background: color-mix(in srgb, var(--m-fondo) 85%, transparent); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); }
        /* La portada viva (sistema/149): la forma respira lento, con su guía, y una luz cálida sigue el dedo. */
        @keyframes rf-respira { 0%, 100% { scale: 1; } 50% { scale: 1.05; } }
        @keyframes rf-in { 0%, 8% { opacity: 0; } 18%, 40% { opacity: .85; } 50%, 100% { opacity: 0; } }
        @keyframes rf-ex { 0%, 50% { opacity: 0; } 60%, 90% { opacity: .85; } 100% { opacity: 0; } }
        .rf-respira { animation: rf-respira 10s ease-in-out calc(var(--entrada, 0s) + 1.4s) infinite; }
        .rf-in { animation: rf-in 10s ease-in-out calc(var(--entrada, 0s) + 1.4s) infinite both; }
        .rf-ex { animation: rf-ex 10s ease-in-out calc(var(--entrada, 0s) + 1.4s) infinite both; }
        .rf-calma { background: radial-gradient(min(80vw, 560px) circle at calc(var(--tx, .5) * 100%) calc(var(--ty, .4) * 100%), color-mix(in srgb, var(--m-acento) 16%, transparent), transparent 70%); }
        @media (prefers-reduced-motion: reduce) { .rf-pal, .rf-forma, .rf-respira { animation: none; } .rf-in, .rf-ex { display: none; } }
      `}</style>

      <header data-cabecera className="sticky top-0 z-30 transition-[background] duration-500">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-5 md:h-20 md:px-10">
          <a href="#inicio" style={cursiva} className="min-w-0 truncate text-[22px] md:text-[26px]">{c.nombre}</a>
          <nav className="hidden items-center gap-9 text-[15px] lg:flex" style={{ color: k.texto }}>
            <a href="#como">Cómo trabajamos</a><a href="#respira">Respira</a><a href="#preguntas">Preguntas</a><a href="#visitanos">Dónde estamos</a>
          </nav>
          <button type="button" data-demo className={`${enlace} shrink-0 text-[15px]`}>Agendar</button>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada: la frase grande aparece despacio; la foto vive dentro de una forma que se mueve. */}
      <section id="inicio" data-toque className="relative isolate mx-auto grid max-w-[1280px] items-center gap-12 px-5 pb-16 pt-8 md:px-10 md:pb-28 md:pt-16 lg:grid-cols-[1.25fr_1fr]">
        <div aria-hidden className="rf-calma pointer-events-none absolute inset-0 -z-10" />
        <div>
          <p className="rf-pal text-[15px]" style={{ color: k.texto, animationDelay: "var(--entrada, 0s)" }}>{c.rubro} en {c.ciudad}</p>
          <h1 style={libro} className="mt-6 text-balance text-[clamp(52px,9vw,112px)] leading-[.95] tracking-[-0.035em]">
            {t.promesa.split(" ").map((p, i) => <span key={i} className="rf-pal inline-block" style={{ animationDelay: `calc(var(--entrada, 0s) + ${0.2 + i * 0.12}s)` }}>{p}&nbsp;</span>)}
          </h1>
          <p className="rf-pal mt-8 max-w-[38ch] text-[18px] leading-relaxed md:text-[20px]" style={{ color: k.texto, animationDelay: "calc(var(--entrada, 0s) + 1s)" }}>{c.bajada}</p>
          <div className="rf-pal mt-5" style={{ animationDelay: "calc(var(--entrada, 0s) + 1.1s)" }}><Vivo c={c} abierto={k.acento} className="text-[15px]" style={{ color: k.texto }} /></div>
          <div className="rf-pal mt-9 flex flex-wrap items-center gap-x-7 gap-y-4" style={{ animationDelay: "calc(var(--entrada, 0s) + 1.2s)" }}>
            <button type="button" data-demo data-iman className={boton} style={{ background: k.tinta, color: k.fondo, outlineColor: k.tinta }}>Agendar una primera conversación</button>
            <button type="button" data-demo className={enlace}>o escríbenos por WhatsApp</button>
          </div>
        </div>
        <div className="rf-pal relative mx-auto w-full max-w-[520px]" style={{ animationDelay: "calc(var(--entrada, 0s) + .5s)" }}>
          <div className="rf-respira"><div className="rf-forma relative aspect-[4/5] overflow-hidden"><div data-paralaje="0.08" className="absolute -inset-y-[8%] inset-x-0"><Img src={f(0)} alt={`${c.nombre}, ${c.ciudad}`} /></div></div></div>
          <p aria-hidden style={libro} className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[clamp(30px,5vw,44px)] italic text-white [text-shadow:0_2px_24px_rgba(0,0,0,.35)]"><span className="rf-in absolute inset-x-0">inhala</span><span className="rf-ex absolute inset-x-0">exhala</span></p>
          {c.estrellas ? (
            <p className="absolute -bottom-4 left-0 rounded-[18px] px-5 py-4 md:-left-8" style={{ background: k.fondo, boxShadow: "0 20px 50px rgba(40,30,20,.12)" }}>
              <span style={libro} className="text-[34px] leading-none">{nota(c.estrellas)}</span>
              <span className="ml-2 text-[14px]" style={{ color: k.texto }}>de 5 · {c.resenas} opiniones en Google</span>
            </p>
          ) : null}
        </div>
      </section></Sec>

      <Sec id="presentacion" c={c}>{/* Lo que nos traen: palabras sueltas, como se dicen. */}
      <section className="mx-auto max-w-[1280px] px-5 py-14 md:px-10 md:py-24">
        <p className="text-[15px]" style={{ color: k.texto }}>Lo que nos traen</p>
        <ul className="mt-8 flex flex-wrap gap-x-3 gap-y-4 md:gap-x-4 md:gap-y-5">
          {motivos.map((m, i) => (
            <li key={m} data-rev style={{ ...cursiva, boxShadow: `inset 0 0 0 1px ${k.linea}`, ["--d" as string]: `${i * 0.07}s` } as CSSProperties} className="rounded-full px-6 py-2.5 text-[clamp(24px,3.4vw,46px)] leading-tight">{m}</li>
          ))}
        </ul>
      </section>

      {/* Cómo trabajamos: un texto con aire y una foto vertical. */}
      <section className="mx-auto grid max-w-[1280px] gap-12 px-5 py-14 md:px-10 md:py-24 lg:grid-cols-[1fr_1.3fr] lg:gap-24">
        <div data-rev className="relative aspect-[3/4] overflow-hidden rounded-t-full"><div data-paralaje="0.12" className="absolute -inset-y-[10%] inset-x-0"><Img src={f(1)} alt={c.nombre} /></div></div>
        <div className="flex flex-col justify-center">
          <p className="text-[15px]" style={{ color: k.texto }}>Cómo trabajamos</p>
          <p data-rev style={libro} className="mt-6 text-[clamp(32px,4vw,56px)] leading-[1.1] tracking-[-0.025em]">{t.intro}</p>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {[["Sin juicios", "Hablas a tu ritmo."], ["Confidencial", "Siempre."], ["Presencial o en línea", "Como te quede mejor."]].map(([a, b], i) => (
              <div key={a} data-rev style={{ ["--d" as string]: `${i * 0.1}s` } as CSSProperties} className="border-t pt-4" >
                <p className="text-[17px] font-semibold">{a}</p>
                <p className="mt-1 text-[15px]" style={{ color: k.texto }}>{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section></Sec>

      <Sec id="servicios" c={c}>{/* Servicios: tarjetas que se apilan una sobre otra al bajar. */}
      <section id="como" className="mx-auto max-w-[1280px] px-3 py-14 md:px-10 md:py-24">
        <h2 data-rev style={libro} className="px-2 text-[clamp(44px,7vw,104px)] leading-[.95] tracking-[-0.035em]">En qué podemos <span style={{ fontStyle: "italic" }}>acompañarte</span></h2>
        <div className="mt-10 md:mt-16">
          {c.servicios.map((s, i) => (
            <article key={s} className="sticky mb-4 grid min-h-[340px] gap-6 overflow-hidden rounded-[28px] p-7 md:min-h-[420px] md:grid-cols-[1.2fr_1fr] md:rounded-[40px] md:p-12" style={{ top: `${84 + i * 18}px`, background: fondos[i % 4], color: tintas[i % 4], boxShadow: i ? "0 -20px 40px rgba(40,30,20,.08)" : undefined }}>
              <div className="flex flex-col justify-between gap-10">
                <span style={cursiva} className="text-[28px] opacity-70">{["Uno", "Dos", "Tres", "Cuatro", "Cinco", "Seis"][i] ?? i + 1}</span>
                <div>
                  <h3 style={libro} className="text-[clamp(34px,4.4vw,64px)] leading-[1] tracking-[-0.03em]">{s}</h3>
                  <p className="mt-4 max-w-[40ch] text-[17px] leading-relaxed opacity-80">{c.detalles[i] || "Te escuchamos y buscamos juntos la mejor forma de avanzar."}</p>
                </div>
              </div>
              {/* En el celular también va su forma con foto (sistema/191): sin ella la tarjeta quedaba vacía. */}
              <div className="rf-forma relative aspect-square w-32 self-end justify-self-end overflow-hidden md:w-auto md:self-center md:justify-self-auto" style={{ animationDelay: `${-i * 3}s` }}><Img src={f(i + 2)} alt={s} /></div>
            </article>
          ))}
        </div>
      </section></Sec>

      <Sec id="empezar" c={c}>{/* ¿Qué te trae por aquí? Arma el primer mensaje (sistema/191). */}
      <PrimerMensaje negocio={c.nombre} bloque={bloqueDe(c, "empezar")} titulo={libro} cursiva={cursiva} boton={{ className: boton, style: { background: k.tinta, color: k.fondo } }} /></Sec>

      <Sec id="rubro" grupo c={c}>{/* Lo propio de su rubro (sistema/135). */}
      <Extras c={c} k={k} fotos={fotos} e={{ titulo: { ...libro, letterSpacing: "-0.03em" }, nombre: libro, etiqueta: cursiva, radio: 28, tarjeta: { fondo: k.suave, texto: k.tinta }, destacada: { fondo: k.bloque, texto: k.sobreBloque }, boton: boton, botonEstilo: { background: k.tinta, color: k.fondo }, ancho: "mx-auto max-w-[1280px] px-5 md:px-10" }} /></Sec>

      <Sec id="frase" c={c}>{/* La frase que se enciende al leerla, sobre el color oscuro. */}
      <div style={{ color: k.bloque }}><Onda color={k.bloque} /></div>
      <section className="px-5 py-20 md:px-10 md:py-36" style={{ background: k.bloque, color: k.sobreBloque }}>
        <p data-progreso style={{ ...libro, ["--n" as string]: frase.length } as CSSProperties} className="rf-luz mx-auto max-w-[1100px] text-center text-[clamp(34px,5.4vw,84px)] leading-[1.08] tracking-[-0.03em]">
          {frase.map((p, i) => <span key={i} style={{ ["--i" as string]: i } as CSSProperties}>{p} </span>)}
        </p>
      </section>
      <Onda color={k.bloque} arriba /></Sec>

      <Sec id="respira" c={c}>{/* Un ejercicio de respiración que se puede hacer ya. */}
      <section id="respira" className="mx-auto grid max-w-[1280px] items-center gap-12 px-5 py-20 md:px-10 md:py-32 lg:grid-cols-2">
        <div>
          <p className="text-[15px]" style={{ color: k.texto }}>Antes de escribirnos</p>
          <h2 data-rev style={libro} className="mt-5 text-[clamp(44px,6vw,92px)] leading-[.95] tracking-[-0.035em]">Tómate treinta segundos para ti.</h2>
          <p data-rev className="mt-6 max-w-[38ch] text-[18px] leading-relaxed" style={{ color: k.texto }}>Sigue el círculo: inhala mientras crece, exhala mientras se encoge. Cuatro veces.</p>
        </div>
        <div data-rev><Respira acento={k.acento} sobre={k.tinta} tinta={k.tinta} /></div>
      </section></Sec>

      <Sec id="pasos" c={c}>{/* El primer paso, en tres. */}
      <section className="mx-auto max-w-[1280px] px-5 py-14 md:px-10 md:py-24">
        <h2 data-rev style={libro} className="text-[clamp(40px,5.4vw,80px)] leading-[.95] tracking-[-0.035em]">Cómo empezar</h2>
        <ol className={`mt-12 grid gap-10 md:mt-16 md:gap-8 ${t.proceso.length > 3 ? "md:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-3"}`}>
          {t.proceso.map(([a, b], i) => (
            <li key={a} data-rev style={{ ["--d" as string]: `${i * 0.12}s` } as CSSProperties} className="relative">
              <span style={cursiva} className="grid h-20 w-20 place-items-center rounded-full text-[34px]" aria-hidden><span className="absolute h-20 w-20 rounded-full" style={{ background: k.suave }} /><span className="relative">{i + 1}</span></span>
              <p className="mt-6 text-[24px] font-semibold tracking-[-0.01em]">{a}</p>
              <p className="mt-2 max-w-[32ch] text-[16px] leading-relaxed" style={{ color: k.texto }}>{b}</p>
            </li>
          ))}
        </ol>
      </section></Sec>

      <Sec id="equipo" c={c}>{/* Quién te va a escuchar. */}
      <section className="mx-auto max-w-[1280px] px-5 py-14 md:px-10 md:py-24">
        <div className="grid items-center gap-10 rounded-[32px] p-7 md:grid-cols-[auto_1fr] md:gap-16 md:rounded-[48px] md:p-14" style={{ background: k.suave }}>
          <div data-rev className="mx-auto aspect-square w-[220px] overflow-hidden rounded-full md:w-[300px]"><Img src={f(5)} alt="Quién te atiende" /></div>
          <div>
            <p className="text-[15px]" style={{ color: k.texto }}>{t.equipo.titulo}</p>
            <p data-rev style={libro} className="mt-4 text-[clamp(32px,3.8vw,54px)] leading-[1.05] tracking-[-0.025em]">{t.equipo.frase}</p>
            <p data-rev className="mt-5 max-w-[46ch] text-[17px] leading-relaxed" style={{ color: k.texto }}>{t.equipo.detalle}</p>
          </div>
        </div>
      </section></Sec>

      <Sec id="preguntas" c={c}>{/* Preguntas. */}
      <section id="preguntas" className="mx-auto max-w-[920px] px-5 py-14 md:px-10 md:py-24">
        <h2 data-rev style={libro} className="text-center text-[clamp(40px,5.4vw,80px)] leading-[.95] tracking-[-0.035em]">Preguntas que <span style={{ fontStyle: "italic" }}>todos</span> se hacen</h2>
        <div className="mt-12">
          {t.preguntas.map(([q, a]) => (
            <details key={q} data-rev className="border-b" style={{ borderColor: k.linea }}>
              <summary className="flex items-center justify-between gap-6 py-7">
                <span style={libro} className="text-[clamp(24px,2.4vw,32px)] leading-tight">{q}</span>
                <span className="rf-mas text-[28px] font-light" aria-hidden>+</span>
              </summary>
              <p className="max-w-[56ch] pb-8 text-[17px] leading-relaxed" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Dónde estamos. */}
      <section id="visitanos" className="mx-auto max-w-[1280px] px-5 py-14 md:px-10 md:py-24">
        <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
          <div className="flex flex-col justify-between gap-10 rounded-[32px] p-7 md:p-12" style={{ boxShadow: `inset 0 0 0 1px ${k.linea}` }}>
            <div>
              <p className="text-[15px]" style={{ color: k.texto }}>Dónde estamos</p>
              <p style={libro} className="mt-4 text-[clamp(30px,3.2vw,46px)] leading-[1.05] tracking-[-0.02em]">{c.direccion || c.ciudad}</p>
              <p className="mt-3 text-[16px]" style={{ color: k.texto }}>También atendemos en línea, por videollamada.</p>
            </div>
            <dl>
              {c.horario.map(([d, h]) => (
                <div key={d} className="flex justify-between gap-4 border-t py-4 text-[16px]" style={{ borderColor: k.linea }}><dt style={{ color: k.texto }}>{d}</dt><dd className="text-right font-medium">{h}</dd></div>
              ))}
            </dl>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
              <button type="button" data-demo className={boton} style={{ background: k.tinta, color: k.fondo }}>Escribir por WhatsApp</button>
              {c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer" className={enlace}>Abrir en Maps</a> : null}
            </div>
          </div>
          <div data-rev className="relative min-h-[380px] overflow-hidden rounded-[32px]" style={{ background: k.suave }}>
            <iframe title={`Mapa de ${c.nombre}`} src={mapaInsertado(c)} loading="lazy" className="absolute inset-0 h-full w-full border-0" style={{ filter: "grayscale(1) sepia(.25) contrast(.95)" }} />
          </div>
        </div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre con el color del negocio y una onda. */}
      <Onda color={k.acento} />
      <section className="px-5 pb-44 pt-10 text-center md:px-10 md:pb-48 md:pt-16" style={{ background: k.acento, color: k.sobreAcento }}>
        <p data-rev style={cursiva} className="mx-auto max-w-[12ch] text-[clamp(56px,11vw,170px)] leading-[.9] tracking-[-0.04em]">{t.cierre}.</p>
        <button type="button" data-demo data-iman className={`${boton} mt-10 min-h-14 px-8 text-[16px]`} style={{ background: k.sobreAcento, color: k.acento }}>Agendar una primera conversación</button>
        <p className="mt-16 text-[14px] opacity-80">© {new Date().getFullYear()} {c.nombre} · {c.ciudad}</p>
      </section></Sec>
      </Orden>
    </div>
  );
}
