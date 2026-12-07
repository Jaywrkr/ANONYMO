// Plantilla pro «Mosaico» rehecha (sistema/135): collage artesanal. Papel kraft, fotos pegadas con cinta, bordes de papel
// rasgado entre secciones, notas escritas a mano con flechas (Caveat), titulares en Gloock y texto en Work Sans. Todo se
// pega en su sitio al aparecer. Para pastelerías, floristerías, tiendas de regalos, fotógrafos y talleres artesanales.
import "@fontsource/gloock/400.css";
import "@fontsource-variable/caveat/wght.css";
import "@fontsource-variable/work-sans/wght.css";
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import type { Paleta } from "../estilos";
import { nota, Estrella } from "../Cielo";
import { textosDe } from "./textos";
import { Movimiento } from "./Movimiento";
import { Magia } from "./Magia";
import { Vivo } from "./Vivo";
import { Extras } from "./Extras";
import { Img, Mapa, estiloBase, tras, v } from "./comun";
import { Orden, Sec } from "./Sec";

const titular: CSSProperties = { fontFamily: "'Gloock', Georgia, serif", fontWeight: 400 };
const mano: CSSProperties = { fontFamily: "'Caveat Variable', 'Comic Sans MS', cursive", fontWeight: 600 };
const cuerpo: CSSProperties = { fontFamily: "'Work Sans Variable', 'Helvetica Neue', Arial, sans-serif" };
const PAPEL = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='p'><feTurbulence type='fractalNoise' baseFrequency='.65' numOctaves='3'/><feColorMatrix values='0 0 0 0 .45 0 0 0 0 .33 0 0 0 0 .2 0 0 0 .09 0'/></filter><rect width='100%' height='100%' filter='url(%23p)'/></svg>\")";

/** Un borde de papel rasgado. */
function Rasgado({ color, arriba = false }: { color: string; arriba?: boolean }) {
  return <svg aria-hidden viewBox="0 0 1200 40" preserveAspectRatio="none" className={`block h-6 w-full md:h-10 ${arriba ? "rotate-180" : ""}`}><path d="M0 40 L0 18 L40 24 L80 12 L130 22 L170 9 L220 20 L270 14 L310 26 L360 10 L410 19 L460 8 L510 23 L560 13 L600 25 L650 11 L700 21 L750 7 L800 22 L850 15 L900 27 L950 12 L1000 20 L1050 9 L1100 24 L1150 14 L1200 19 L1200 40 Z" fill={color} /></svg>;
}

/** Una flecha hecha a mano. */
function Flecha({ color, className = "" }: { color: string; className?: string }) {
  return <svg aria-hidden viewBox="0 0 120 60" className={className}><path d="M6 50 C 30 10, 70 6, 104 22" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" /><path d="M92 10 L106 23 L88 30" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

/** Una foto pegada con cinta. */
function Pegada({ src, alt, giro, cinta, className = "" }: { src?: string; alt: string; giro: number; cinta: string; className?: string }) {
  return (
    <figure data-rev className={`relative bg-white p-2.5 pb-3 ${className}`} style={v({ "--g": `${giro}deg`, transform: `rotate(${giro}deg)`, boxShadow: "0 18px 34px rgba(60,40,20,.18)" })}>
      <span aria-hidden className="absolute -top-3 left-1/2 z-10 h-7 w-24 -translate-x-1/2 -rotate-3 opacity-80" style={{ background: cinta, clipPath: "polygon(3% 0, 97% 4%, 100% 100%, 0 94%)" }} />
      <div className="relative aspect-[4/5] overflow-hidden"><Img src={src} alt={alt} /></div>
    </figure>
  );
}

export function Mosaico({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  const t = textosDe(c);
  const f = (i: number) => (fotos.length ? fotos[i % fotos.length] : undefined);
  const cinta = "color-mix(in srgb, var(--m-acento) 55%, #F4E7C8)";
  const boton = "inline-flex min-h-[52px] items-center justify-center rounded-[10px] px-7 text-[15px] font-semibold transition-transform duration-300 hover:-rotate-1 hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4";
  return (
    <div style={{ ...cuerpo, background: k.fondo, backgroundImage: PAPEL, color: k.tinta }} className="mo min-h-screen overflow-x-clip antialiased">
      <Movimiento />
      <Magia />
      <style>{`${estiloBase("mo", "opacity: 0; transform: translateY(-30px) rotate(calc(var(--g, 0deg) * 3)) scale(1.08);")}
        .mo [data-rev] { transition-timing-function: cubic-bezier(.34,1.56,.64,1); transition-duration: .9s; }
        @keyframes mo-pega { from { opacity: 0; transform: translateY(-40px) rotate(-10deg) scale(1.1); } to { opacity: 1; transform: rotate(var(--g, 0deg)); } }
        @keyframes mo-escribe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
        .mo-pega { animation: mo-pega .9s cubic-bezier(.34,1.56,.64,1) both; }
        .mo-escribe { animation: mo-escribe 1.4s steps(18) both; }
        .mo img[data-foto] { filter: saturate(.92) contrast(1.02) sepia(.12) brightness(1.03); }
        .mo [data-cabecera][data-bajo="1"] { background: var(--m-fondo); box-shadow: 0 6px 0 -3px var(--m-linea); }
        /* La portada viva (sistema/149): las fotos pegadas se despegan y se mueven con el dedo. Una manito lo enseña. */
        @keyframes mo-mano { 0%, 100% { translate: 0 0; opacity: 0; } 15%, 70% { opacity: 1; } 45% { translate: -38px 16px; } }
        .mo-mano { animation: mo-mano 2.4s ease-in-out calc(var(--entrada, 0s) + 2s) 2 both; }
        @media (prefers-reduced-motion: reduce) { .mo-pega, .mo-escribe, .mo-mano { animation: none; } .mo-mano { display: none; } }
      `}</style>

      <header data-cabecera className="sticky top-0 z-30 transition-[box-shadow] duration-300">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 px-5 md:h-20 md:px-8">
          <span style={titular} className="truncate text-[22px] md:text-[26px]">{c.nombre}</span>
          <nav className="hidden items-center gap-8 text-[15px] lg:flex"><a href="#hacemos">Lo que hacemos</a><a href="#como">Cómo pedir</a><a href="#visitanos">Visítanos</a></nav>
          <button type="button" data-demo className={`${boton} min-h-11 shrink-0 px-5`} style={{ background: k.tinta, color: k.fondo }}>Pedir</button>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada: el titular con una nota a mano, y un collage de tres fotos pegadas. */}
      <section id="inicio" className="mx-auto grid max-w-[1240px] items-center gap-14 px-5 pb-20 pt-10 md:px-8 md:pt-16 lg:grid-cols-[1.1fr_1fr]">
        <div className="relative">
          <p style={{ ...mano, color: k.acento, animationDelay: tras(0.1) }} className="mo-escribe text-[28px]">hecho a mano en {c.ciudad}</p>
          <h1 style={titular} className="mo-pega mt-2 text-[clamp(50px,8vw,118px)] leading-[.98] tracking-[-0.01em]">{t.promesa}</h1>
          <div className="relative mt-8 max-w-[36ch]">
            <p className="text-[18px] leading-relaxed" style={{ color: k.texto }}>{c.bajada}</p>
            <Vivo c={c} abierto={k.acento} className="mt-3 text-[22px]" style={{ ...mano, color: k.tinta }} />
            <Flecha color={k.acento} className="absolute -bottom-14 left-[55%] hidden h-12 w-24 rotate-[20deg] md:block" />
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button type="button" data-demo data-iman className={boton} style={{ background: k.acento, color: k.sobreAcento }}>Pedir por WhatsApp</button>
            {c.estrellas ? <span style={mano} className="text-[24px]">{nota(c.estrellas)} <Estrella className="inline h-4 w-4 align-[-2px]" color="currentColor" /> y {c.resenas} reseñas</span> : null}
          </div>
        </div>
        <div className="relative mx-auto h-[460px] w-full max-w-[520px] md:h-[560px]">
          <div data-arrastra="0" className="mo-pega absolute left-0 top-6 w-[58%]" style={{ animationDelay: tras(0.3) }}><Pegada src={f(0)} alt={c.nombre} giro={-6} cinta={cinta} /></div>
          <div data-arrastra="0" className="mo-pega absolute right-0 top-0 w-[48%]" style={{ animationDelay: tras(0.5) }}><Pegada src={f(1)} alt={c.nombre} giro={5} cinta={cinta} /></div>
          <div data-arrastra="0" className="mo-pega absolute bottom-0 left-[26%] w-[50%]" style={{ animationDelay: tras(0.7) }}><Pegada src={f(2)} alt={c.nombre} giro={-2} cinta={cinta} /></div>
          <p style={{ ...mano, color: k.acento }} className="pointer-events-none absolute -right-2 bottom-10 rotate-[-8deg] text-[26px] md:-right-8">¡recién hecho!</p>
          <span aria-hidden className="mo-mano pointer-events-none absolute right-[18%] top-[36%] z-20 text-[30px]">👆</span>
        </div>
      </section></Sec>

      <Sec id="presentacion" c={c}>{/* Presentación en una hoja de papel. */}
      <Rasgado color={k.suave} />
      <section className="px-5 py-20 md:px-8 md:py-28" style={{ background: k.suave }}>
        <div className="mx-auto max-w-[900px] text-center">
          <p data-rev style={titular} className="text-[clamp(30px,3.8vw,54px)] leading-[1.18]">{t.intro}</p>
          <p data-rev style={{ ...mano, color: k.acento }} className="mt-8 text-[30px]">— con cariño, el equipo de {c.nombre}</p>
        </div>
      </section>
      <Rasgado color={k.suave} arriba /></Sec>

      <Sec id="servicios" c={c}>{/* Lo que hacemos: tarjetas como etiquetas de papel con su foto pegada. */}
      <section id="hacemos" className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-28">
        <div className="flex items-end gap-4"><h2 data-rev style={titular} className="text-[clamp(44px,6vw,92px)] leading-[.95]">Lo que hacemos</h2><Flecha color={k.acento} className="mb-4 hidden h-10 w-20 md:block" /></div>
        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {c.servicios.map((s, i) => (
            <article key={s} data-rev className="relative" style={v({ "--g": `${[-2, 2, -1, 3][i % 4]}deg`, "--d": `${i * 0.08}s` })}>
              <Pegada src={f(i + 3)} alt={s} giro={[-3, 2, -1, 3][i % 4]} cinta={cinta} />
              <h3 style={titular} className="mt-6 text-[28px] leading-tight">{s}</h3>
              {c.detalles[i] ? <p className="mt-2 text-[16px] leading-relaxed" style={{ color: k.texto }}>{c.detalles[i]}</p> : null}
            </article>
          ))}
        </div>
      </section></Sec>

      <Sec id="rubro" grupo c={c}><Extras c={c} k={k} fotos={fotos} e={{ titulo: titular, tituloClase: "text-[clamp(40px,5.4vw,84px)] leading-[.95]", nombre: titular, etiqueta: mano, radio: 6, tarjeta: { fondo: "#FFFDF8", texto: k.tinta, borde: k.linea }, destacada: { fondo: k.acento, texto: k.sobreAcento }, boton, botonEstilo: { background: k.tinta, color: k.fondo }, ancho: "mx-auto max-w-[1240px] px-5 md:px-8" }} /></Sec>

      <Sec id="pasos" c={c}>{/* Cómo pedir: una lista escrita a mano en una hoja de cuaderno. */}
      <section id="como" className="mx-auto max-w-[1000px] px-5 py-20 md:px-8 md:py-28">
        <div data-rev className="relative px-7 py-12 md:px-14" style={v({ background: "#FFFDF8", backgroundImage: `repeating-linear-gradient(transparent 0 39px, ${k.linea} 39px 40px)`, boxShadow: "0 24px 50px rgba(60,40,20,.14)", "--g": "-1deg", transform: "rotate(-1deg)" })}>
          <span aria-hidden className="absolute -top-3 left-10 h-7 w-28 rotate-2 opacity-80" style={{ background: cinta }} />
          <h2 style={titular} className="text-[clamp(38px,5vw,68px)] leading-none">Cómo pedir</h2>
          <ol className="mt-8 grid gap-6">
            {t.proceso.map(([a, b], i) => (
              <li key={a} className="grid grid-cols-[48px_1fr] items-baseline gap-4">
                <span style={{ ...mano, color: k.acento }} className="text-[40px] leading-none">{i + 1}.</span>
                <div><p style={mano} className="text-[30px] leading-tight">{a}</p><p className="mt-1 text-[16px]" style={{ color: k.texto }}>{b}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section></Sec>

      <Sec id="equipo" c={c}>{/* El equipo, con su nota a mano. */}
      <section className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 md:grid-cols-[auto_1fr] md:px-8">
        <div className="mx-auto w-[260px] md:w-[320px]"><Pegada src={f(6)} alt={t.equipo.titulo} giro={-3} cinta={cinta} /></div>
        <div>
          <p style={{ ...mano, color: k.acento }} className="text-[28px]">{t.equipo.titulo}</p>
          <p data-rev style={titular} className="mt-3 text-[clamp(32px,3.8vw,56px)] leading-[1.05]">{t.equipo.frase}</p>
          <p data-rev className="mt-5 max-w-[46ch] text-[17px] leading-relaxed" style={{ color: k.texto }}>{t.equipo.detalle}</p>
        </div>
      </section></Sec>

      <Sec id="preguntas" c={c}>{/* Preguntas en tarjetitas. */}
      <section className="mx-auto max-w-[1000px] px-5 py-20 md:px-8 md:py-28">
        <h2 data-rev style={titular} className="text-center text-[clamp(40px,5.4vw,80px)] leading-none">Preguntas</h2>
        <div className="mt-10 grid gap-4">
          {t.preguntas.map(([q, a], i) => (
            <details key={q} data-rev className="rounded-[6px] px-6 md:px-8" style={v({ background: "#FFFDF8", boxShadow: "0 10px 24px rgba(60,40,20,.1)", "--g": `${i % 2 ? 0.6 : -0.6}deg`, transform: `rotate(${i % 2 ? 0.6 : -0.6}deg)` })}>
              <summary className="flex items-center justify-between gap-6 py-6"><span style={titular} className="text-[22px] leading-tight md:text-[26px]">{q}</span><span style={{ ...mano, color: k.acento }} className="mo-mas text-[34px] leading-none">+</span></summary>
              <p className="pb-7 text-[16px] leading-relaxed" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Visítanos. */}
      <Rasgado color={k.bloque} />
      <section id="visitanos" className="px-5 pb-44 pt-16 md:px-8 md:pt-24" style={{ background: k.bloque, color: k.sobreBloque }}>
        <div className="mx-auto grid max-w-[1240px] gap-10 md:grid-cols-2">
          <div>
            <p style={mano} className="text-[30px] opacity-90">ven a vernos</p>
            <p style={titular} className="mt-2 text-[clamp(34px,4vw,60px)] leading-[1.05]">{c.direccion || c.ciudad}</p>
            {c.telefono ? <p className="mt-3 text-[17px] opacity-80">{c.telefono}</p> : null}
            <dl className="mt-8">{c.horario.map(([d, h]) => <div key={d} className="flex justify-between gap-4 border-t py-4 text-[16px]" style={{ borderColor: "color-mix(in srgb, var(--m-sobreBloque) 25%, transparent)" }}><dt className="opacity-80">{d}</dt><dd className="font-semibold">{h}</dd></div>)}</dl>
            <button type="button" data-demo data-iman className={`${boton} mt-8`} style={{ background: k.sobreBloque, color: k.bloque }}>Pedir por WhatsApp</button>
          </div>
          <div data-rev className="relative min-h-[380px] bg-white p-2.5" style={v({ "--g": "1.5deg", transform: "rotate(1.5deg)" })}>
            <span aria-hidden className="absolute -top-3 left-1/2 z-10 h-7 w-24 -translate-x-1/2 opacity-80" style={{ background: cinta }} />
            <div className="relative h-full min-h-[360px] overflow-hidden"><Mapa c={c} filtro="sepia(.35) saturate(.8)" /></div>
          </div>
        </div>
        <p style={titular} className="mx-auto mt-24 max-w-[1240px] text-[clamp(56px,10vw,160px)] leading-[.9]">{t.cierre}.</p>
        <p className="mx-auto mt-8 max-w-[1240px] text-[14px] opacity-75">© {new Date().getFullYear()} {c.nombre} · {c.ciudad}</p>
      </section></Sec>
      </Orden>
    </div>
  );
}
