// Plantilla pro «Nítida» rehecha (sistema/135) como póster suizo: Schibsted Grotesk, papel gris cálido, negro y un solo
// color fuerte (el del negocio; rojo suizo si no hay) en bloques grandes. La inicial del negocio enorme, un índice de
// servicios numerado que se pinta al pasar, números que suben, fotos que se abren de lado y texto vertical en el borde.
// Para arquitectos, inmobiliarias, ópticas, consultoras y estudios.
import "@fontsource-variable/schibsted-grotesk/wght.css";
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

const suiza: CSSProperties = { fontFamily: "'Schibsted Grotesk Variable', 'Helvetica Neue', Arial, sans-serif" };

export function Suiza({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  const t = textosDe(c);
  const f = (i: number) => (fotos.length ? fotos[i % fotos.length] : undefined);
  const inicial = c.nombre.replace(/^(Dr\.?|Dra\.?|Lcdo\.?|Ing\.?)\s+/i, "").charAt(0).toUpperCase();
  const boton = "inline-flex min-h-14 items-center justify-center px-7 text-[15px] font-semibold transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4";
  const etiqueta = "text-[13px] font-semibold";
  return (
    <div style={{ ...suiza, background: k.fondo, color: k.tinta }} className="sz min-h-screen overflow-x-clip pb-40 antialiased">
      <Movimiento />
      <Magia />
      <style>{`${estiloBase("sz", "opacity: 0; transform: translateY(40px);")}
        @keyframes sz-barre { from { transform: scaleX(0); } to { transform: none; } }
        @keyframes sz-sube { from { transform: translateY(102%); } to { transform: none; } }
        .sz-barre { transform-origin: left; animation: sz-barre 1.1s cubic-bezier(.7,0,.2,1) both; }
        .sz-sube { display: block; animation: sz-sube 1s cubic-bezier(.7,0,.2,1) both; }
        [data-mov] .sz [data-rev="lado"]:not([data-visto]) { opacity: 1; transform: none; clip-path: inset(0 90% 0 0); }
        .sz [data-rev="lado"] { clip-path: inset(0 0 0 0); transition: clip-path 1.3s cubic-bezier(.7,0,.2,1); }
        .sz img[data-foto] { filter: grayscale(.2) contrast(1.06); }
        .sz-fila { position: relative; isolation: isolate; }
        .sz-fila::before { content: ""; position: absolute; inset: 0; background: var(--m-bloque); transform: scaleX(0); transform-origin: left; transition: transform .6s cubic-bezier(.7,0,.2,1); z-index: -1; }
        .sz-fila:hover::before { transform: none; }
        .sz-fila:hover { color: var(--m-sobreBloque); }
        .sz [data-cabecera][data-bajo="1"] { background: var(--m-fondo); box-shadow: 0 2px 0 var(--m-tinta); }
        /* La portada viva (sistema/149): la inicial gigante se corre con el dedo y el nombre entra como un tablero. */
        .sz-inicial { translate: calc((var(--tx, .5) - .5) * 7%) calc((var(--ty, .4) - .4) * 5%); }
        @media (prefers-reduced-motion: reduce) { .sz-barre, .sz-sube { animation: none; } .sz-inicial { translate: none; } }
      `}</style>

      <header data-cabecera className="sticky top-0 z-30 transition-[box-shadow] duration-300">
        <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-[1fr_auto] items-center gap-4 px-5 md:h-20 md:grid-cols-4 md:px-8">
          <span className="truncate text-[18px] font-bold tracking-[-0.02em]">{c.nombre}</span>
          <nav className="col-span-2 hidden gap-8 text-[14px] font-medium md:flex"><a href="#indice">(01) Servicios</a><a href="#proceso">(02) Proceso</a><a href="#visitanos">(03) Contacto</a></nav>
          <button type="button" data-demo className={`${boton} min-h-11 justify-self-end px-5 text-[14px]`} style={{ background: k.tinta, color: k.fondo }}>Agendar</button>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada: el bloque de color con la inicial gigante y el nombre al lado. */}
      <section id="inicio" data-toque className="mx-auto grid max-w-[1440px] gap-0 px-5 pt-4 md:grid-cols-2 md:px-8">
        <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[78vh]">
          <div className="sz-barre absolute inset-0" style={{ background: k.bloque, animationDelay: tras(0) }} />
          <span aria-hidden className="sz-inicial absolute -bottom-[0.18em] left-[-0.04em] select-none text-[min(78vw,62vh)] font-black leading-[.8] tracking-[-0.06em]" style={{ color: k.sobreBloque }}><span className="sz-sube" style={{ animationDelay: tras(0.5) }}>{inicial}</span></span>
          <p className="absolute right-4 top-4 text-[12px] font-semibold uppercase tracking-[.2em] [writing-mode:vertical-rl]" style={{ color: k.sobreBloque }}>{c.ciudad} — {c.rubro}</p>
        </div>
        <div className="flex flex-col justify-between gap-10 pt-8 md:pl-10 md:pt-0">
          <div>
            <h1 className="overflow-hidden text-[clamp(48px,7vw,112px)] font-bold leading-[.92] tracking-[-0.05em]"><span className="sz-sube" style={{ animationDelay: tras(0.3) }}><span data-voltea="0.35">{c.nombre}</span></span></h1>
            <p className="mt-6 max-w-[36ch] text-[20px] leading-snug">{t.promesa}</p>
          </div>
          <div>
            <div className="grid grid-cols-2 border-t-2" style={{ borderColor: k.tinta }}>
              {c.horarioReal
                ? <div className="py-4 pr-3"><p className={etiqueta} style={{ color: k.texto }}>Ahora</p><Vivo c={c} abierto={k.bloque} className="mt-1 text-[16px] font-bold leading-snug md:text-[18px]" /></div>
                : <div className="py-4"><p className={etiqueta} style={{ color: k.texto }}>Horario</p><p className="mt-1 text-[22px] font-bold">{c.hoy}</p></div>}
              {c.estrellas ? <div className="border-l-2 py-4 pl-4" style={{ borderColor: k.tinta }}><p className={etiqueta} style={{ color: k.texto }}>Google</p><p className="mt-1 text-[22px] font-bold">{nota(c.estrellas)} · {c.resenas} reseñas</p></div> : null}
            </div>
            <div className="flex flex-wrap gap-3 border-t-2 pt-5" style={{ borderColor: k.tinta }}>
              <button type="button" data-demo data-iman className={boton} style={{ background: k.bloque, color: k.sobreBloque }}>Agendar por WhatsApp</button>
              {c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer" className={boton} style={{ boxShadow: `inset 0 0 0 2px ${k.tinta}` }}>Cómo llegar</a> : null}
            </div>
          </div>
        </div>
      </section></Sec>

      <Sec id="presentacion" c={c}>{/* Presentación en dos columnas. */}
      <section className="mx-auto grid max-w-[1440px] gap-8 px-5 py-24 md:grid-cols-4 md:px-8 md:py-36">
        <p className={etiqueta} style={{ color: k.texto }}>Sobre nosotros</p>
        <Luz texto={t.intro} className="sz-luz text-[clamp(28px,3.6vw,54px)] font-semibold leading-[1.08] tracking-[-0.035em] md:col-span-3" />
      </section>

      {/* Foto ancha que se abre de lado. */}
      <div data-rev="lado" className="relative mx-5 aspect-[16/9] overflow-hidden md:mx-8 md:aspect-[21/9]"><div data-paralaje="0.1" className="absolute -inset-y-[10%] inset-x-0"><Img src={f(0)} alt={c.nombre} /></div></div></Sec>

      <Sec id="servicios" c={c}>{/* Índice de servicios: cada fila se pinta del color al pasar. */}
      <section id="indice" className="mx-auto max-w-[1440px] px-5 py-24 md:px-8 md:py-36">
        <div className="grid gap-6 md:grid-cols-4">
          <p className={etiqueta} style={{ color: k.texto }}>Índice</p>
          <h2 data-rev className="text-[clamp(48px,7vw,112px)] font-bold leading-[.9] tracking-[-0.05em] md:col-span-3">Servicios</h2>
        </div>
        <div className="mt-12 border-t-2" style={{ borderColor: k.tinta }}>
          {c.servicios.map((s, i) => (
            <div key={s} data-rev className="sz-fila grid cursor-default gap-2 border-b-2 px-3 py-7 transition-colors duration-300 md:grid-cols-4 md:items-baseline md:py-10" style={v({ borderColor: k.tinta, "--d": `${i * 0.06}s` })}>
              <span className="text-[15px] font-semibold">{String(i + 1).padStart(2, "0")}</span>
              <p className="text-[clamp(30px,4vw,60px)] font-bold leading-[.95] tracking-[-0.04em] md:col-span-2">{s}</p>
              <p className="text-[16px] leading-relaxed opacity-80">{c.detalles[i] || "Bien hecho, a tiempo."}</p>
            </div>
          ))}
        </div>
      </section></Sec>

      <Sec id="numeros" c={c}>{/* Números grandes en una grilla con una celda de color. */}
      <section className={`mx-auto grid max-w-[1440px] gap-0 px-5 md:px-8 ${c.estrellas ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
        {[
          ...(c.estrellas ? [[String(c.estrellas), "de 5 en Google"], [String(c.resenas), "reseñas"]] : []),
          [String(c.servicios.length), "servicios"],
        ].slice(0, 4).map(([n, x], i) => (
          <div key={x} data-rev className="flex aspect-square flex-col justify-between p-6 md:p-8" style={v({ background: i === 0 ? k.bloque : "transparent", color: i === 0 ? k.sobreBloque : k.tinta, boxShadow: i ? `inset 0 0 0 1px ${k.linea}` : "none", "--d": `${i * 0.08}s` })}>
            <span className={etiqueta}>{String(i + 1).padStart(2, "0")}</span>
            <div><p className="text-[clamp(72px,9vw,150px)] font-bold leading-[.85] tracking-[-0.06em]"><span data-cuenta={n}>{n.replace(".", ",")}</span></p><p className="mt-3 text-[16px] font-semibold">{x}</p></div>
          </div>
        ))}
      </section></Sec>

      <Sec id="rubro" grupo c={c}><Extras c={c} k={k} fotos={fotos} e={{ titulo: { fontWeight: 700, letterSpacing: "-0.05em" }, tituloClase: "text-[clamp(44px,6vw,96px)] leading-[.9]", nombre: { fontWeight: 700, letterSpacing: "-0.03em" }, etiqueta: { fontWeight: 600 }, radio: 0, tarjeta: { fondo: "transparent", texto: k.tinta, borde: k.tinta }, destacada: { fondo: k.bloque, texto: k.sobreBloque }, boton, botonEstilo: { background: k.tinta, color: k.fondo }, ancho: "mx-auto max-w-[1440px] px-5 md:px-8" }} /></Sec>

      <Sec id="pasos" c={c}>{/* Proceso en columnas con números enormes. */}
      <section id="proceso" className="mx-auto max-w-[1440px] px-5 py-24 md:px-8 md:py-32">
        <h2 data-rev className="text-[clamp(44px,6vw,96px)] font-bold leading-[.9] tracking-[-0.05em]">Proceso</h2>
        <ol className={`mt-12 grid border-t-2 ${t.proceso.length > 3 ? "md:grid-cols-4" : "md:grid-cols-3"}`} style={{ borderColor: k.tinta }}>
          {t.proceso.map(([a, b], i) => (
            <li key={a} data-rev className="border-b-2 py-8 md:border-b-0 md:border-r-2 md:px-6 md:first:pl-0 md:last:border-r-0" style={v({ borderColor: k.tinta, "--d": `${i * 0.1}s` })}>
              <p className="text-[96px] font-bold leading-none tracking-[-0.06em]" style={{ color: k.bloque }}>{i + 1}</p>
              <p className="mt-6 text-[26px] font-bold tracking-[-0.03em]">{a}</p>
              <p className="mt-2 text-[16px] leading-relaxed" style={{ color: k.texto }}>{b}</p>
            </li>
          ))}
        </ol>
      </section></Sec>

      <Sec id="galeria" c={c}>{/* Fotos en una grilla estricta. */}
      {fotos.length > 2 && (
        <section aria-label="Fotos" className="mx-auto grid max-w-[1440px] grid-cols-2 gap-2 px-5 md:grid-cols-4 md:px-8">
          {[1, 2, 3, 4].map((i, j) => <div key={j} data-rev="lado" className={`relative overflow-hidden ${j === 0 ? "col-span-2 row-span-2 aspect-square" : "aspect-square"}`} style={v({ "--d": `${j * 0.1}s` })}><Img src={f(i)} alt={c.nombre} /></div>)}
        </section>
      )}</Sec>

      <Sec id="equipo" c={c}>{/* Equipo y preguntas. */}
      <section className="mx-auto grid max-w-[1440px] gap-12 px-5 py-24 md:grid-cols-4 md:px-8 md:py-32">
        <p className={etiqueta} style={{ color: k.texto }}>{t.equipo.titulo}</p>
        <div className="md:col-span-3">
          <p data-rev className="text-[clamp(30px,3.6vw,54px)] font-bold leading-[1.02] tracking-[-0.04em]">{t.equipo.frase}</p>
          <p data-rev className="mt-5 max-w-[56ch] text-[18px] leading-relaxed" style={{ color: k.texto }}>{t.equipo.detalle}</p>
        </div>
        <p className={etiqueta} style={{ color: k.texto }}>Preguntas</p>
        <div className="border-t-2 md:col-span-3" style={{ borderColor: k.tinta }}>
          {t.preguntas.map(([q, a]) => (
            <details key={q} data-rev className="border-b-2" style={{ borderColor: k.tinta }}>
              <summary className="flex items-center justify-between gap-6 py-6"><span className="text-[22px] font-bold tracking-[-0.02em] md:text-[28px]">{q}</span><span className="sz-mas grid h-10 w-10 shrink-0 place-items-center text-[24px] font-bold" style={{ background: k.bloque, color: k.sobreBloque }}>+</span></summary>
              <p className="max-w-[60ch] pb-7 text-[17px] leading-relaxed" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Contacto. */}
      <section id="visitanos" className="mx-auto grid max-w-[1440px] gap-0 px-5 md:grid-cols-2 md:px-8">
        <div className="p-8 md:p-12" style={{ boxShadow: `inset 0 0 0 2px ${k.tinta}` }}>
          <p className={etiqueta} style={{ color: k.texto }}>Dirección</p>
          <p className="mt-3 text-[clamp(28px,3vw,44px)] font-bold leading-tight tracking-[-0.03em]">{c.direccion || c.ciudad}</p>
          {c.telefono ? <p className="mt-2 text-[17px]">{c.telefono}</p> : null}
          <dl className="mt-8">{c.horario.map(([d, h]) => <div key={d} className="flex justify-between gap-4 border-t py-4 text-[16px]" style={{ borderColor: k.linea }}><dt style={{ color: k.texto }}>{d}</dt><dd className="font-semibold">{h}</dd></div>)}</dl>
        </div>
        <div data-rev="lado" className="relative min-h-[420px] overflow-hidden"><Mapa c={c} filtro="grayscale(1) contrast(1.1)" /></div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre: el bloque de color a todo el ancho. */}
      <section className="mx-auto mt-24 max-w-[1440px] px-5 md:px-8">
        <div data-rev="lado" className="relative overflow-hidden p-8 md:p-14" style={{ background: k.bloque, color: k.sobreBloque }}>
          <p className="text-[clamp(56px,11vw,180px)] font-bold leading-[.86] tracking-[-0.06em]">{t.cierre}.</p>
          <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
            <button type="button" data-demo data-iman className={boton} style={{ background: k.sobreBloque, color: k.bloque }}>Escribir por WhatsApp</button>
            <p className={etiqueta}>© {new Date().getFullYear()} {c.nombre} — {c.ciudad}</p>
          </div>
        </div>
      </section></Sec>
      </Orden>
    </div>
  );
}
