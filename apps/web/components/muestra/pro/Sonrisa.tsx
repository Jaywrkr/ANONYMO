// Plantilla pro «Sonrisa» (sistema/132), pensada para odontología: clínica luminosa, azul hielo, una foto que llena la
// portada, Manrope con Instrument Serif en cursiva para la voz cercana. Movimiento: titular que sube palabra por palabra,
// cinta de tratamientos, texto que se enciende al leerlo, números que suben, una línea que dibuja el proceso.
// Lo que la hace memorable (sistema/189): las próximas horas libres en la portada y un antes y después que se desliza.
import "@fontsource-variable/manrope/wght.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { Orden, Sec } from "./Sec";
import type { Paleta } from "../estilos";
import { Estrella, nota } from "../Cielo";
import { textosDe, mapaInsertado } from "./textos";
import { Movimiento } from "./Movimiento";
import { Magia } from "./Magia";
import { Vivo } from "./Vivo";
import { Extras } from "./Extras";
import { HorasLibres } from "./HorasLibres";
import { AntesDespues } from "./AntesDespues";
import { grupoDe } from "./textos";

const sans: CSSProperties = { fontFamily: "'Manrope Variable', 'Helvetica Neue', Arial, sans-serif" };
const serif: CSSProperties = { fontFamily: "'Instrument Serif', Georgia, serif", fontStyle: "italic", fontWeight: 400 };

function Img({ src, alt, className = "", style }: { src?: string; alt: string; className?: string; style?: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={alt} data-foto loading="lazy" className={`h-full w-full object-cover ${className}`} style={style} /> : <div className={`h-full w-full ${className}`} style={{ background: "linear-gradient(135deg, var(--m-cielo-0), var(--m-cielo-1))", ...style }} />;
}

function Palabras({ texto, retraso = 0 }: { texto: string; retraso?: number }) {
  return <>{texto.split(" ").map((p, i) => <span key={i}><span className="so-pal"><span style={{ animationDelay: `calc(var(--entrada, 0s) + ${retraso + i * 0.06}s)` }}>{p}</span></span>{" "}</span>)}</>;
}

export function Sonrisa({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  const t = textosDe(c);
  const f = (i: number) => fotos.length ? fotos[i % fotos.length] : undefined;
  const palabras = t.intro.split(" ");
  const motivos = t.motivos.length ? t.motivos : c.servicios;
  const pill = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
  return (
    <div style={{ ...sans, background: k.fondo, color: k.tinta, ["--m-peso-titulo" as string]: 600, ["--m-fuente-titulo" as string]: "'Manrope Variable', sans-serif" } as CSSProperties} className="so min-h-screen overflow-x-clip pb-40 antialiased">
      <Movimiento />
      <Magia />
      <style>{`
        [data-muestra]:has([data-saludo]) { --entrada: 2.7s; }
        .so-acerca { animation-delay: var(--entrada, 0s) !important; }
        /* Todas las fotos con el mismo tono (sistema/132): limpias, un poco frías y con un velo del color del negocio. */
        .so img[data-foto] { filter: saturate(.8) contrast(1.06) brightness(1.04); }
        .so div:has(> img[data-foto]):not(.absolute) { position: relative; }
        .so div:has(> img[data-foto])::after { content: ""; position: absolute; inset: 0; pointer-events: none; mix-blend-mode: soft-light;
          background: linear-gradient(160deg, color-mix(in srgb, var(--m-acento) 55%, transparent) 0%, transparent 55%, color-mix(in srgb, var(--m-bloque) 45%, transparent) 100%); }
        .so-fila { transform: translate3d(calc(var(--p, 0) * (-100% + 100vw)), 0, 0); will-change: transform; }
        .so-pal { display: inline-block; overflow: hidden; vertical-align: top; padding-bottom: .08em; }
        .so-pal > span { display: inline-block; animation: so-sube 1s cubic-bezier(.16,1,.3,1) both; }
        @keyframes so-sube { from { transform: translateY(110%); } to { transform: none; } }
        @keyframes so-acerca { from { transform: scale(1.15); } to { transform: scale(1); } }
        @keyframes so-entra { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        @keyframes so-cinta { to { transform: translate3d(-50%,0,0); } }
        @keyframes so-gira { to { transform: rotate(360deg); } }
        .so-acerca { animation: so-acerca 2.8s cubic-bezier(.16,1,.3,1) both; }
        .so-entra { animation: so-entra .9s cubic-bezier(.16,1,.3,1) both; }
        .so-cinta { display: flex; width: max-content; animation: so-cinta 38s linear infinite; }
        .so-gira { animation: so-gira 40s linear infinite; transform-origin: center; }
        [data-mov] .so [data-rev]:not([data-visto]) { opacity: 0; transform: translateY(32px); }
        .so [data-rev] { transition: opacity 1s cubic-bezier(.16,1,.3,1), transform 1s cubic-bezier(.16,1,.3,1); transition-delay: var(--d, 0s); }
        [data-mov] .so [data-rev="foto"]:not([data-visto]) { opacity: 1; transform: none; clip-path: inset(18% 8% 18% 8% round 28px); }
        .so [data-rev="foto"] { clip-path: inset(0 0 0 0 round 28px); transition: clip-path 1.3s cubic-bezier(.7,0,.2,1); }
        .so-luz span { opacity: clamp(.16, calc(var(--p, 1) * var(--n) * 1.6 - var(--i)), 1); transition: opacity .2s linear; }
        .so-linea { transform-origin: top; transform: scaleY(var(--p, 1)); }
        .so details summary { list-style: none; cursor: pointer; }
        .so details summary::-webkit-details-marker { display: none; }
        .so details .so-mas { transition: transform .4s cubic-bezier(.16,1,.3,1); }
        .so details[open] .so-mas { transform: rotate(45deg); }
        .so details[open] .so-abre { animation: so-entra .6s cubic-bezier(.16,1,.3,1) both; }
        .so [data-cabecera][data-bajo="1"] { background: color-mix(in srgb, var(--m-fondo) 82%, transparent); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); box-shadow: 0 1px 0 var(--m-linea); }
        .so-gal { scrollbar-width: none; } .so-gal::-webkit-scrollbar { display: none; }
        /* La portada viva (sistema/149): un brillo que sigue el dedo y una sonrisa de luz que se dibuja y respira. */
        .so-brillo { background: radial-gradient(min(70vw, 620px) circle at calc(var(--tx, .5) * 100%) calc(var(--ty, .4) * 100%), rgba(255,255,255,.26), rgba(255,255,255,0) 62%); mix-blend-mode: soft-light; }
        @keyframes so-traza { from { stroke-dashoffset: 1; opacity: 1; } 70% { opacity: 1; } to { stroke-dashoffset: 0; opacity: .55; } }
        .so-arco path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: so-traza 1.8s cubic-bezier(.65,0,.25,1) calc(var(--entrada, 0s) + .35s) forwards; }
        .so-arco { transform: translateY(calc((var(--ty, .4) - .4) * 24px)); filter: drop-shadow(0 0 10px rgba(255,255,255,.55)); }
        @media (prefers-reduced-motion: reduce) { .so-pal > span, .so-acerca, .so-entra, .so-cinta, .so-gira { animation: none; } .so-arco path { animation: none; stroke-dashoffset: 0; opacity: .55; } }
      `}</style>

      {/* Cabecera: se vuelve de vidrio al bajar. */}
      <header data-cabecera className="sticky top-0 z-30 transition-[background,box-shadow] duration-300">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 px-5 md:h-20 md:px-8">
          <a href="#inicio" className="min-w-0 leading-none">
            <span className="block truncate text-[16px] font-bold tracking-[-0.02em] md:text-[18px]">{c.nombre}</span>
            <span style={{ ...serif, color: k.texto }} className="mt-0.5 block text-[14px]">{c.rubro} en {c.ciudad}</span>
          </a>
          <nav className="hidden items-center gap-8 text-[14px] font-medium lg:flex" style={{ color: k.texto }}>
            <a href="#tratamientos">Tratamientos</a><a href="#visita">Tu visita</a><a href="#preguntas">Preguntas</a><a href="#visitanos">Ubicación</a>
          </nav>
          <button type="button" data-demo className={`${pill} min-h-11 shrink-0 px-5 text-[14px]`} style={{ background: k.acento, color: k.sobreAcento, outlineColor: k.acento }}>Agendar cita</button>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada: la foto llena el marco; la promesa sube palabra por palabra. */}
      <section id="inicio" className="px-3 md:px-5">
        <div data-toque className="relative mx-auto min-h-[min(88svh,860px)] max-w-[1400px] overflow-hidden rounded-[28px] md:rounded-[40px]" style={{ background: k.bloque }}>
          <div data-paralaje="0.1" className="absolute -inset-y-[8%] inset-x-0"><Img src={f(0)} alt={`${c.nombre}, ${c.ciudad}`} className="so-acerca" /></div>
          <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(4,14,22,.38) 0%, rgba(4,14,22,0) 30%, rgba(4,14,22,.12) 52%, rgba(4,14,22,.78) 100%)" }} />
          {/* Una sombra suave desde la izquierda: el titular se lee aunque la foto sea muy clara. */}
          <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(4,14,22,.74) 0%, rgba(4,14,22,.5) 40%, rgba(4,14,22,.1) 72%, rgba(4,14,22,0) 100%)" }} />
          <div aria-hidden className="so-brillo pointer-events-none absolute inset-0" />
          <svg aria-hidden viewBox="0 0 1000 220" preserveAspectRatio="none" className="so-arco pointer-events-none absolute inset-x-[6%] top-[20%] h-[18%] w-[88%] md:top-[16%]">
            <defs><linearGradient id="so-luz" x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" /><stop offset="1" stopColor={k.acento} stopOpacity="0" /></linearGradient></defs>
            <path d="M20 30 Q 500 300 980 30" pathLength={1} fill="none" stroke="url(#so-luz)" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
          </svg>
          {c.estrellas ? (
            <p className="so-entra absolute left-4 top-4 flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold text-white md:left-8 md:top-8" style={{ background: "rgba(255,255,255,.16)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", animationDelay: "calc(var(--entrada, 0s) + .6s)" }}>
              <Estrella className="h-3.5 w-3.5" color="#FFD66B" /> {nota(c.estrellas)} · {c.resenas} reseñas en Google
            </p>
          ) : null}
          <div className="relative flex min-h-[min(88svh,860px)] flex-col justify-end p-6 text-white md:p-12 lg:p-16">
            <div className="grid grid-cols-[minmax(0,1fr)] items-end gap-10 lg:grid-cols-[1.5fr_1fr]">
              <div>
                <h1 className="max-w-[15ch] text-balance text-[clamp(40px,9.5vw,104px)] font-semibold leading-[.98] tracking-[-0.045em]"><Palabras texto={t.promesa} retraso={0.15} /></h1>
                <p style={{ ...serif, animationDelay: "calc(var(--entrada, 0s) + .75s)" }} className="so-entra mt-5 text-[22px] opacity-90 md:text-[28px]">{c.nombre}</p>
                <div className="so-entra mt-3" style={{ animationDelay: "calc(var(--entrada, 0s) + .85s)" }}><Vivo c={c} abierto="#5BE49B" className="text-[14px] font-medium text-white/90 md:text-[15px]" /></div>
                <div className="so-entra mt-7 flex flex-wrap gap-3" style={{ animationDelay: "calc(var(--entrada, 0s) + .9s)" }}>
                  <button type="button" data-demo data-iman className={pill} style={{ background: k.acento, color: k.sobreAcento, outlineColor: "#fff" }}>Agendar por WhatsApp</button>
                  {c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer" className={pill} style={{ background: "rgba(255,255,255,.14)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.35)" }}>Cómo llegar</a> : null}
                </div>
                {c.modulos?.turnos ? <HorasLibres c={c} forma="fila" className="so-entra mt-7 lg:hidden" /> : null}
              </div>
              <div className="so-entra hidden rounded-[24px] p-6 lg:block" style={{ background: "rgba(255,255,255,.14)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.25)", animationDelay: "calc(var(--entrada, 0s) + 1.1s)" }}>
                <p className="text-[13px] font-medium opacity-80">{!c.horarioReal ? "Horario" : c.hoy === "Cerrado" ? "Hoy" : "Abierto hoy"}</p>
                <p className="mt-1 text-[28px] font-semibold tracking-[-0.03em]">{c.hoy}</p>
                <div className="my-5 h-px bg-white/25" />
                {/* Con turnos, lo útil aquí son las horas libres: se toca una y queda elegida abajo. */}
                {c.modulos?.turnos ? <HorasLibres c={c} forma="tarjeta" /> : <>
                  <p className="text-[13px] font-medium opacity-80">Dirección</p>
                  <p className="mt-1 text-[17px] font-medium leading-snug">{c.direccion || c.ciudad}</p>
                </>}
              </div>
            </div>
          </div>
        </div>
      </section></Sec>

      <Sec id="presentacion" c={c}>{/* Cinta de lo que atienden. */}
      <div aria-hidden className="overflow-hidden py-8 md:py-12">
        <div className="so-cinta">
          {[0, 1].map((r) => (
            <div key={r} className="flex shrink-0 items-center">
              {motivos.map((m) => <span key={m} className="flex items-center whitespace-nowrap text-[clamp(30px,5vw,64px)] font-semibold tracking-[-0.04em]"><span className="px-6 md:px-10">{m}</span><span className="h-3 w-3 rounded-full md:h-4 md:w-4" style={{ background: k.acento }} /></span>)}
            </div>
          ))}
        </div>
      </div>

      {/* Presentación: el texto se enciende mientras se lee, y debajo los números de verdad. */}
      <section className="mx-auto max-w-[1320px] px-5 py-14 md:px-8 md:py-24">
        <div className="grid gap-8 lg:grid-cols-[1fr_3fr] lg:gap-16">
          <p style={{ ...serif, color: k.texto }} className="text-[24px]">Sobre nosotros</p>
          <p data-progreso className="so-luz text-[clamp(26px,3.6vw,52px)] font-medium leading-[1.14] tracking-[-0.035em]" style={{ ["--n" as string]: palabras.length } as CSSProperties}>
            {palabras.map((p, i) => <span key={i} style={{ ["--i" as string]: i } as CSSProperties}>{p} </span>)}
          </p>
        </div>
        <dl className={`mt-16 grid gap-px overflow-hidden rounded-[24px] ${c.estrellas ? "sm:grid-cols-3" : ""} md:mt-24`} style={{ background: k.linea }}>
          {[
            ...(c.estrellas ? [[String(c.estrellas), "de 5 en Google", true] as const, [String(c.resenas), "personas nos calificaron", true] as const] : []),
            [String(c.servicios.length), "tratamientos en un solo lugar", true] as const,
          ].slice(0, 3).map(([n, x]) => (
            <div key={x} data-rev className="p-7 md:p-10" style={{ background: k.fondo }}>
              <dd className="text-[clamp(56px,7vw,104px)] font-semibold leading-none tracking-[-0.06em]"><span data-cuenta={n}>{n.replace(".", ",")}</span>{x.startsWith("de 5") ? <Estrella className="ml-2 inline h-[.42em] w-[.42em] align-baseline" color={k.acento} /> : null}</dd>
              <dt className="mt-3 text-[15px]" style={{ color: k.texto }}>{x}</dt>
            </div>
          ))}
        </dl>
      </section></Sec>

      <Sec id="servicios" c={c}>{/* Tratamientos: bloque oscuro, cada uno se abre con su foto. */}
      <section id="tratamientos" className="rounded-t-[32px] px-5 pb-20 pt-16 md:rounded-t-[56px] md:px-8 md:pb-32 md:pt-28" style={{ background: k.bloque, color: k.sobreBloque }}>
        <div className="mx-auto max-w-[1320px]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 data-rev className="text-[clamp(44px,7vw,112px)] font-semibold leading-[.92] tracking-[-0.055em]">Tratamientos</h2>
            <p data-rev style={serif} className="max-w-[26ch] text-[22px] opacity-75 md:text-[26px]">Toca cada uno para ver de qué se trata.</p>
          </div>
          <div className="mt-12 md:mt-20">
            {c.servicios.map((s, i) => (
              <details key={s} data-rev className="group border-t" style={{ borderColor: "color-mix(in srgb, var(--m-sobreBloque) 22%, transparent)", ["--d" as string]: `${i * 0.06}s` } as CSSProperties} open={i === 0}>
                <summary className="flex items-center gap-5 py-6 md:gap-10 md:py-9">
                  <span className="w-8 text-[13px] font-semibold opacity-50 md:w-12">{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex-1 text-[clamp(26px,4vw,56px)] font-semibold leading-tight tracking-[-0.04em] transition-transform duration-500 group-hover:translate-x-2">{s}</span>
                  <span className="so-mas grid h-11 w-11 shrink-0 place-items-center rounded-full text-[22px] md:h-14 md:w-14" style={{ background: k.acento, color: k.sobreAcento }}>+</span>
                </summary>
                <div className="so-abre grid gap-6 pb-10 md:grid-cols-[3rem_1fr_1fr] md:gap-10 md:pb-14">
                  <span className="hidden md:block" />
                  <div className="aspect-[16/10] overflow-hidden rounded-[20px]"><Img src={f(i + 1)} alt={s} /></div>
                  <div className="flex flex-col justify-between gap-6">
                    <p className="text-[18px] leading-relaxed opacity-85 md:text-[20px]">{c.detalles[i] || "Te explicamos cada paso antes de empezar."}</p>
                    <button type="button" data-demo className={`${pill} self-start`} style={{ background: k.sobreBloque, color: k.bloque }}>Agendar este tratamiento</button>
                  </div>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section></Sec>

      <Sec id="antesdespues" c={c}>{/* Antes y después que se desliza (sistema/189). Sonrisa también sale para medicina: ahí no va la boca dibujada (sistema/192). */}
      {(grupoDe(c.rubro) === "odontologia" || c.antesDespues?.length) ? <AntesDespues casos={c.antesDespues} titulo={{ ...serif, color: k.texto }} boton={{ className: pill, style: { background: k.acento, color: k.sobreAcento } }} /> : null}</Sec>

      <Sec id="rubro" grupo c={c}>{/* Lo propio de su rubro (sistema/135). */}
      <Extras c={c} k={k} fotos={fotos} e={{ titulo: { ...sans, fontWeight: 600, letterSpacing: "-0.045em" }, nombre: { ...sans, fontWeight: 600, letterSpacing: "-0.03em" }, etiqueta: serif, radio: 24, tarjeta: { fondo: k.suave, texto: k.tinta }, destacada: { fondo: k.bloque, texto: k.sobreBloque }, boton: pill, botonEstilo: { background: k.acento, color: k.sobreAcento }, ancho: "mx-auto max-w-[1320px] px-5 md:px-8" }} /></Sec>

      <Sec id="pasos" c={c}>{/* Tu primera visita: foto fija a un lado y los pasos con una línea que se dibuja al bajar. */}
      <section id="visita" className="mx-auto max-w-[1320px] px-5 py-16 md:px-8 md:py-24">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p style={{ ...serif, color: k.texto }} className="text-[24px]">Tu primera visita</p>
            <h2 data-rev className="mt-3 max-w-[13ch] text-[clamp(38px,5.5vw,80px)] font-semibold leading-[.96] tracking-[-0.05em]">Así es, de principio a fin.</h2>
            <div data-rev="foto" className="relative mt-10 aspect-[4/3] overflow-hidden rounded-[28px]">
              <Img src={f(2)} alt={c.nombre} />
              <p className="absolute bottom-4 left-4 rounded-full px-4 py-2 text-[13px] font-semibold" style={{ background: k.fondo }}>Sin esperas · Todo claro</p>
            </div>
          </div>
          <ol data-progreso className="relative">
            <span aria-hidden className="absolute bottom-6 left-[23px] top-6 w-px" style={{ background: k.linea }} />
            <span aria-hidden className="so-linea absolute bottom-6 left-[23px] top-6 w-[2px]" style={{ background: k.acento }} />
            {t.proceso.map(([titulo, x], i) => (
              <li key={titulo} data-rev className="relative grid grid-cols-[48px_1fr] gap-6 pb-14 last:pb-0 md:pb-20">
                <span className="relative grid h-12 w-12 place-items-center rounded-full text-[15px] font-bold" style={{ background: k.fondo, boxShadow: `inset 0 0 0 2px ${k.acento}`, color: k.acento }}>{i + 1}</span>
                <div className="pt-1.5">
                  <p className="text-[clamp(24px,2.6vw,36px)] font-semibold leading-tight tracking-[-0.035em]">{titulo}</p>
                  <p className="mt-3 max-w-[40ch] text-[17px] leading-relaxed" style={{ color: k.texto }}>{x}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section></Sec>

      <Sec id="equipo" c={c}>{/* Quién te atiende: aquí va el equipo de verdad. */}
      <section className="px-3 md:px-5">
        <div className="mx-auto grid max-w-[1400px] overflow-hidden rounded-[28px] md:rounded-[40px] lg:grid-cols-2" style={{ background: k.suave }}>
          <div data-rev="foto" className="aspect-[4/5] lg:aspect-auto lg:min-h-[640px]"><Img src={f(3)} alt="Equipo" /></div>
          <div className="flex flex-col justify-between gap-10 p-7 md:p-14">
            <p style={{ ...serif, color: k.texto }} className="text-[24px]">{t.equipo.titulo}</p>
            <div>
              <h2 data-rev className="text-[clamp(36px,4.6vw,68px)] font-semibold leading-[.98] tracking-[-0.05em]">{t.equipo.frase}</h2>
              <p data-rev className="mt-6 max-w-[42ch] text-[18px] leading-relaxed" style={{ color: k.texto }}>{t.equipo.detalle}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {["Especialidad", "Años de experiencia", "Dónde estudiaste", "Por qué lo haces"].map((x) => <span key={x} className="rounded-full px-4 py-2 text-[13px] font-semibold" style={{ boxShadow: `inset 0 0 0 1px ${k.linea}` }}>{x}</span>)}
            </div>
          </div>
        </div>
      </section></Sec>

      <Sec id="resenas" c={c}>{/* Su nota de Google, enorme. */}
      {c.estrellas ? (
        <section className="mx-auto max-w-[1320px] px-5 py-20 text-center md:px-8 md:py-28">
          <div className="relative mx-auto w-fit">
            <svg aria-hidden viewBox="0 0 200 200" className="so-gira absolute left-1/2 top-1/2 -z-0 h-[150%] w-[150%] -translate-x-1/2 -translate-y-1/2 opacity-70">
              <defs><path id="so-circulo" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" /></defs>
              <text style={{ ...sans, fontSize: 10, fontWeight: 600, fill: k.texto }}><textPath href="#so-circulo" textLength="496" lengthAdjust="spacing">{`${c.resenas} RESEÑAS EN GOOGLE · ${c.nombre.toUpperCase().slice(0, 30)} · `}</textPath></text>
            </svg>
            <p className="relative text-[clamp(120px,24vw,300px)] font-semibold leading-none tracking-[-0.08em]"><span data-cuenta={String(c.estrellas)}>{nota(c.estrellas)}</span></p>
          </div>
          <div className="mt-6 flex justify-center gap-1.5">{[0, 1, 2, 3, 4].map((i) => <Estrella key={i} className="h-6 w-6" color={i < Math.round(c.estrellas!) ? k.acento : k.linea} />)}</div>
          <p className="mx-auto mt-6 max-w-[30ch] text-[20px] leading-snug" style={{ color: k.texto }}>{c.resenas} personas calificaron su visita en Google.</p>
          {c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer" className="mt-6 inline-block text-[16px] font-semibold underline decoration-2 underline-offset-[6px]" style={{ textDecorationColor: k.acento }}>Leer las reseñas</a> : null}
        </section>
      ) : <div className="h-20" />}</Sec>

      <Sec id="galeria" c={c}>{/* Galería: la sección se queda fija y las fotos pasan de lado mientras bajas. */}
      {fotos.length > 2 && (
        <section aria-label="Fotos" data-progreso="fijo" className="relative h-[260vh]">
          <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
            <p style={{ ...serif, color: k.texto }} className="mx-auto mb-6 w-full max-w-[1320px] px-5 text-[24px] md:px-8">El lugar</p>
            <div className="so-fila flex w-max gap-3 px-5 md:gap-5 md:px-8">
              {[4, 5, 1, 2, 0].map((i, j) => (
                <div key={j} className={`relative shrink-0 overflow-hidden rounded-[24px] ${j % 2 ? "h-[52svh] w-[64vw] md:h-[62vh] md:w-[30vw]" : "h-[44svh] w-[82vw] md:h-[54vh] md:w-[46vw]"}`}><Img src={f(i)} alt={c.nombre} /></div>
              ))}
            </div>
          </div>
        </section>
      )}</Sec>

      <Sec id="preguntas" c={c}>{/* Preguntas frecuentes. */}
      <section id="preguntas" className="mx-auto max-w-[1320px] px-5 py-16 md:px-8 md:py-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p style={{ ...serif, color: k.texto }} className="text-[24px]">Preguntas frecuentes</p>
            <h2 data-rev className="mt-3 text-[clamp(38px,5vw,72px)] font-semibold leading-[.96] tracking-[-0.05em]">Lo que siempre nos preguntan.</h2>
          </div>
          <div>
            {t.preguntas.map(([q, a]) => (
              <details key={q} data-rev className="border-b" style={{ borderColor: k.linea }}>
                <summary className="flex items-center justify-between gap-6 py-6 text-[clamp(19px,1.8vw,24px)] font-semibold tracking-[-0.02em]">{q}<span className="so-mas grid h-9 w-9 shrink-0 place-items-center rounded-full text-[18px]" style={{ background: k.suave }}>+</span></summary>
                <p className="so-abre max-w-[56ch] pb-7 text-[17px] leading-relaxed" style={{ color: k.texto }}>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Ubicación: el mapa y el horario. */}
      <section id="visitanos" className="px-3 md:px-5">
        <div className="mx-auto grid max-w-[1400px] gap-3 lg:grid-cols-[1.3fr_1fr] lg:gap-5">
          <div data-rev="foto" className="relative min-h-[380px] overflow-hidden rounded-[28px] md:rounded-[40px]" style={{ background: k.suave }}>
            <iframe title={`Mapa de ${c.nombre}`} src={mapaInsertado(c)} loading="lazy" className="absolute inset-0 h-full w-full border-0" style={{ filter: "grayscale(.6) contrast(1.05)" }} />
          </div>
          <div className="rounded-[28px] p-7 md:rounded-[40px] md:p-12" style={{ background: k.bloque, color: k.sobreBloque }}>
            <p style={serif} className="text-[24px] opacity-75">Ven a vernos</p>
            <p className="mt-3 text-[clamp(26px,2.6vw,38px)] font-semibold leading-tight tracking-[-0.035em]">{c.direccion || c.ciudad}</p>
            {c.telefono ? <p className="mt-2 text-[16px] opacity-75">{c.telefono}</p> : null}
            <dl className="mt-8">
              {c.horario.map(([d, h]) => (
                <div key={d} className="flex justify-between gap-4 border-t py-4 text-[16px]" style={{ borderColor: "color-mix(in srgb, var(--m-sobreBloque) 20%, transparent)" }}>
                  <dt className="opacity-75">{d}</dt><dd className="text-right font-semibold">{h}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" data-demo className={pill} style={{ background: k.acento, color: k.sobreAcento }}>Escríbenos por WhatsApp</button>
              {c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer" className={pill} style={{ boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--m-sobreBloque) 40%, transparent)" }}>Abrir en Maps</a> : null}
            </div>
          </div>
        </div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre: el color del negocio y una sola acción. */}
      <section className="px-3 pt-3 md:px-5 md:pt-5">
        <div data-rev className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[28px] px-7 py-16 md:rounded-[40px] md:px-16 md:py-28" style={{ background: k.acento, color: k.sobreAcento }}>
          <svg aria-hidden viewBox="0 0 400 400" className="so-gira absolute -right-24 -top-24 h-[420px] w-[420px] opacity-25 md:h-[640px] md:w-[640px]">
            {[60, 100, 140, 180].map((r) => <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray={r % 80 ? "2 8" : undefined} />)}
          </svg>
          <p style={serif} className="relative text-[24px] opacity-85">{c.nombre}</p>
          <p className="relative mt-4 max-w-[12ch] text-[clamp(48px,9vw,140px)] font-semibold leading-[.9] tracking-[-0.06em]">{t.cierre}.</p>
          <button type="button" data-demo data-iman className={`${pill} relative mt-10 min-h-14 px-8 text-[16px]`} style={{ background: k.sobreAcento, color: k.acento }}>Agendar por WhatsApp</button>
        </div>
      </section>

      <footer className="mx-auto max-w-[1400px] px-5 pt-16 md:px-8">
        <p aria-hidden className="text-[clamp(44px,11vw,180px)] font-bold leading-[.85] tracking-[-0.07em]" style={{ color: k.suave }}>{c.nombre}</p>
        <div className="mt-8 flex flex-wrap justify-between gap-3 border-t pt-6 text-[13px]" style={{ borderColor: k.linea, color: k.texto }}>
          <span>© {new Date().getFullYear()} {c.nombre}</span><span>{c.direccion || c.ciudad}</span>
        </div>
      </footer></Sec>
      </Orden>
    </div>
  );
}
