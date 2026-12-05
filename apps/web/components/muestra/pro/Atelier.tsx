// Plantilla pro «Atelier» (sistema/133): editorial de moda, para dermatología, estética, salones de belleza, spas y uñas.
// Bodoni Moda con Albert Sans, rosa empolvado y tinta café, fotos en óvalo, cursivas gigantes como portada de revista,
// servicios que muestran su foto al pasar, una galería tipo revista y botones finos con borde.
// Lo que la hace memorable (sistema/191): «Arma tu visita» compone una tarjeta de invitación con lo que eliges.
import "@fontsource-variable/bodoni-moda/opsz.css";
import "@fontsource-variable/bodoni-moda/opsz-italic.css";
import "@fontsource-variable/albert-sans/wght.css";
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import type { Paleta } from "../estilos";
import { nota } from "../Cielo";
import { textosDe } from "./textos";
import { Movimiento } from "./Movimiento";
import { Magia } from "./Magia";
import { Vivo } from "./Vivo";
import { Extras } from "./Extras";
import { Img, Mapa, estiloBase, tras, Luz, v } from "./comun";
import { Orden, Sec } from "./Sec";
import { ArmaTuVisita } from "./ArmaTuVisita";
import { bloqueDe } from "./bloques";

const bodoni: CSSProperties = { fontFamily: "'Bodoni Moda Variable', 'Didot', Georgia, serif", fontWeight: 400, fontVariationSettings: "'opsz' 96" };
const italica: CSSProperties = { ...bodoni, fontStyle: "italic" };
const cuerpo: CSSProperties = { fontFamily: "'Albert Sans Variable', 'Helvetica Neue', Arial, sans-serif" };

export function Atelier({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  const t = textosDe(c);
  const f = (i: number) => (fotos.length ? fotos[i % fotos.length] : undefined);
  const motivos = t.motivos.length ? t.motivos : c.servicios;
  const palabras = t.promesa.replace(/\.$/, "").split(" ");
  const corte = Math.ceil(palabras.length / 2);
  const boton = "inline-flex min-h-[52px] items-center justify-center rounded-full px-8 text-[14px] font-medium tracking-[.04em] transition-colors duration-500 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4";
  return (
    <div style={{ ...cuerpo, background: k.fondo, color: k.tinta, ["--m-fuente-titulo" as string]: "'Bodoni Moda Variable', Georgia, serif", ["--m-peso-titulo" as string]: 400, ["--m-estilo-titulo" as string]: "normal" } as CSSProperties} className="at min-h-screen overflow-x-clip pb-40 antialiased">
      <Movimiento />
      <Magia />
      <style>{`${estiloBase("at", "opacity: 0; transform: translateY(30px);")}
        [data-mov] .at [data-rev="ovalo"]:not([data-visto]) { opacity: 1; transform: none; clip-path: ellipse(14% 14% at 50% 50%); }
        .at [data-rev="ovalo"] { clip-path: ellipse(50% 50% at 50% 50%); transition: clip-path 1.6s cubic-bezier(.7,0,.2,1); }
        @keyframes at-sube { from { opacity: 0; transform: translateY(40%) skewY(6deg); } to { opacity: 1; transform: none; } }
        @keyframes at-ovalo { from { clip-path: ellipse(0% 0% at 50% 50%); } to { clip-path: ellipse(50% 50% at 50% 50%); } }
        @keyframes at-acerca { from { transform: scale(1.25); } to { transform: scale(1); } }
        .at-sube { display: inline-block; animation: at-sube 1.3s cubic-bezier(.16,1,.3,1) both; }
        .at-ovalo { animation: at-ovalo 1.8s cubic-bezier(.7,0,.2,1) both; }
        .at-ovalo img { animation: at-acerca 3s cubic-bezier(.16,1,.3,1) both; }
        .at img[data-foto] { filter: saturate(.78) contrast(.96) brightness(1.05) sepia(.1); }
        .at div:has(> img[data-foto])::after { content: ""; position: absolute; inset: 0; pointer-events: none; mix-blend-mode: soft-light; background: linear-gradient(160deg, rgba(255,214,200,.5), rgba(120,60,50,.25)); }
        .at-fila .at-flota { opacity: 0; transform: translate(-50%, -50%) scale(.6) rotate(-8deg); transition: opacity .5s, transform .7s cubic-bezier(.16,1,.3,1); }
        .at-fila:hover .at-flota { opacity: 1; transform: translate(-50%, -50%) scale(1) rotate(-4deg); }
        .at-fila:hover .at-nombre { font-style: italic; padding-left: .3em; }
        .at-nombre { transition: padding .5s cubic-bezier(.16,1,.3,1); }
        .at [data-cabecera][data-bajo="1"] { background: color-mix(in srgb, var(--m-fondo) 88%, transparent); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); }
        @media (hover: none) { .at-flota { display: none; } }
        /* La portada viva (sistema/149): el óvalo es un espejo: se inclina hacia el dedo y un brillo lo cruza cada tanto. */
        .at-espejo { transform: perspective(900px) rotateY(calc((var(--tx, .5) - .5) * 14deg)) rotateX(calc((.45 - var(--ty, .45)) * 10deg)); }
        @keyframes at-brillo { 0%, 62% { translate: -120% 0; } 100% { translate: 120% 0; } }
        .at-brillo { background: linear-gradient(105deg, transparent 35%, rgba(255,255,255,.55) 48%, rgba(255,255,255,.15) 54%, transparent 64%); mix-blend-mode: soft-light; animation: at-brillo 6s ease-in-out calc(var(--entrada, 0s) + 1.6s) infinite both; }
        @media (prefers-reduced-motion: reduce) { .at-sube, .at-ovalo, .at-ovalo img, .at-brillo { animation: none; } .at-brillo { display: none; } .at-espejo { transform: none; } }
      `}</style>

      <header data-cabecera className="sticky top-0 z-30 transition-[background] duration-500">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-5 md:h-20 md:px-10">
          <span style={italica} className="min-w-0 truncate text-[22px] md:text-[26px]">{c.nombre}</span>
          <nav className="hidden items-center gap-9 text-[14px] lg:flex" style={{ color: k.texto }}><a href="#servicios">Servicios</a><a href="#ritual">Tu cita</a><a href="#visitanos">Visítanos</a></nav>
          <button type="button" data-demo className={`${boton} min-h-11 shrink-0 px-6`} style={{ boxShadow: `inset 0 0 0 1px ${k.tinta}` }}>Reservar</button>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada tipo revista: el titular rodea un óvalo. */}
      <section id="inicio" data-toque className="mx-auto max-w-[1400px] px-5 pb-16 pt-8 md:px-10 md:pt-12">
        <div className="flex items-center justify-between text-[12px] uppercase tracking-[.24em]" style={{ color: k.texto }}><span>{c.rubro}</span><span>{c.ciudad}</span></div>
        <div className="mt-6 h-px" style={{ background: k.tinta }} />
        <div className="relative mt-10 grid items-center gap-8 lg:grid-cols-[1fr_auto_1fr] lg:gap-12">
          <h1 style={bodoni} className="text-[clamp(52px,7.4vw,124px)] leading-[.9] tracking-[-0.03em] lg:text-right">
            {palabras.slice(0, corte).map((p, i) => <span key={i} className="at-sube mr-[.2em]" style={{ animationDelay: tras(0.2 + i * 0.1) }}>{p}</span>)}
            {/* En el celular el titular va entero arriba (sistema/171): partido por el óvalo, la segunda mitad quedaba fuera de la pantalla. */}
            {/* .at-sube es inline-block y le ganaba a lg:hidden: la segunda mitad salía dos veces en escritorio (sistema/203). */}
            <span className="lg:hidden">{palabras.slice(corte).map((p, i) => <span key={`m${i}`} className="at-sube mr-[.2em]" style={{ animationDelay: tras(0.5 + i * 0.1), color: k.acento, fontStyle: "italic" }}>{p}</span>)}</span>
          </h1>
          <div className="at-espejo mx-auto"><div className="at-ovalo relative mx-auto aspect-[3/4.4] w-[min(52vw,380px)] lg:w-[min(70vw,380px)] overflow-hidden rounded-[50%]" style={{ animationDelay: tras(0.3) }}><Img src={f(0)} alt={`${c.nombre}, ${c.ciudad}`} /><span aria-hidden className="at-brillo pointer-events-none absolute inset-0" /></div></div>
          <div>
            <p style={italica} className="hidden text-[clamp(52px,7.4vw,124px)] leading-[.9] tracking-[-0.03em] lg:block">
              {palabras.slice(corte).map((p, i) => <span key={i} className="at-sube mr-[.2em]" style={{ animationDelay: tras(0.5 + i * 0.1), color: k.acento }}>{p}</span>)}
            </p>
            <p className="at-sube mt-8 max-w-[32ch] text-[17px] leading-relaxed" style={{ color: k.texto, animationDelay: tras(1) }}>{c.bajada}</p>
            <div className="at-sube mt-4" style={{ animationDelay: tras(1.05) }}><Vivo c={c} abierto={k.acento} className="text-[12px] uppercase tracking-[.2em]" style={{ color: k.texto }} /></div>
            <div className="at-sube mt-8 flex flex-wrap gap-3" style={{ animationDelay: tras(1.15) }}>
              <button type="button" data-demo data-iman className={boton} style={{ background: k.tinta, color: k.fondo }}>Reservar por WhatsApp</button>
              {c.estrellas ? <span className="inline-flex items-center px-2 text-[14px]" style={{ color: k.texto }}><span className="mr-1.5 text-[18px] font-medium tabular-nums" style={{ color: k.tinta }}>★ {nota(c.estrellas)}</span>· {c.resenas} reseñas</span> : null}
            </div>
          </div>
        </div>
      </section></Sec>

      <Sec id="presentacion" c={c}>{/* Cinta en cursiva. */}
      <div aria-hidden className="overflow-hidden border-y py-6" style={{ borderColor: k.tinta }}>
        <div className="at-cinta" style={v({ "--vel": "44s" })}>
          {[0, 1].map((r) => <div key={r} className="flex shrink-0 items-center">{motivos.map((m) => <span key={m} className="flex items-center whitespace-nowrap"><span style={italica} className="px-8 text-[clamp(34px,4.6vw,68px)]">{m}</span><span className="h-5 w-3 rounded-[50%]" style={{ background: k.acento }} /></span>)}</div>)}
        </div>
      </div>

      {/* Presentación. */}
      <section className="mx-auto grid max-w-[1400px] gap-12 px-5 pb-16 pt-24 md:px-10 md:pb-20 md:pt-36 lg:grid-cols-[1fr_2fr]">
        <div data-rev="ovalo" className="relative mx-auto aspect-[3/4] w-[70%] overflow-hidden rounded-[50%] lg:w-full"><Img src={f(1)} alt={c.nombre} /></div>
        <div className="flex flex-col justify-center">
          <p className="text-[12px] uppercase tracking-[.24em]" style={{ color: k.texto }}>Nuestra forma</p>
          <Luz texto={t.intro} className="at-luz mt-6 text-[clamp(32px,4vw,60px)] leading-[1.1] tracking-[-0.02em]" style={bodoni} />
        </div>
      </section></Sec>

      <Sec id="servicios" c={c}>{/* Servicios: al pasar, aparece su foto en un óvalo. */}
      <section id="servicios" className="mx-auto max-w-[1400px] px-5 md:px-10">
        <div className="flex items-end justify-between gap-4 pb-6">
          <h2 data-rev style={italica} className="text-[clamp(52px,8vw,128px)] leading-[.9]">Servicios</h2>
          <p className="text-[12px] uppercase tracking-[.24em]" style={{ color: k.texto }}>{String(c.servicios.length).padStart(2, "0")}</p>
        </div>
        {c.servicios.map((s, i) => (
          <div key={s} data-rev className="at-fila relative grid gap-4 border-t py-8 md:grid-cols-[80px_1.3fr_1fr_auto] md:items-center md:gap-10 md:py-10" style={{ borderColor: k.tinta }}>
            <span className="flex items-center gap-4 text-[13px] tracking-[.2em]" style={{ color: k.texto }}>{String(i + 1).padStart(2, "0")}<span className="relative block aspect-[3/4] w-14 overflow-hidden rounded-[50%] md:hidden"><Img src={f(i + 2)} alt="" /></span></span>
            <p style={bodoni} className="at-nombre text-[clamp(32px,4vw,58px)] leading-[1]">{s}</p>
            <p className="max-w-[40ch] text-[16px] leading-relaxed" style={{ color: k.texto }}>{c.detalles[i] || "Hecho a tu medida, con calma."}</p>
            <button type="button" data-demo className={`${boton} justify-self-start`} style={{ boxShadow: `inset 0 0 0 1px ${k.tinta}` }}>Reservar</button>
            <div aria-hidden className="at-flota pointer-events-none absolute left-[62%] top-1/2 z-10 aspect-[3/4] w-[200px] overflow-hidden rounded-[50%]"><Img src={f(i + 2)} alt="" /></div>
          </div>
        ))}
      </section></Sec>

      <Sec id="arma" c={c}>{/* Arma tu visita (sistema/191). */}
      <ArmaTuVisita negocio={c.nombre} servicios={c.servicios} bloque={bloqueDe(c, "arma")} titulo={bodoni} cursiva={italica} boton={{ className: boton, style: { background: k.tinta, color: k.fondo } }} /></Sec>

      <Sec id="rubro" grupo c={c}>{/* Lo propio de su rubro (sistema/135). */}
      <Extras c={c} k={k} fotos={fotos} e={{ titulo: italica, tituloClase: "text-[clamp(48px,7vw,110px)] leading-[.92]", nombre: bodoni, etiqueta: { textTransform: "uppercase", letterSpacing: ".2em", fontSize: 12 }, radio: 32, tarjeta: { fondo: k.suave, texto: k.tinta }, destacada: { fondo: k.bloque, texto: k.sobreBloque }, boton: boton, botonEstilo: { boxShadow: `inset 0 0 0 1px ${k.tinta}` }, ancho: "mx-auto max-w-[1400px] px-5 md:px-10" }} /></Sec>

      <Sec id="pasos" c={c}>{/* Tu cita, paso a paso. */}
      <section id="ritual" className="mt-24 px-5 py-24 md:mt-36 md:px-10 md:py-32" style={{ background: k.bloque, color: k.sobreBloque }}>
        <div className="mx-auto max-w-[1400px]">
          <h2 data-rev style={italica} className="text-[clamp(48px,7vw,112px)] leading-[.92]">Tu cita</h2>
          <ol className={`mt-14 grid gap-10 ${t.proceso.length > 3 ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
            {t.proceso.map(([a, b], i) => (
              <li key={a} data-rev className="border-t pt-6" style={v({ borderColor: "currentColor", "--d": `${i * 0.12}s` })}>
                <p style={italica} className="text-[60px] leading-none opacity-50">{i + 1}</p>
                <p style={bodoni} className="mt-6 text-[30px] leading-tight">{a}</p>
                <p className="mt-3 max-w-[32ch] text-[16px] leading-relaxed opacity-80">{b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section></Sec>

      <Sec id="galeria" c={c}>{/* Galería tipo revista. */}
      {fotos.length > 2 && (
        <section aria-label="Fotos" className="mx-auto grid max-w-[1400px] grid-cols-2 gap-3 px-5 py-24 md:grid-cols-12 md:gap-5 md:px-10 md:py-36">
          <div data-rev="ovalo" className="relative col-span-1 aspect-[3/4] overflow-hidden rounded-[50%] md:col-span-4 md:mt-24"><Img src={f(3)} alt={c.nombre} /></div>
          <div data-rev className="relative col-span-1 aspect-[3/4] overflow-hidden md:col-span-5"><div data-paralaje="0.08" className="absolute -inset-y-[8%] inset-x-0"><Img src={f(4)} alt={c.nombre} /></div></div>
          <div className="col-span-2 flex flex-col justify-end md:col-span-3">
            <p style={italica} className="text-[clamp(30px,3vw,44px)] leading-[1.1]">«{t.motivos[0] ?? c.servicios[0]}, con criterio.»</p>
            <div data-rev className="relative mt-6 aspect-square overflow-hidden rounded-t-full"><Img src={f(5)} alt={c.nombre} /></div>
          </div>
        </section>
      )}</Sec>

      <Sec id="equipo" c={c}>{/* Quién te atiende. */}
      <section className="mx-auto grid max-w-[1400px] items-center gap-12 px-5 md:grid-cols-2 md:px-10">
        <div>
          <p className="text-[12px] uppercase tracking-[.24em]" style={{ color: k.texto }}>{t.equipo.titulo}</p>
          <p data-rev style={bodoni} className="mt-6 text-[clamp(34px,4vw,60px)] leading-[1.05]">{t.equipo.frase}</p>
          <p data-rev className="mt-6 max-w-[44ch] text-[17px] leading-relaxed" style={{ color: k.texto }}>{t.equipo.detalle}</p>
        </div>
        {c.estrellas ? (
          <div className="text-center md:text-right">
            <p style={italica} className="text-[clamp(120px,18vw,260px)] leading-[.8]"><span data-cuenta={String(c.estrellas)}>{nota(c.estrellas)}</span></p>
            <p className="mt-4 text-[12px] uppercase tracking-[.24em]" style={{ color: k.texto }}>{c.resenas} reseñas en Google</p>
          </div>
        ) : null}
      </section></Sec>

      <Sec id="preguntas" c={c}>{/* Preguntas. */}
      <section className="mx-auto max-w-[1000px] px-5 py-24 md:px-10 md:py-36">
        <h2 data-rev style={italica} className="text-center text-[clamp(44px,6vw,92px)] leading-[.95]">Preguntas</h2>
        <div className="mt-12">
          {t.preguntas.map(([q, a]) => (
            <details key={q} data-rev className="border-t" style={{ borderColor: k.tinta }}>
              <summary className="flex items-center justify-between gap-6 py-7"><span style={bodoni} className="text-[24px] leading-tight md:text-[30px]">{q}</span><span className="at-mas text-[24px] font-light">+</span></summary>
              <p className="pb-8 text-[17px] leading-relaxed" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Visítanos. */}
      <section id="visitanos" className="mx-auto grid max-w-[1400px] gap-5 px-5 md:grid-cols-[1fr_1.2fr] md:px-10">
        <div className="flex flex-col justify-between gap-10 rounded-[32px] p-8 md:p-12" style={{ background: k.suave }}>
          <p style={italica} className="text-[clamp(40px,4.4vw,64px)] leading-[.95]">Te esperamos</p>
          <div>
            <p className="text-[19px]">{c.direccion || c.ciudad}</p>
            {c.telefono ? <p className="mt-1 text-[15px]" style={{ color: k.texto }}>{c.telefono}</p> : null}
            <dl className="mt-6">{c.horario.map(([d, h]) => <div key={d} className="flex justify-between gap-4 border-t py-4 text-[15px]" style={{ borderColor: k.linea }}><dt style={{ color: k.texto }}>{d}</dt><dd>{h}</dd></div>)}</dl>
          </div>
          <button type="button" data-demo className={`${boton} self-start`} style={{ background: k.tinta, color: k.fondo }}>Reservar por WhatsApp</button>
        </div>
        <div data-rev className="relative min-h-[420px] overflow-hidden rounded-[32px]"><Mapa c={c} filtro="grayscale(1) sepia(.35) hue-rotate(-20deg) contrast(.92)" /></div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre. */}
      <section className="mx-auto grid max-w-[1400px] items-center gap-10 px-5 py-24 md:grid-cols-[auto_1fr] md:px-10 md:py-36">
        <div data-rev="ovalo" className="relative mx-auto aspect-[3/4] w-[220px] overflow-hidden rounded-[50%] md:w-[300px]"><Img src={f(2)} alt={c.nombre} /></div>
        <div>
          <p data-rev style={italica} className="text-[clamp(60px,10vw,170px)] leading-[.86]">{t.cierre}.</p>
          <button type="button" data-demo data-iman className={`${boton} mt-10`} style={{ background: k.acento, color: k.sobreAcento }}>Reservar por WhatsApp</button>
        </div>
      </section>
      <footer className="mx-auto flex max-w-[1400px] flex-wrap justify-between gap-3 border-t px-5 pt-6 text-[12px] uppercase tracking-[.2em] md:px-10" style={{ borderColor: k.tinta, color: k.texto }}>
        <span>{c.nombre}</span><span>{c.direccion || c.ciudad}</span><span>© {new Date().getFullYear()}</span>
      </footer></Sec>
      </Orden>
    </div>
  );
}
