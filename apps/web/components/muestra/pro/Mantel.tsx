// Plantilla pro «Mantel» (sistema/133): elegante, de alta cocina, para restaurantes finos, vinotecas y hoteles boutique.
// Cormorant Garamond fina con Jost, verde casi negro, marfil y dorado. Portada a pantalla completa con acercamiento lento,
// fotos que se abren desde el centro, filas que alternan, un menú enmarcado, columnas de fotos que se mueven a distinta
// velocidad y una mesa que se puede «reservar» eligiendo día y personas.
import "@fontsource-variable/cormorant-garamond/wght.css";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "@fontsource-variable/jost/wght.css";
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import type { Paleta } from "../estilos";
import { nota } from "../Cielo";
import { textosDe } from "./textos";
import { Movimiento } from "./Movimiento";
import { Magia } from "./Magia";
import { Vivo } from "./Vivo";
import { Extras, type EstiloExtras } from "./Extras";
import { Equipo } from "./Equipo";
import { Img, Mapa, estiloBase, tras, Luz, v } from "./comun";
import { Orden, Sec } from "./Sec";
import { MesaReserva } from "./MesaReserva";
import { bloqueDe } from "./bloques";

const fina: CSSProperties = { fontFamily: "'Cormorant Garamond Variable', 'Cormorant Garamond', Georgia, serif", fontWeight: 400 };
const cursiva: CSSProperties = { ...fina, fontStyle: "italic", fontWeight: 300 };
const cuerpo: CSSProperties = { fontFamily: "'Jost Variable', 'Helvetica Neue', Arial, sans-serif", fontWeight: 350 };
const ROMANOS = ["I", "II", "III", "IV", "V", "VI", "VII"];

function Adorno({ color }: { color: string }) {
  return (
    <span aria-hidden className="mx-auto flex items-center justify-center gap-3">
      <span className="h-px w-12" style={{ background: color }} /><span className="h-2 w-2 rotate-45" style={{ border: `1px solid ${color}` }} /><span className="h-px w-12" style={{ background: color }} />
    </span>
  );
}

export function Mantel({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  const t = textosDe(c);
  const f = (i: number) => (fotos.length ? fotos[i % fotos.length] : undefined);
  const etiqueta = "text-[12px] uppercase tracking-[.32em]";
  const boton = "inline-flex min-h-[54px] items-center justify-center px-9 text-[13px] uppercase tracking-[.24em] transition-colors duration-500 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4";
  // Lo de la carta: sale en la portada (los tres primeros) y en «Esta temporada».
  const platos: [string, string][] = t.platos ?? c.servicios.map((s, i): [string, string] => [s, c.detalles[i] ?? ""]);
  // El estilo de las secciones de listas y de «Quién atiende» (sistema/204).
  const ex: EstiloExtras = { titulo: cursiva, tituloClase: "text-[clamp(44px,6vw,84px)] leading-none", nombre: fina, etiqueta: { textTransform: "uppercase", letterSpacing: ".24em", fontSize: 12 }, radio: 0, tarjeta: { fondo: k.suave, texto: k.tinta, borde: k.linea }, destacada: { fondo: k.acento, texto: k.sobreAcento }, boton: boton, botonEstilo: { boxShadow: `inset 0 0 0 1px ${k.acento}`, color: k.tinta }, ancho: "mx-auto max-w-[1300px] px-5 md:px-10" };
  return (
    <div style={{ ...cuerpo, background: k.fondo, color: k.tinta, ["--m-fuente-titulo" as string]: "'Cormorant Garamond Variable', Georgia, serif", ["--m-peso-titulo" as string]: 400, ["--m-estilo-titulo" as string]: "italic" } as CSSProperties} className="mt min-h-screen overflow-x-clip antialiased">
      <Movimiento />
      <Magia />
      <style>{`${estiloBase("mt", "opacity: 0; transform: translateY(24px);")}
        .mt [data-rev] { transition-duration: 1.6s; }
        [data-mov] .mt [data-rev="foto"]:not([data-visto]) { opacity: 1; transform: none; clip-path: inset(38% 38% 38% 38%); }
        .mt [data-rev="foto"] { clip-path: inset(0 0 0 0); transition: clip-path 1.8s cubic-bezier(.7,0,.2,1); }
        @keyframes mt-acerca { from { transform: scale(1.22); } to { transform: scale(1.02); } }
        @keyframes mt-aparece { from { opacity: 0; letter-spacing: .12em; filter: blur(8px); } to { opacity: 1; filter: none; } }
        @keyframes mt-baja { from { transform: scaleY(0); } to { transform: scaleY(1); } }
        .mt-acerca { animation: mt-acerca 6s cubic-bezier(.16,1,.3,1) both; }
        .mt-aparece { animation: mt-aparece 2.2s cubic-bezier(.16,1,.3,1) both; }
        .mt-baja { transform-origin: top; animation: mt-baja 1.6s cubic-bezier(.7,0,.2,1) both; }
        .mt img[data-foto] { filter: saturate(.82) contrast(1.04) brightness(.92) sepia(.08); }
        .mt div:has(> img[data-foto])::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(120% 90% at 50% 40%, transparent 50%, rgba(5,12,9,.45)); }
        .mt-op input { position: absolute; opacity: 0; pointer-events: none; }
        .mt-op label { cursor: pointer; transition: background .4s, color .4s; }
        .mt-op input:checked + label { background: var(--m-acento); color: var(--m-sobreAcento); }
        .mt-op input:focus-visible + label { outline: 1px solid var(--m-acento); outline-offset: 3px; }
        .mt [data-cabecera][data-bajo="1"] { background: color-mix(in srgb, var(--m-fondo) 90%, transparent); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
        /* La portada viva (sistema/149): la luz de una vela que sigue el dedo; lo demás queda en penumbra. Titila apenas. */
        @keyframes mt-llama { 0%, 100% { opacity: 1; } 20% { opacity: .9; } 45% { opacity: .97; } 62% { opacity: .86; } 80% { opacity: .95; } }
        .mt-vela { background: radial-gradient(circle at calc(var(--tx, .5) * 100%) calc(var(--ty, .45) * 100%), rgba(255,196,120,.22) 0, rgba(255,170,90,.08) 14%, rgba(5,12,9,0) 26%, rgba(5,12,9,.62) 58%); mix-blend-mode: normal; animation: mt-llama 3.2s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .mt-acerca, .mt-aparece, .mt-baja, .mt-vela { animation: none; } }
      `}</style>

      <header data-cabecera className="sticky top-0 z-30 transition-[background] duration-700">
        <div className="mx-auto grid h-20 max-w-[1400px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 md:px-10" style={{ color: "var(--m-tinta)" }}>
          <nav className={`hidden gap-8 md:flex ${etiqueta}`}><a href="#experiencia">Experiencia</a><a href="#menu">Menú</a></nav>
          <span style={fina} className="col-start-2 truncate text-center text-[22px] tracking-[.18em] md:text-[26px]">{c.nombre.toUpperCase()}</span>
          <button type="button" data-demo className={`${etiqueta} justify-self-end border-b pb-1`} style={{ borderColor: k.acento }}>Reservar</button>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada (sistema/205): la carta de esta noche, enmarcada junto a la foto. Antes, titular centrado sobre foto oscura. */}
      <section id="inicio" data-toque className="relative -mt-20 grid min-h-[100svh] grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]" style={{ background: k.bloque, color: k.sobreBloque }}>
        <div className="relative min-h-[58svh] overflow-hidden lg:min-h-full">
          <div data-paralaje="0.12" className="absolute -inset-y-[8%] inset-x-0"><Img src={f(0)} alt={`${c.nombre}, ${c.ciudad}`} className="mt-acerca" /></div>
          <div aria-hidden className="absolute inset-x-0 top-0 h-32" style={{ background: "linear-gradient(180deg, rgba(5,12,9,.55), rgba(5,12,9,0))" }} />
          <div aria-hidden className="mt-vela pointer-events-none absolute inset-0" />
        </div>
        <div className="flex items-center px-5 pb-16 pt-14 md:px-12 lg:pt-32">
          <div className="mt-aparece relative mx-auto w-full max-w-[520px] px-7 py-12 text-center md:px-12 md:py-14" style={{ border: `1px solid ${k.acento}`, animationDelay: tras(0.25) }}>
            <span aria-hidden className="pointer-events-none absolute inset-2" style={{ border: "1px solid color-mix(in srgb, var(--m-acento) 40%, transparent)" }} />
            <p className={etiqueta} style={{ color: k.acento }}>{c.rubro} · {c.ciudad}</p>
            <p style={cursiva} className="mt-5 text-[clamp(46px,5.4vw,76px)] leading-[.95]">{c.nombre}</p>
            <div className="mt-6"><Adorno color={k.acento} /></div>
            <h1 style={fina} className="mx-auto mt-6 max-w-[24ch] text-[clamp(22px,2.2vw,28px)] leading-snug">{t.promesa}</h1>
            <ol className="mt-8 grid gap-4">
              {platos.slice(0, 3).map(([s, d], i) => (
                <li key={s} className="mt-aparece" style={{ animationDelay: tras(0.6 + i * 0.15) }}>
                  <p className={etiqueta} style={{ color: k.acento }}>{ROMANOS[i]}</p>
                  <p style={fina} className="mt-1 text-[21px] leading-tight">{s}</p>
                  {d ? <p className="mx-auto mt-1 max-w-[36ch] text-[13px]" style={{ color: "color-mix(in srgb, var(--m-sobreBloque) 70%, transparent)" }}>{d}</p> : null}
                </li>
              ))}
            </ol>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <button type="button" data-demo data-iman className={boton} style={{ background: k.acento, color: k.sobreAcento }}>Reservar una mesa</button>
              <a href="#menu" className={boton} style={{ boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--m-sobreBloque) 55%, transparent)" }}>Ver la carta</a>
            </div>
            <div className="mt-6 flex justify-center"><Vivo c={c} abierto={k.acento} className="text-[12px] uppercase tracking-[.18em]" style={{ color: k.sobreBloque }} /></div>
          </div>
        </div>
      </section></Sec>

      <Sec id="presentacion" c={c}>{/* Presentación centrada. */}
      <section className="mx-auto max-w-[920px] px-6 py-24 text-center md:py-40">
        <Adorno color={k.acento} />
        <Luz texto={t.intro} className="mt-luz mt-10 text-[clamp(30px,3.8vw,52px)] leading-[1.2]" style={fina} />
        {c.estrellas ? <p className={`mt-12 ${etiqueta}`} style={{ color: k.acento }}>{nota(c.estrellas)} de 5 · {c.resenas} comensales en Google</p> : null}
      </section></Sec>

      <Sec id="servicios" c={c}>{/* La experiencia: filas que alternan foto y texto. */}
      <section id="experiencia" className="mx-auto max-w-[1300px] px-5 md:px-10">
        {c.servicios.slice(0, 3).map((s, i) => (
          <article key={s} className={`grid items-center gap-10 py-12 md:grid-cols-2 md:gap-20 md:py-16 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
            <div data-rev="foto" className="relative aspect-[4/5] overflow-hidden"><div data-paralaje="0.08" className="absolute -inset-y-[8%] inset-x-0"><Img src={f(i + 1)} alt={s} /></div></div>
            <div className={i % 2 ? "md:text-right" : ""}>
              <p style={{ ...cursiva, color: k.acento }} className="text-[64px] leading-none md:text-[90px]">{ROMANOS[i]}</p>
              <h2 data-rev style={fina} className="mt-4 text-[clamp(40px,4.6vw,68px)] leading-[1]">{s}</h2>
              <p data-rev className={`mt-6 max-w-[38ch] text-[17px] leading-[1.8] ${i % 2 ? "md:ml-auto" : ""}`} style={{ color: k.texto }}>{c.detalles[i] || "Preparado con calma, servido con cuidado."}</p>
            </div>
          </article>
        ))}
      </section></Sec>

      <Sec id="carta" c={c}>{/* El menú, enmarcado. */}
      <section id="menu" className="px-5 py-24 md:px-10 md:py-36" style={{ background: k.bloque, color: k.sobreBloque }}>
        <div data-rev className="relative mx-auto max-w-[720px] px-6 py-16 text-center md:px-16 md:py-20" style={{ border: `1px solid ${k.acento}` }}>
          <span aria-hidden className="absolute inset-2" style={{ border: `1px solid color-mix(in srgb, var(--m-acento) 40%, transparent)` }} />
          <p className={etiqueta} style={{ color: k.acento }}>Menú de ejemplo</p>
          <h2 style={cursiva} className="mt-5 text-[clamp(46px,6vw,80px)] leading-none">Esta temporada</h2>
          <div className="mt-6"><Adorno color={k.acento} /></div>
          <ol className="mt-10 grid gap-8">
            {platos.slice(0, 6).map(([s, d], i) => (
              <li key={s} data-rev style={v({ "--d": `${i * 0.08}s` })}>
                <p className={etiqueta} style={{ color: k.acento }}>{ROMANOS[i]}</p>
                <p style={fina} className="mt-2 text-[28px] leading-tight md:text-[32px]">{s}</p>
                {d ? <p className="mx-auto mt-1 max-w-[40ch] text-[15px]" style={{ color: "color-mix(in srgb, var(--m-sobreBloque) 70%, transparent)" }}>{d}</p> : null}
              </li>
            ))}
          </ol>
        </div>
      </section></Sec>

      <Sec id="rubro" grupo c={c}>{/* Lo propio de su rubro (sistema/135). */}
      <Extras c={c} k={k} fotos={fotos} e={ex} /></Sec>

      <Sec id="galeria" c={c}>{/* Fotos en dos columnas que se mueven a distinta velocidad. */}
      {fotos.length > 2 && (
        <section aria-label="Fotos" className="mx-auto grid max-w-[1300px] grid-cols-2 gap-3 overflow-hidden px-3 py-24 md:gap-6 md:px-10 md:py-36">
          <div data-paralaje="-0.06" className="grid gap-3 md:gap-6">{[2, 4].map((i) => <div key={i} data-rev="foto" className="relative aspect-[3/4] overflow-hidden"><Img src={f(i)} alt={c.nombre} /></div>)}</div>
          <div data-paralaje="0.08" className="mt-24 grid gap-3 md:mt-48 md:gap-6">{[3, 5].map((i) => <div key={i} data-rev="foto" className="relative aspect-[3/4] overflow-hidden"><Img src={f(i)} alt={c.nombre} /></div>)}</div>
        </section>
      )}</Sec>

      <Sec id="reservar" c={c}>{/* Reserva tu mesa: la mesa se pone sola con un plato por persona (sistema/192). */}
      <MesaReserva negocio={c.nombre} horario={c.horario} bloque={bloqueDe(c, "reservar")} titulo={fina} cursiva={cursiva} etiqueta={etiqueta} boton={{ className: boton, style: { background: k.acento, color: k.sobreAcento } }} /></Sec>

      <Sec id="equipo" c={c}><Equipo c={c} k={k} e={ex} /></Sec>

      <Sec id="preguntas" c={c}>{/* Preguntas. */}
      <section className="mx-auto max-w-[820px] px-5 py-16 md:py-24">
        <div className="text-center"><Adorno color={k.acento} /></div>
        <div className="mt-10">
          {t.preguntas.map(([q, a]) => (
            <details key={q} data-rev className="border-b" style={{ borderColor: k.linea }}>
              <summary className="flex items-center justify-between gap-6 py-7"><span style={fina} className="text-[26px] leading-tight md:text-[30px]">{q}</span><span className="mt-mas text-[26px] font-light" style={{ color: k.acento }}>+</span></summary>
              <p className="pb-8 text-[17px] leading-[1.8]" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Dónde. */}
      <section id="visitanos" className="mx-auto grid max-w-[1300px] gap-10 px-5 py-20 md:grid-cols-2 md:px-10 md:py-28">
        <div className="flex flex-col justify-center text-center md:text-left">
          <p className={etiqueta} style={{ color: k.acento }}>Encuéntranos</p>
          <p style={fina} className="mt-5 text-[clamp(36px,4vw,56px)] leading-[1.05]">{c.direccion || c.ciudad}</p>
          {c.telefono ? <p className="mt-3 text-[16px]" style={{ color: k.texto }}>{c.telefono}</p> : null}
          <dl className="mt-10">{c.horario.map(([d, h]) => <div key={d} className="flex justify-between gap-4 border-t py-4 text-[16px]" style={{ borderColor: k.linea }}><dt style={{ color: k.texto }}>{d}</dt><dd>{h}</dd></div>)}</dl>
        </div>
        <div data-rev="foto" className="relative min-h-[440px] overflow-hidden"><Mapa c={c} filtro="grayscale(1) invert(.92) sepia(.2) contrast(.9)" /></div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre. */}
      <footer className="px-5 pb-44 pt-20 text-center md:pt-32" style={{ background: k.bloque, color: k.sobreBloque }}>
        <Adorno color={k.acento} />
        <p data-rev style={cursiva} className="mx-auto mt-10 max-w-[16ch] text-[clamp(56px,10vw,150px)] leading-[.9]">{c.nombre}</p>
        <button type="button" data-demo className={`${boton} mt-12`} style={{ background: k.acento, color: k.sobreAcento }}>Reservar una mesa</button>
        <p className={`mt-16 ${etiqueta}`} style={{ color: "color-mix(in srgb, var(--m-sobreBloque) 60%, transparent)" }}>© {new Date().getFullYear()} · {c.ciudad}</p>
      </footer></Sec>
      </Orden>
    </div>
  );
}
