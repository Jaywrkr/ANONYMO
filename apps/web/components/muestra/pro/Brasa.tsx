// Plantilla pro «Brasa» (sistema/133): callejera y gritona, para hamburguesas, food trucks, pizzerías y cervecerías.
// Anton condensada gigante en mayúsculas con Space Grotesk, negro carbón, mostaza y rojo kétchup. Fotos metidas dentro del
// titular, cintas que corren, un sello que gira, botones con sombra dura y una galería que pasa de lado mientras bajas.
import "@fontsource/anton/400.css";
import "@fontsource-variable/space-grotesk/wght.css";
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
import { Img, Mapa, estiloBase, tras, Luz, v, Chispa } from "./comun";
import { Orden, Sec } from "./Sec";
import { Antojo } from "./Antojo";
import { bloqueDe } from "./bloques";

const grito: CSSProperties = { fontFamily: "'Anton', 'Impact', 'Arial Narrow', sans-serif", fontWeight: 400, textTransform: "uppercase" };
const cuerpo: CSSProperties = { fontFamily: "'Space Grotesk Variable', 'Helvetica Neue', Arial, sans-serif" };

export function Brasa({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  const t = textosDe(c);
  const f = (i: number) => (fotos.length ? fotos[i % fotos.length] : undefined);
  const motivos = t.motivos.length ? t.motivos : c.servicios;
  // Primera frase: su primera palabra con la foto metida, y el resto en mostaza. Segunda frase: hueca.
  const [f1 = "", f2 = ""] = t.promesa.split(/(?<=\.)\s+/);
  const [l1, ...resto1] = f1.split(" ");
  const boton = "inline-flex min-h-14 items-center justify-center px-7 text-[15px] font-bold uppercase tracking-[.06em] transition-[transform,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4";
  const duro = (col: string) => ({ boxShadow: `5px 5px 0 ${col}`, border: `2px solid ${k.tinta}` });
  const hoy = `${!c.horarioReal ? "Horario" : c.hoy === "Cerrado" ? "Hoy" : "Abierto hoy"} ${c.hoy}`;
  // El estilo de las secciones de listas y de «Quién atiende» (sistema/204).
  const ex: EstiloExtras = { titulo: grito, tituloClase: "text-[clamp(52px,8vw,120px)] leading-[.88]", nombre: grito, etiqueta: { fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em" }, radio: 0, tarjeta: { fondo: k.suave, texto: k.tinta, borde: k.linea }, destacada: { fondo: k.acento, texto: k.sobreAcento }, boton: boton, botonEstilo: { background: k.bloque, color: k.sobreBloque, border: `2px solid ${k.tinta}` }, ancho: "mx-auto max-w-[1400px] px-5 md:px-8" };
  return (
    <div style={{ ...cuerpo, background: k.fondo, color: k.tinta, ["--m-fuente-titulo" as string]: "'Anton', Impact, sans-serif", ["--m-peso-titulo" as string]: 400, ["--m-estilo-titulo" as string]: "normal" } as CSSProperties} className="bz min-h-screen overflow-x-clip antialiased">
      <Movimiento />
      <Magia />
      <style>{`${estiloBase("bz", "opacity: 0; transform: translateY(60px) skewY(4deg);")}
        @keyframes bz-sube { from { transform: translateY(105%); } to { transform: none; } }
        @keyframes bz-gira { to { transform: rotate(360deg); } }
        @keyframes bz-abre { from { transform: scaleX(0); } to { transform: none; } }
        .bz-linea { display: block; overflow: hidden; padding-bottom: .05em; margin-bottom: -.05em; } .bz-linea > span { display: block; animation: bz-sube .9s cubic-bezier(.7,0,.2,1) both; }
        .bz-gira { animation: bz-gira 14s linear infinite; }
        .bz-ventana { display: inline-block; vertical-align: middle; height: .78em; width: 1.7em; border-radius: 999px; overflow: hidden; margin: 0 .08em; transform-origin: left; animation: bz-abre 1s cubic-bezier(.7,0,.2,1) both; }
        .bz-hueca { -webkit-text-stroke: 2px var(--m-tinta); color: transparent; }
        .bz img[data-foto] { filter: saturate(1.25) contrast(1.12) brightness(.98); }
        .bz-fila-menu:hover .bz-mini { transform: scale(1.08) rotate(-3deg); }
        .bz-mini { transition: transform .4s cubic-bezier(.34,1.56,.64,1); }
        .bz [data-cabecera][data-bajo="1"] { background: var(--m-fondo); box-shadow: 0 2px 0 var(--m-acento); }
        /* La portada viva (sistema/149): brasas que suben y siguen el dedo; la última línea se llena de calor desde abajo. */
        @keyframes bz-calor { to { background-position: 0 100%; } }
        .bz-hueca.bz-llena { background: linear-gradient(0deg, var(--m-acento) 0 50%, transparent 50%) 0 0 / 100% 200% no-repeat; -webkit-background-clip: text; background-clip: text; animation: bz-calor 1.6s cubic-bezier(.6,0,.3,1) calc(var(--entrada, 0s) + 1.3s) forwards; }
        @media (prefers-reduced-motion: reduce) { .bz-linea > span, .bz-gira, .bz-ventana { animation: none; } .bz-hueca.bz-llena { animation: none; background-position: 0 100%; } }
      `}</style>

      {/* Cinta de arriba con lo de hoy. */}
      <div aria-hidden className="overflow-hidden py-2" style={{ background: k.acento, color: k.sobreAcento }}>
        <div className="bz-cinta" style={v({ "--vel": "24s" })}>
          {[0, 1].map((r) => <div key={r} className="flex shrink-0">{[hoy, "Pide por WhatsApp", c.direccion || c.ciudad, "Pan de la casa"].map((x, i) => <span key={i} style={grito} className="whitespace-nowrap px-6 text-[15px] tracking-[.04em]">{x} <Chispa /></span>)}</div>)}
        </div>
      </div>

      <header data-cabecera className="sticky top-0 z-30 transition-[background,box-shadow] duration-300">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-5 md:h-20 md:px-8">
          <span style={grito} className="min-w-0 truncate text-[24px] leading-none md:text-[30px]">{c.nombre}</span>
          <nav className="hidden items-center gap-8 text-[14px] font-bold uppercase tracking-[.06em] lg:flex">
            <a href="#carta">La carta</a><a href="#como">Cómo pedir</a><a href="#visitanos">Dónde</a>
          </nav>
          <button type="button" data-demo className={`${boton} min-h-11 shrink-0 px-5`} style={{ background: k.bloque, color: k.sobreBloque, ...duro(k.acento) }}>Pedir</button>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada: titular gigante con una foto metida entre las palabras. */}
      <section id="inicio" className="relative isolate mx-auto max-w-[1400px] px-5 pb-10 pt-6 md:px-8 md:pt-10">
        <canvas aria-hidden data-chispas={`${k.acento},#FF7A1A,#FFD166`} className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />
        {/* En el celular el titular va más grande (sistema/192): a 54 px quedaba chico y cortado en líneas desparejas. */}
        {/* Titular largo (el cliente lo puede cambiar) baja de tamaño y suelta el interlineado para que las líneas no se pisen (sistema/207). */}
        <h1 style={grito} className={`leading-[.9] tracking-[-0.01em] ${t.promesa.length > 44 ? "text-[clamp(48px,11vw,120px)] md:text-[clamp(48px,7vw,120px)]" : "text-[clamp(64px,16.5vw,176px)] md:text-[clamp(64px,9vw,150px)]"}`}>
          <span className="bz-linea"><span style={{ animationDelay: tras(0.1) }}>{l1} <span className="bz-ventana" style={{ animationDelay: tras(0.7) }}><Img src={f(0)} alt="" /></span></span></span>
          <span className="bz-linea"><span style={{ animationDelay: tras(0.22), color: k.acento }}>{resto1.join(" ")}</span></span>
          {f2 ? <span className="bz-linea"><span style={{ animationDelay: tras(0.34) }} className="bz-hueca bz-llena">{f2}</span></span> : null}
        </h1>
        <div className="mt-10 grid items-end gap-10 md:grid-cols-[1fr_auto]">
          <div>
            <p className="max-w-[40ch] text-[18px] leading-relaxed md:text-[20px]" style={{ color: k.texto }}>{t.intro}</p>
            <Vivo c={c} abierto={k.acento} className="mt-4 text-[15px] font-bold uppercase tracking-[.04em]" style={{ color: k.tinta }} />
            <div className="mt-8 flex flex-wrap gap-4">
              <button type="button" data-demo data-iman className={boton} style={{ background: k.acento, color: k.sobreAcento, ...duro(k.bloque) }}>Pedir por WhatsApp</button>
              {c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer" className={boton} style={{ background: k.fondo, color: k.tinta, ...duro(k.acento), borderColor: k.tinta }}>Cómo llegar</a> : null}
            </div>
          </div>
          <div className="relative mx-auto grid h-44 w-44 place-items-center md:h-56 md:w-56">
            <svg aria-hidden viewBox="0 0 200 200" className="bz-gira absolute inset-0">
              <defs><path id="bz-c" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
              <circle cx="100" cy="100" r="98" fill={k.bloque} />
              <text style={{ ...grito, fontSize: 19, letterSpacing: 2, fill: k.sobreBloque }}><textPath href="#bz-c" textLength="488" lengthAdjust="spacing">RECIÉN HECHO · AL MOMENTO · RECIÉN HECHO · AL MOMENTO ·</textPath></text>
            </svg>
            <p style={{ ...grito, color: k.sobreBloque }} className="relative text-center leading-none">{c.estrellas ? <><span className="block text-[46px] md:text-[58px]">{nota(c.estrellas)}</span><span className="text-[13px] tracking-[.06em]">en Google</span></> : <span className="text-[30px]">Smash</span>}</p>
          </div>
        </div>
      </section>

      {/* Foto grande a todo el ancho que se mueve más lento. */}
      <div className="relative mx-3 h-[62svh] overflow-hidden md:mx-5 md:h-[78vh]" style={{ border: `2px solid ${k.tinta}` }}>
        <div data-paralaje="0.14" className="absolute -inset-y-[12%] inset-x-0"><Img src={f(1)} alt={c.nombre} /></div>
      </div></Sec>

      <Sec id="carta" c={c}>{/* Cinta enorme hueca. */}
      <div aria-hidden className="overflow-hidden py-10 md:py-16">
        <div className="bz-cinta" style={v({ "--vel": "40s" })}>
          {[0, 1].map((r) => <div key={r} className="flex shrink-0">{motivos.map((m, i) => <span key={m} style={grito} className={`whitespace-nowrap px-5 text-[clamp(56px,9vw,140px)] leading-none ${i % 2 ? "bz-hueca" : ""}`}>{m} <Chispa color={k.bloque} /></span>)}</div>)}
        </div>
      </div>

      {/* La carta: filas grandes con su foto chiquita. */}
      <section id="carta" className="mx-auto max-w-[1400px] px-5 py-10 md:px-8 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-8" style={{ borderBottom: `2px solid ${k.tinta}` }}>
          <h2 data-rev style={grito} className="text-[clamp(64px,11vw,170px)] leading-[.85]">La carta</h2>
          <p className="text-[14px] font-bold uppercase tracking-[.08em]" style={{ color: k.texto }}>Carta de ejemplo</p>
        </div>
        {c.servicios.map((s, i) => (
          <div key={s} data-rev className="bz-fila-menu grid grid-cols-[88px_1fr] items-center gap-5 py-6 md:grid-cols-[150px_1fr_auto] md:gap-10 md:py-8" style={{ borderBottom: `2px solid ${k.linea}` }}>
            {/* Número en vez de foto (sistema/203): con fotos de banco la de «Papas» salía con una hamburguesa. */}
            <div aria-hidden className="bz-mini grid aspect-square place-items-center rounded-full" style={{ background: i % 2 ? k.acento : k.tinta, color: i % 2 ? k.sobreAcento : k.fondo, ...duro(k.bloque) }}><span style={grito} className="text-[clamp(30px,4vw,56px)] leading-none">{String(i + 1).padStart(2, "0")}</span></div>
            <div>
              <p style={grito} className="text-[clamp(34px,5vw,72px)] leading-[.9]">{s}</p>
              {c.detalles[i] ? <p className="mt-2 max-w-[48ch] text-[16px] md:text-[18px]" style={{ color: k.texto }}>{c.detalles[i]}</p> : null}
            </div>
            <button type="button" data-demo className={`${boton} col-span-2 md:col-span-1`} style={{ background: k.fondo, color: k.tinta, ...duro(k.bloque), borderColor: k.tinta }} data-mensaje={`Hola, quiero pedir: ${s}`} aria-label={`Pedir ${s}`}>{s.length <= 18 ? `Pedir ${s.toLowerCase()}` : "Pedir"}</button>
          </div>
        ))}
      </section></Sec>

      <Sec id="antojo" c={c}>{/* ¿No sabes qué pedir? Gira (sistema/192). */}
      <Antojo negocio={c.nombre} platos={c.servicios} titulo={bloqueDe(c, "antojo").titulo} grito={grito} boton={boton} /></Sec>

      <Sec id="rubro" grupo c={c}>{/* Lo propio de su rubro (sistema/135). */}
      <Extras c={c} k={k} fotos={fotos} e={ex} /></Sec>

      <Sec id="frase" c={c}>{/* El texto que se enciende, sobre rojo. */}
      <section className="px-5 py-20 md:px-8 md:py-32" style={{ background: k.bloque, color: k.sobreBloque }}>
        <Luz texto={t.intro} className="bz-luz mx-auto max-w-[1200px] text-[clamp(40px,6.4vw,104px)] leading-[.92]" style={grito} />
        <div className={`mx-auto mt-14 grid max-w-[1200px] gap-6 ${c.estrellas ? "sm:grid-cols-3" : ""}`}>
          {[
            ...(c.estrellas ? [[nota(c.estrellas), "en Google"], [String(c.resenas), "reseñas"]] : []),
            [String(c.servicios.length), "cosas en la carta"],
          ].slice(0, 3).map(([n, x], i) => (
            <div key={x} data-rev className="pt-5" style={v({ borderTop: `2px solid ${k.sobreBloque}`, "--d": `${i * 0.1}s` })}>
              <p style={{ ...grito, color: k.acento }} className="text-[clamp(64px,8vw,120px)] leading-none">{n}</p>
              <p className="mt-2 text-[15px] font-bold uppercase tracking-[.06em]">{x}</p>
            </div>
          ))}
        </div>
      </section></Sec>

      <Sec id="pasos" c={c}>{/* Cómo pedir: tres paneles que se llenan al pasar. */}
      <section id="como" className="mx-auto max-w-[1400px] px-5 py-20 md:px-8 md:py-28">
        <h2 data-rev style={grito} className="text-[clamp(56px,9vw,140px)] leading-[.88]">Así de fácil</h2>
        <ol className={`mt-10 grid gap-4 ${t.proceso.length > 3 ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
          {t.proceso.map(([a, b], i) => (
            <li key={a} data-rev className="group relative flex min-h-[300px] flex-col justify-between overflow-hidden p-7 transition-colors duration-300 hover:text-[var(--m-sobreAcento)]" style={v({ border: `2px solid ${k.tinta}`, "--d": `${i * 0.1}s` })}>
              <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 transition-transform duration-500 group-hover:scale-y-100" style={{ background: k.acento }} />
              <span style={grito} className="relative text-[96px] leading-none">{String(i + 1).padStart(2, "0")}</span>
              <div className="relative"><p style={grito} className="text-[40px] leading-none">{a}</p><p className="mt-3 text-[16px] font-medium">{b}</p></div>
            </li>
          ))}
        </ol>
      </section></Sec>

      <Sec id="galeria" c={c}>{/* Galería que pasa de lado. */}
      {fotos.length > 2 && (
        <section aria-label="Fotos" data-progreso="fijo" className="relative h-[260vh]">
          <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
            <p style={grito} className="mx-auto mb-6 w-full max-w-[1400px] px-5 text-[clamp(40px,6vw,90px)] leading-none md:px-8">Recién salido <span style={{ color: k.acento }}>de la plancha</span></p>
            <div className="bz-fila flex w-max items-center gap-5 px-5 md:px-8">
              {[3, 4, 5, 0, 1, 2].map((i, j) => (
                <div key={j} className={`relative shrink-0 overflow-hidden ${j % 2 ? "h-[46svh] w-[64vw] -rotate-2 md:w-[28vw]" : "h-[38svh] w-[78vw] rotate-2 md:w-[36vw]"}`} style={{ border: `2px solid ${k.tinta}`, boxShadow: `8px 8px 0 ${j % 2 ? k.acento : k.bloque}` }}><Img src={f(i)} alt={c.nombre} /></div>
              ))}
            </div>
          </div>
        </section>
      )}</Sec>

      <Sec id="resenas" c={c}>{/* La nota de Google, enorme. */}
      {c.estrellas ? (
        <section className="mx-auto max-w-[1400px] px-5 py-16 text-center md:px-8 md:py-24">
          <p style={grito} className="text-[clamp(150px,34vw,460px)] leading-[.8]"><span data-cuenta={String(c.estrellas)}>{nota(c.estrellas)}</span></p>
          <div className="mt-6 flex justify-center gap-2">{[0, 1, 2, 3, 4].map((i) => <Estrella key={i} className="h-8 w-8" color={i < Math.round(c.estrellas!) ? k.acento : k.linea} />)}</div>
          <p className="mt-4 text-[16px] font-bold uppercase tracking-[.08em]" style={{ color: k.texto }}>{c.resenas} reseñas en Google</p>
        </section>
      ) : null}</Sec>

      <Sec id="equipo" c={c}><Equipo c={c} k={k} e={ex} /></Sec>

      <Sec id="preguntas" c={c}>{/* Preguntas. */}
      <section className="mx-auto max-w-[1100px] px-5 py-16 md:px-8 md:py-24">
        <h2 data-rev style={grito} className="text-[clamp(52px,8vw,120px)] leading-[.88]">Preguntas</h2>
        <div className="mt-8">
          {t.preguntas.map(([q, a]) => (
            <details key={q} data-rev style={{ borderTop: `2px solid ${k.tinta}` }}>
              <summary className="flex items-center justify-between gap-6 py-6"><span style={grito} className="text-[clamp(26px,3vw,40px)] leading-tight">{q}</span><span className="bz-mas text-[40px] font-bold leading-none" style={{ color: k.acento }}>+</span></summary>
              <p className="pb-8 text-[18px]" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Dónde. */}
      <section id="visitanos" className="mx-auto grid max-w-[1400px] gap-5 px-5 md:px-8 lg:grid-cols-[1.3fr_1fr]">
        <div data-rev className="relative min-h-[400px] overflow-hidden" style={{ border: `2px solid ${k.tinta}`, boxShadow: `10px 10px 0 ${k.acento}` }}><Mapa c={c} filtro="grayscale(1) invert(.9) contrast(1.1)" /></div>
        <div className="p-7 md:p-10" style={{ border: `2px solid ${k.tinta}` }}>
          <p style={grito} className="text-[clamp(44px,5vw,72px)] leading-[.9]">Ven o pide</p>
          <p className="mt-5 text-[20px] font-bold">{c.direccion || c.ciudad}</p>
          {c.telefono ? <p className="mt-1 text-[16px]" style={{ color: k.texto }}>{c.telefono}</p> : null}
          <dl className="mt-6">{c.horario.map(([d, h]) => <div key={d} className="flex justify-between gap-4 py-3 text-[16px] font-bold uppercase" style={{ borderTop: `1px solid ${k.linea}` }}><dt style={{ color: k.texto }}>{d}</dt><dd>{h}</dd></div>)}</dl>
          <button type="button" data-demo className={`${boton} mt-8 w-full`} style={{ background: k.bloque, color: k.sobreBloque, ...duro(k.acento) }}>Pedir por WhatsApp</button>
        </div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre en mostaza. */}
      <section className="mt-20 px-5 pb-44 pt-20 md:px-8 md:pt-28" style={{ background: k.acento, color: k.sobreAcento }}>
        <div className="mx-auto max-w-[1400px]">
          <p data-rev style={grito} className="text-[clamp(80px,19vw,300px)] leading-[.82]">{t.cierre}</p>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
            <p style={grito} className="text-[24px]">{c.nombre}</p>
            <button type="button" data-demo data-iman className={`${boton} min-h-16 px-10 text-[17px]`} style={{ background: k.sobreAcento, color: k.acento, boxShadow: `6px 6px 0 ${k.bloque}`, border: `2px solid ${k.sobreAcento}` }}>Pedir por WhatsApp</button>
          </div>
        </div>
      </section></Sec>
      </Orden>
    </div>
  );
}
