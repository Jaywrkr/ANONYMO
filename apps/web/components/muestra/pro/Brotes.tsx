// Plantilla pro «Brotes» (sistema/133): juguetona, para pediatría, guarderías y psicología infantil. Fredoka redonda con
// Nunito, crema con colores primarios suaves, stickers que giran, fotos tipo polaroid, botones gorditos con sombra dura,
// una línea punteada que dibuja el camino y formas que flotan. Alegre sin dejar de verse seria con los papás.
import "@fontsource-variable/fredoka/wght.css";
import "@fontsource-variable/nunito/wght.css";
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import type { Paleta } from "../estilos";
import { Estrella, nota } from "../Cielo";
import { textosDe } from "./textos";
import { Movimiento } from "./Movimiento";
import { Magia } from "./Magia";
import { Vivo } from "./Vivo";
import { Extras } from "./Extras";
import { Img, Mapa, estiloBase, tras, Luz, v } from "./comun";
import { Orden, Sec } from "./Sec";
import { CreceConmigo } from "./CreceConmigo";
import { bloqueDe } from "./bloques";
import { grupoDe as grupoBrotes } from "./textos";

const redonda: CSSProperties = { fontFamily: "'Fredoka Variable', 'Nunito Variable', sans-serif", fontWeight: 600 };
const cuerpo: CSSProperties = { fontFamily: "'Nunito Variable', 'Helvetica Neue', Arial, sans-serif" };

/** Formitas de colores que flotan. */
function Forma({ tipo, color, className = "", style, arrastra }: { tipo: number; color: string; className?: string; style?: CSSProperties; arrastra?: number }) {
  const d = [
    <circle key="c" cx="50" cy="50" r="40" fill={color} />,
    <path key="e" d="M50 6l11 28 30 2-23 19 8 29-26-16-26 16 8-29L9 36l30-2z" fill={color} />,
    <path key="o" d="M10 60 Q 30 20 50 60 T 90 60" fill="none" stroke={color} strokeWidth="12" strokeLinecap="round" />,
    <rect key="r" x="18" y="18" width="64" height="64" rx="18" fill={color} />,
    <path key="t" d="M50 10 L90 85 L10 85 Z" fill={color} strokeLinejoin="round" />,
  ];
  return <svg aria-hidden viewBox="0 0 100 100" data-arrastra={arrastra} className={`br-flota ${className}`} style={style}>{d[tipo % d.length]}</svg>;
}

export function Brotes({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  const t = textosDe(c);
  const f = (i: number) => (fotos.length ? fotos[i % fotos.length] : undefined);
  const colores = [k.bloque, k.acento, k.cielo[0], k.cielo[2], k.cielo[1]];
  const motivos = t.motivos.length ? t.motivos : c.servicios;
  const boton = "inline-flex min-h-[54px] items-center justify-center rounded-full px-7 text-[16px] font-extrabold transition-[transform,box-shadow] duration-150 active:translate-y-[4px] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2";
  const sombra = (col: string) => ({ boxShadow: `0 5px 0 ${col}` });
  return (
    <div style={{ ...cuerpo, background: k.fondo, color: k.tinta }} className="br min-h-screen overflow-x-clip pb-40 antialiased">
      <Movimiento />
      <Magia />
      <style>{`${estiloBase("br", "opacity: 0; transform: translateY(40px) scale(.9) rotate(var(--g, -3deg));")}
        .br [data-rev] { transition-timing-function: cubic-bezier(.34,1.56,.64,1); transition-duration: .8s; }
        @keyframes br-flota { 0%,100% { transform: translateY(0) rotate(0); } 50% { transform: translateY(-14px) rotate(8deg); } }
        @keyframes br-gira { to { transform: rotate(360deg); } }
        @keyframes br-rebota { 0% { opacity: 0; transform: translateY(60%) scale(.6) rotate(-8deg); } 60% { opacity: 1; transform: translateY(-8%) scale(1.04) rotate(2deg); } 100% { opacity: 1; transform: none; } }
        @keyframes br-entra { from { opacity: 0; transform: scale(.7) rotate(var(--g, 0deg)); } to { opacity: 1; transform: rotate(var(--g, 0deg)); } }
        .br-flota { animation: br-flota 6s ease-in-out infinite; }
        .br-gira { animation: br-gira 18s linear infinite; }
        .br-pal { display: inline-block; animation: br-rebota .9s cubic-bezier(.34,1.56,.64,1) both; }
        .br-entra { animation: br-entra .8s cubic-bezier(.34,1.56,.64,1) both; }
        .br-camino { stroke-dasharray: 1; stroke-dashoffset: calc(1 - var(--p, 1)); }
        .br-tarjeta { transition: transform .4s cubic-bezier(.34,1.56,.64,1); }
        .br-tarjeta:hover { transform: rotate(0deg) translateY(-6px) !important; }
        .br img[data-foto] { filter: saturate(1.08) brightness(1.04) contrast(1.02); }
        .br [data-cabecera][data-bajo="1"] > div { box-shadow: 0 10px 30px rgba(30,27,75,.12); }
        /* La portada viva (sistema/149): los stickers se agarran y se mueven con el dedo; una manito lo enseña. */
        @keyframes br-mano { 0%, 100% { translate: 0 0; opacity: 0; } 15%, 70% { opacity: 1; } 45% { translate: 34px -18px; } }
        .br-mano { animation: br-mano 2.4s ease-in-out calc(var(--entrada, 0s) + 2.2s) 2 both; }
        [data-arrastra] { touch-action: none; }
        @media (prefers-reduced-motion: reduce) { .br-flota, .br-gira, .br-pal, .br-entra, .br-mano { animation: none; } .br-mano { display: none; } }
      `}</style>

      <header data-cabecera className="sticky top-3 z-30 px-3">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-3 rounded-full pl-5 pr-2 transition-shadow duration-300 md:h-[72px] md:pl-7" style={{ background: "#FFFFFF" }}>
          <span style={redonda} className="flex min-w-0 items-center gap-2 text-[19px] md:text-[22px]">
            <span className="flex shrink-0 gap-1">{colores.slice(0, 3).map((x) => <span key={x} className="h-3 w-3 rounded-full" style={{ background: x }} />)}</span>
            <span className="truncate">{c.nombre}</span>
          </span>
          <nav className="hidden items-center gap-7 text-[15px] font-bold lg:flex" style={{ color: k.texto }}>
            <a href="#que-hacemos">Qué hacemos</a><a href="#como">Cómo empezar</a><a href="#preguntas">Preguntas</a><a href="#visitanos">Visítanos</a>
          </nav>
          <button type="button" data-demo className={`${boton} min-h-12 shrink-0 px-5 text-[15px]`} style={{ background: k.bloque, color: k.sobreBloque, ...sombra(k.tinta) }}>Agendar</button>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada: la promesa rebota palabra por palabra en colores; la foto es una tarjeta inclinada con stickers. */}
      <section id="inicio" className="relative mx-auto grid max-w-[1240px] items-center gap-14 px-5 pb-16 pt-12 md:px-8 md:pt-20 lg:grid-cols-[1.15fr_1fr]">
        <Forma tipo={1} color={k.acento} arrastra={0} className="absolute left-[2%] top-6 z-10 h-10 w-10 md:h-14 md:w-14" />
        <Forma tipo={2} color={k.cielo[0]} arrastra={0} className="absolute right-[6%] top-2 z-10 h-12 w-16 md:h-16 md:w-24" style={{ animationDelay: "-2s" }} />
        <div className="relative">
          <p className="br-entra inline-flex items-center gap-2 rounded-full px-4 py-2 text-[14px] font-extrabold" style={{ background: k.suave, animationDelay: tras(0.1) }}>{c.rubro} en {c.ciudad}</p>
          <h1 style={redonda} className="mt-6 text-[clamp(46px,9vw,108px)] leading-[.95] tracking-[-0.02em]">
            {t.promesa.split(" ").map((p, i) => <span key={i} className="br-pal mr-[.22em]" style={{ animationDelay: tras(0.2 + i * 0.09), color: i % 3 === 1 ? k.bloque : undefined }}>{p}</span>)}
          </h1>
          <p className="br-entra mt-6 max-w-[36ch] text-[19px] font-semibold leading-relaxed md:text-[21px]" style={{ color: k.texto, animationDelay: tras(0.9) }}>{c.bajada}</p>
          <div className="br-entra mt-4" style={{ animationDelay: tras(0.95) }}><Vivo c={c} abierto="#22A75A" className="text-[16px] font-extrabold" style={{ color: k.tinta }} /></div>
          <div className="br-entra mt-8 flex flex-wrap gap-4" style={{ animationDelay: tras(1.05) }}>
            <button type="button" data-demo data-iman className={boton} style={{ background: k.bloque, color: k.sobreBloque, ...sombra(k.tinta) }}>Agendar por WhatsApp</button>
            {c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer" className={boton} style={{ background: "#fff", color: k.tinta, ...sombra(k.tinta), outline: `2px solid ${k.tinta}`, outlineOffset: "-2px" }}>Cómo llegar</a> : null}
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[520px]">
          <div className="br-entra relative aspect-[4/5] overflow-hidden rounded-[36px] border-[10px] border-white" style={{ ["--g" as string]: "3deg", boxShadow: "0 30px 60px rgba(30,27,75,.16)", animationDelay: tras(0.4) } as CSSProperties}>
            <Img src={f(0)} alt={`${c.nombre}, ${c.ciudad}`} />
          </div>
          {/* Más stickers para jugar: se arrastran con el dedo y se quedan donde los sueltas. */}
          <Forma tipo={3} color={k.cielo[1] ?? k.acento} arrastra={12} className="absolute -right-3 top-[18%] z-10 h-14 w-14 md:-right-8 md:h-20 md:w-20" style={{ animationDelay: "-1s" }} />
          <Forma tipo={4} color={k.bloque} arrastra={-8} className="absolute bottom-[22%] -left-4 z-10 h-12 w-12 md:-left-10 md:h-16 md:w-16" style={{ animationDelay: "-3s" }} />
          <Forma tipo={0} color={k.acento} arrastra={0} className="absolute bottom-[8%] right-[18%] z-10 h-9 w-9 md:h-12 md:w-12" style={{ animationDelay: "-1.5s" }} />
          <span aria-hidden className="br-mano pointer-events-none absolute -right-1 top-[30%] z-20 text-[30px] md:-right-6">👆</span>
          {c.estrellas ? (
            <div data-arrastra="0" className="br-entra absolute -left-4 -top-6 z-10 grid h-28 w-28 place-items-center md:-left-10 md:h-36 md:w-36" style={{ animationDelay: tras(0.8) }}>
              <svg aria-hidden viewBox="0 0 100 100" className="br-gira absolute inset-0"><path d="M50 2l7 11 13-4 2 13 13 3-4 13 11 7-11 7 4 13-13 3-2 13-13-4-7 11-7-11-13 4-2-13-13-3 4-13L2 50l11-7-4-13 13-3 2-13 13 4z" fill={k.acento} /></svg>
              <p style={redonda} className="relative text-center leading-none" ><span className="block text-[30px] md:text-[38px]">{nota(c.estrellas)}</span><span className="text-[11px] font-extrabold md:text-[13px]">en Google</span></p>
            </div>
          ) : null}
          <p className="br-entra absolute -bottom-5 right-2 rounded-2xl px-5 py-3 text-[15px] font-extrabold md:-right-6" style={{ ["--g" as string]: "-5deg", background: k.cielo[0], color: k.tinta, animationDelay: tras(1), boxShadow: `0 5px 0 ${k.tinta}` } as CSSProperties}>
            {!c.horarioReal ? "Horario" : c.hoy === "Cerrado" ? "Hoy" : "Abierto hoy"}: {c.hoy}
          </p>
        </div>
      </section></Sec>

      <Sec id="presentacion" c={c}>{/* Cinta ondulada de lo que hacen. */}
      <div aria-hidden className="-rotate-2 overflow-hidden py-6" style={{ background: k.tinta }}>
        <div className="br-cinta" style={v({ "--vel": "28s" })}>
          {[0, 1].map((r) => <div key={r} className="flex shrink-0 items-center gap-4 pr-4">{motivos.map((m, i) => <span key={m} style={{ ...redonda, background: colores[i % 5], color: k.tinta }} className="whitespace-nowrap rounded-full px-6 py-2 text-[clamp(22px,3vw,36px)]">{m}</span>)}</div>)}
        </div>
      </div>

      {/* Presentación y números en tarjetas de colores inclinadas. */}
      <section className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-32">
        <Luz texto={t.intro} className="br-luz max-w-[24ch] text-[clamp(30px,4.6vw,64px)] leading-[1.08] tracking-[-0.01em]" style={redonda} />
        <div className={`mt-14 grid gap-5 ${c.estrellas ? "sm:grid-cols-3" : ""}`}>
          {[
            ...(c.estrellas ? [[nota(c.estrellas), "de 5 en Google"], [String(c.resenas), "familias nos calificaron"]] : []),
            [String(c.servicios.length), "cosas que hacemos con cariño"],
          ].slice(0, 3).map(([n, x], i) => (
            <div key={x} data-rev className="br-tarjeta rounded-[32px] p-8" style={v({ background: colores[i], color: k.tinta, "--g": `${[-3, 2, -1][i]}deg`, transform: `rotate(${[-3, 2, -1][i]}deg)`, "--d": `${i * 0.1}s` })}>
              <p style={redonda} className="text-[clamp(56px,7vw,88px)] leading-none">{n}</p>
              <p className="mt-3 text-[17px] font-extrabold">{x}</p>
            </div>
          ))}
        </div>
      </section></Sec>

      <Sec id="servicios" c={c}>{/* Lo que hacemos: tarjetas grandes que se deslizan de lado. */}
      <section id="que-hacemos" className="py-10 md:py-16">
        <div className="mx-auto flex max-w-[1240px] items-end justify-between gap-6 px-5 md:px-8">
          <h2 data-rev style={redonda} className="text-[clamp(42px,6vw,84px)] leading-[.95]">Qué hacemos</h2>
          <p className="hidden text-[15px] font-bold md:block" style={{ color: k.texto }}>Desliza para ver más</p>
        </div>
        <div className="br-gal mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-6 md:px-8">
          {c.servicios.map((s, i) => (
            <article key={s} data-rev className="br-tarjeta relative flex min-h-[420px] w-[82vw] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[36px] p-7 sm:w-[420px]" style={v({ background: colores[i % 5], "--g": "0deg", "--d": `${i * 0.08}s` })}>
              <Forma tipo={i} color="rgba(255,255,255,.55)" className="absolute -right-6 -top-6 h-40 w-40" style={{ animationDelay: `${-i}s` }} />
              <span style={redonda} className="relative grid h-14 w-14 place-items-center rounded-full bg-white text-[24px]">{i + 1}</span>
              <div className="relative">
                <div className="mb-6 aspect-[16/10] overflow-hidden rounded-[24px] border-[6px] border-white"><Img src={f(i + 1)} alt={s} /></div>
                <h3 style={redonda} className="text-[32px] leading-tight">{s}</h3>
                <p className="mt-2 text-[17px] font-semibold leading-relaxed opacity-85">{c.detalles[i] || "Con paciencia, juego y mucho cariño."}</p>
              </div>
            </article>
          ))}
        </div>
      </section></Sec>

      <Sec id="crece" c={c}>{/* Crece con nosotros: el brote que crece con la edad (sistema/193). */}
      <CreceConmigo negocio={c.nombre} guarderia={grupoBrotes(c.rubro) === "guarderia"} bloque={bloqueDe(c, "crece")} titulo={redonda} boton={{ className: boton, style: { background: k.acento, color: k.sobreAcento, boxShadow: `0 5px 0 ${k.tinta}` } }} /></Sec>

      <Sec id="rubro" grupo c={c}>{/* Lo propio de su rubro (sistema/135). */}
      <Extras c={c} k={k} fotos={fotos} e={{ titulo: redonda, nombre: redonda, etiqueta: { fontWeight: 800 }, radio: 28, tarjeta: { fondo: "#FFFFFF", texto: k.tinta, borde: k.linea }, destacada: { fondo: k.bloque, texto: k.sobreBloque }, boton: boton, botonEstilo: { background: k.acento, color: k.sobreAcento, boxShadow: `0 5px 0 ${k.tinta}` }, ancho: "mx-auto max-w-[1240px] px-5 md:px-8" }} /></Sec>

      <Sec id="pasos" c={c}>{/* Cómo empezar: un caminito punteado que se dibuja al bajar. */}
      <section id="como" className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-28">
        <h2 data-rev style={redonda} className="text-center text-[clamp(42px,6vw,84px)] leading-[.95]">Cómo empezar</h2>
        <div data-progreso className="relative mt-16">
          <svg aria-hidden viewBox="0 0 1000 120" preserveAspectRatio="none" className="absolute left-0 top-10 hidden h-[120px] w-full md:block">
            <path pathLength={1} className="br-camino" d="M60 60 C 250 -20, 350 140, 500 60 S 760 -20, 940 60" fill="none" stroke={k.tinta} strokeWidth="4" strokeLinecap="round" strokeDasharray="1" />
          </svg>
          <ol className={`relative grid gap-12 ${t.proceso.length > 3 ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
            {t.proceso.map(([a, b], i) => (
              <li key={a} data-rev className="text-center" style={v({ "--d": `${i * 0.15}s`, "--g": "0deg" })}>
                <span style={{ ...redonda, background: colores[i % 5], boxShadow: `0 6px 0 ${k.tinta}` }} className="mx-auto grid h-24 w-24 place-items-center rounded-full text-[40px]">{i + 1}</span>
                <p style={redonda} className="mt-6 text-[26px]">{a}</p>
                <p className="mx-auto mt-2 max-w-[28ch] text-[17px] font-semibold leading-relaxed" style={{ color: k.texto }}>{b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section></Sec>

      <Sec id="galeria" c={c}>{/* Fotos como polaroids desordenadas. */}
      {fotos.length > 2 && (
        <section aria-label="Fotos" className="mx-auto flex max-w-[1240px] flex-wrap justify-center gap-4 px-5 py-10 md:gap-0 md:px-8 md:py-16">
          {[2, 3, 4, 5].map((i, j) => (
            <figure key={j} data-rev className="br-tarjeta w-[46%] bg-white p-3 pb-12 md:-mx-3 md:w-[24%]" style={v({ "--g": `${[-6, 4, -2, 7][j]}deg`, transform: `rotate(${[-6, 4, -2, 7][j]}deg)`, boxShadow: "0 20px 40px rgba(30,27,75,.14)", "--d": `${j * 0.1}s` })}>
              <div className="aspect-square overflow-hidden"><Img src={f(i)} alt={c.nombre} /></div>
            </figure>
          ))}
        </section>
      )}</Sec>

      <Sec id="equipo" c={c}>{/* Quién los cuida. */}
      <section className="mx-auto max-w-[1240px] px-5 py-16 md:px-8 md:py-24">
        <div className="relative overflow-hidden rounded-[40px] p-8 md:p-14" style={{ background: k.suave }}>
          <Forma tipo={4} color={k.acento} className="absolute -right-4 bottom-6 h-24 w-24" />
          <Forma tipo={0} color={k.cielo[0]} className="absolute right-24 top-8 h-12 w-12" style={{ animationDelay: "-3s" }} />
          <p className="text-[15px] font-extrabold" style={{ color: k.bloque }}>{t.equipo.titulo}</p>
          <p data-rev style={redonda} className="mt-4 max-w-[22ch] text-[clamp(32px,4.4vw,58px)] leading-[1.02]">{t.equipo.frase}</p>
          <p data-rev className="mt-5 max-w-[46ch] text-[18px] font-semibold leading-relaxed" style={{ color: k.texto }}>{t.equipo.detalle}</p>
        </div>
      </section></Sec>

      <Sec id="resenas" c={c}>{/* La nota de Google dentro de una estrella que gira. */}
      {c.estrellas ? (
        <section className="mx-auto max-w-[1240px] px-5 py-16 text-center md:px-8 md:py-24">
          <div className="relative mx-auto grid h-[280px] w-[280px] place-items-center md:h-[380px] md:w-[380px]">
            <svg aria-hidden viewBox="0 0 100 100" className="br-gira absolute inset-0"><path d="M50 2l7 11 13-4 2 13 13 3-4 13 11 7-11 7 4 13-13 3-2 13-13-4-7 11-7-11-13 4-2-13-13-3 4-13L2 50l11-7-4-13 13-3 2-13 13 4z" fill={k.acento} /></svg>
            <p style={redonda} className="relative text-[clamp(80px,14vw,140px)] leading-none"><span data-cuenta={String(c.estrellas)}>{nota(c.estrellas)}</span></p>
          </div>
          <div className="mt-4 flex justify-center gap-1.5">{[0, 1, 2, 3, 4].map((i) => <Estrella key={i} className="h-7 w-7" color={i < Math.round(c.estrellas!) ? k.bloque : k.linea} />)}</div>
          <p className="mt-4 text-[19px] font-bold" style={{ color: k.texto }}>{c.resenas} familias nos calificaron en Google.</p>
        </section>
      ) : null}</Sec>

      <Sec id="preguntas" c={c}>{/* Preguntas. */}
      <section id="preguntas" className="mx-auto max-w-[900px] px-5 py-16 md:px-8 md:py-24">
        <h2 data-rev style={redonda} className="text-center text-[clamp(40px,5.6vw,76px)] leading-[.95]">Lo que preguntan los papás</h2>
        <div className="mt-12 grid gap-4">
          {t.preguntas.map(([q, a], i) => (
            <details key={q} data-rev className="rounded-[28px] px-6 md:px-8" style={v({ background: "#fff", boxShadow: `0 5px 0 ${colores[i % 5]}`, "--g": "0deg" })}>
              <summary className="flex items-center justify-between gap-6 py-6">
                <span style={redonda} className="text-[21px] md:text-[24px]">{q}</span>
                <span className="br-mas grid h-10 w-10 shrink-0 place-items-center rounded-full text-[24px] font-bold" style={{ background: colores[i % 5] }}>+</span>
              </summary>
              <p className="pb-7 text-[17px] font-semibold leading-relaxed" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Dónde estamos. */}
      <section id="visitanos" className="mx-auto grid max-w-[1240px] gap-5 px-5 py-10 md:px-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="rounded-[36px] p-8 md:p-12" style={{ background: k.cielo[0], color: k.tinta }}>
          <p style={redonda} className="text-[clamp(34px,4vw,54px)] leading-none">Ven a visitarnos</p>
          <p className="mt-5 text-[20px] font-bold">{c.direccion || c.ciudad}</p>
          {c.telefono ? <p className="mt-1 text-[16px] font-semibold opacity-80">{c.telefono}</p> : null}
          <dl className="mt-8 grid gap-3">
            {c.horario.map(([d, h]) => <div key={d} className="flex justify-between gap-4 rounded-2xl bg-white/70 px-5 py-4 text-[16px] font-bold"><dt>{d}</dt><dd className="text-right">{h}</dd></div>)}
          </dl>
          <button type="button" data-demo className={`${boton} mt-8`} style={{ background: k.tinta, color: "#fff", ...sombra(k.bloque) }}>Escríbenos por WhatsApp</button>
        </div>
        <div data-rev className="relative min-h-[380px] overflow-hidden rounded-[36px] border-[8px] border-white" style={v({ "--g": "1deg" })}><Mapa c={c} filtro="saturate(.6) hue-rotate(-10deg)" /></div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre. */}
      <section className="px-3 pt-10 md:px-5">
        <div data-rev className="relative mx-auto max-w-[1300px] overflow-hidden rounded-[44px] px-7 py-20 text-center md:py-28" style={v({ background: k.bloque, color: k.sobreBloque, "--g": "0deg" })}>
          <Forma tipo={0} color={k.acento} className="absolute left-[6%] top-[14%] h-16 w-16" />
          <Forma tipo={1} color={k.cielo[0]} className="absolute right-[8%] top-[20%] h-20 w-20" style={{ animationDelay: "-2s" }} />
          <Forma tipo={3} color={k.cielo[2]} className="absolute bottom-[12%] left-[14%] h-14 w-14" style={{ animationDelay: "-4s" }} />
          <Forma tipo={2} color={k.acento} className="absolute bottom-[16%] right-[16%] h-12 w-20" style={{ animationDelay: "-1s" }} />
          <p style={redonda} className="relative mx-auto max-w-[14ch] text-[clamp(48px,9vw,124px)] leading-[.92]">{t.cierre}</p>
          <button type="button" data-demo data-iman className={`${boton} relative mt-10 min-h-[60px] px-9 text-[18px]`} style={{ background: "#fff", color: k.tinta, ...sombra(k.tinta) }}>Agendar por WhatsApp</button>
        </div>
      </section>
      <footer className="mx-auto mt-10 flex max-w-[1240px] flex-wrap justify-between gap-3 px-5 text-[14px] font-bold md:px-8" style={{ color: k.texto }}>
        <span>© {new Date().getFullYear()} {c.nombre}</span><span>{c.direccion || c.ciudad}</span>
      </footer></Sec>
      </Orden>
    </div>
  );
}
