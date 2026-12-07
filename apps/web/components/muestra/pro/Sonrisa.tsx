// Plantilla «Sonrisa» (sistema/213), para odontología y ortodoncia. Clínica moderna y luminosa, como Orthosense: blanco,
// celeste muy suave y azul marino; el titular en mayúsculas que mezcla pesos (fino y grueso) de Outfit; todo en tarjetas
// redondeadas que se acomodan como un mosaico (fotos, una tarjeta marino con quien atiende, una celeste con la acción).
// Las fotos son de una misma luz clínica, azulada. Lo propio: el recorrido paso a paso y el antes y después que se desliza.
import "@fontsource-variable/outfit/wght.css";
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { acentoDe } from "@anonymo/pipeline/src/prospectos/paleta.ts";
import { Orden, Sec } from "./Sec";
import { MapaFondo } from "./MapaFondo";
import { Diagonal } from "./comun";
import type { Paleta } from "../estilos";
import { Estrella, nota } from "../Cielo";
import { textosDe, mapaInsertado, grupoDe } from "./textos";
import { Movimiento } from "./Movimiento";
import { Magia } from "./Magia";
import { Vivo } from "./Vivo";
import { Extras, type EstiloExtras } from "./Extras";
import { Equipo, fotoValida, iniciales } from "./Equipo";
import { HorasLibres } from "./HorasLibres";
import { AntesDespues } from "./AntesDespues";
import { Recorrido } from "./Recorrido";
import { bloqueDe } from "./bloques";

const outfit: CSSProperties = { fontFamily: "'Outfit Variable', 'Helvetica Neue', Arial, sans-serif" };
const fino: CSSProperties = { ...outfit, fontWeight: 250, letterSpacing: "-0.02em" };
const grueso: CSSProperties = { ...outfit, fontWeight: 600, letterSpacing: "-0.03em" };

function Img({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={alt} data-foto loading="lazy" className={`h-full w-full object-cover ${className}`} /> : <div className={`h-full w-full ${className}`} style={{ background: "linear-gradient(160deg, var(--m-cielo-0), var(--m-cielo-1))" }} />;
}

/** El titular en mayúsculas con pesos que se alternan (fino, grueso), como «SMART ORTHODONTICS FOR MODERN SMILES». */
function Mezcla({ texto, className = "", retraso = 0 }: { texto: string; className?: string; retraso?: number }) {
  const p = texto.replace(/[.]$/, "").split(" ");
  return (
    <span className={className}>
      {p.map((w, i) => <span key={i} className="so-sube inline-block" style={{ ...(i % 3 === 1 || i % 3 === 2 && i === p.length - 1 ? grueso : fino), animationDelay: `calc(var(--entrada, 0s) + ${retraso + i * 0.06}s)` }}>{w}&nbsp;</span>)}
    </span>
  );
}

export function Sonrisa({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  // Su color de acento (sistema/216): el elegido o una variación del principal. De `c.paleta`: `k` son variables CSS.
  const ac = acentoDe(c.paleta, c.color2);
  const t = textosDe(c);
  const f = (i: number) => fotos.length ? fotos[i % fotos.length] : undefined;
  const persona = c.secciones?.ocultas?.includes("equipo") ? undefined : bloqueDe(c, "equipo").filas.find((x) => x[0]?.trim());
  const [frase1, ...resto] = t.intro.split(/(?<=\.)\s+/);
  const pill = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-[14px] font-medium transition-[transform,opacity] duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
  const flecha = <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full text-[12px]" style={{ background: ac.vivo, color: ac.sobreVivo }}><Diagonal className="h-3 w-3" /></span>;
  const tarjeta = "overflow-hidden rounded-[24px] md:rounded-[28px]";
  const ex: EstiloExtras = { titulo: grueso, nombre: grueso, etiqueta: { ...outfit, fontWeight: 500 }, radio: 24, tarjeta: { fondo: k.suave, texto: k.tinta }, destacada: { fondo: k.bloque, texto: k.sobreBloque }, boton: pill, botonEstilo: { background: k.bloque, color: k.sobreBloque }, ancho: "mx-auto max-w-[1360px] px-5 md:px-10" };
  return (
    <div style={{ ...outfit, background: k.fondo, color: k.tinta, ["--m-fuente-titulo" as string]: "'Outfit Variable', Arial, sans-serif", ["--m-peso-titulo" as string]: 600, ["--m-estilo-titulo" as string]: "normal" } as CSSProperties} className="so min-h-screen overflow-x-clip antialiased">
      <Movimiento />
      <Magia />
      <style>{`
        @keyframes so-linea { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: none; } }
        @keyframes so-sello { 0% { opacity: 0; transform: rotate(12deg) scale(1.6); } 70% { opacity: 1; transform: rotate(12deg) scale(.94); } 100% { opacity: 1; transform: rotate(12deg) scale(1); } }
        .so-linea { animation: so-linea .6s cubic-bezier(.2,.7,.2,1) both; }
        .so-sello { animation: so-sello .7s cubic-bezier(.2,.7,.2,1) both; animation-delay: calc(var(--entrada, 0s) + 1.4s); }
        @media (prefers-reduced-motion: reduce) { .so-linea, .so-sello { animation: none; } }
        [data-muestra]:has([data-saludo]) { --entrada: 2.7s; }
        /* Una misma luz clínica: fría, limpia, con un velo celeste muy leve. */
        .so img[data-foto] { filter: saturate(.85) contrast(1.02) brightness(1.04) hue-rotate(-4deg); }
        @keyframes so-sube { from { opacity: 0; transform: translateY(.4em); } to { opacity: 1; transform: none; } }
        @keyframes so-entra { from { opacity: 0; transform: translateY(18px) scale(.98); } to { opacity: 1; transform: none; } }
        .so-sube { animation: so-sube .9s cubic-bezier(.16,1,.3,1) both; }
        .so-entra { animation: so-entra 1.1s cubic-bezier(.16,1,.3,1) both; }
        [data-mov] .so [data-rev]:not([data-visto]) { opacity: 0; transform: translateY(22px); }
        .so [data-rev] { transition: opacity 1s cubic-bezier(.16,1,.3,1), transform 1s cubic-bezier(.16,1,.3,1); transition-delay: var(--d, 0s); }
        .so-carril { scrollbar-width: none; } .so-carril::-webkit-scrollbar { display: none; }
        .so details summary { list-style: none; cursor: pointer; } .so details summary::-webkit-details-marker { display: none; }
        .so details .so-mas { transition: transform .4s ease; } .so details[open] .so-mas { transform: rotate(45deg); }
        .so [data-cabecera][data-bajo="1"] { background: color-mix(in srgb, var(--m-fondo) 88%, transparent); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); }
        @media (prefers-reduced-motion: reduce) { .so-sube, .so-entra { animation: none; } }
      `}</style>

      <header data-cabecera className="sticky top-0 z-30 transition-[background] duration-500">
        <div className="mx-auto grid h-16 max-w-[1360px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 md:h-20 md:px-10">
          <a href="#inicio" className="truncate text-[18px] leading-none" style={grueso}>{c.nombre}</a>
          <nav className="hidden items-center gap-1 rounded-full p-1 text-[13px] lg:flex" style={{ boxShadow: `inset 0 0 0 1px ${k.linea}` }}>
            {[["#tratamientos", "Tratamientos"], ["#recorrido", "Tu visita"], ["#visitanos", "Dónde"]].map(([h, n]) => <a key={h} href={h} className="rounded-full px-4 py-1.5 hover:bg-black/5">{n}</a>)}
          </nav>
          <div className="col-start-3 flex justify-end"><button type="button" data-demo className={`${pill} min-h-10 text-[13px]`} style={{ background: k.bloque, color: k.sobreBloque }}>Agendar cita</button></div>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada en mosaico: titular de pesos mezclados, dos tarjetas y una celeste a la izquierda; la foto grande a la derecha. */}
      <section id="inicio" className="mx-auto grid max-w-[1360px] gap-3 px-3 pt-2 md:px-6 lg:grid-cols-2 lg:gap-4">
        <div className="flex flex-col gap-3 lg:gap-4">
          <div className="px-3 pb-4 pt-6 md:px-4 md:pt-10">
            <h1 className="text-balance text-[clamp(38px,5vw,74px)] uppercase leading-[.98]"><Mezcla texto={t.promesa} retraso={0.1} /></h1>
            <p className="so-entra mt-4 text-[15px]" style={{ color: k.texto, animationDelay: "calc(var(--entrada, 0s) + .6s)" }}>{c.rubro.charAt(0).toUpperCase() + c.rubro.slice(1)} en {c.ciudad}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:gap-4">
            <div className={`so-entra ${tarjeta} aspect-[4/3]`} style={{ background: k.suave, animationDelay: "calc(var(--entrada, 0s) + .3s)" }}><Img src={f(1)} alt={c.nombre} /></div>
            {/* Quien atiende, en la tarjeta marino (sistema/209: el Jurado pedía un rostro y un nombre). */}
            <a href="#equipo" className={`so-entra ${tarjeta} flex flex-col justify-between p-5 md:p-6`} style={{ background: k.bloque, color: k.sobreBloque, animationDelay: "calc(var(--entrada, 0s) + .4s)" }}>
              {/* La nota de Google en vez de la frase del plan, que ya está en la hoja de la derecha (sistema/220: el Jurado veía el texto repetido). */}
              {c.estrellas ? <p className="leading-none"><span className="block text-[clamp(40px,4vw,56px)] font-semibold tracking-[-0.04em]">{nota(c.estrellas)}</span><span className="mt-2 block text-[13px] opacity-85">en Google · {c.resenas} opiniones</span></p> : <p className="text-[15px] leading-snug md:text-[17px]">{frase1}</p>}
              {persona ? (
                <span className="mt-4 flex items-center gap-3">
                  <span className="h-10 w-10 shrink-0 overflow-hidden rounded-full" style={{ background: ac.vivo }}>{fotoValida(persona[3]) ? <Img src={persona[3]} alt={persona[0]!} /> : <span className="grid h-full w-full place-items-center text-[14px] font-semibold" style={{ color: k.sobreAcento }}>{iniciales(persona[0]!)}</span>}</span>
                  <span className="text-[12px] leading-tight opacity-85"><span className="block font-semibold">{persona[0]}</span>{persona[1]}</span>
                </span>
              ) : <span className="mt-4 text-[12px] opacity-75">{c.nombre}</span>}
            </a>
          </div>
          <div className={`so-entra ${tarjeta} flex flex-wrap items-end justify-between gap-4 p-5 md:p-7`} style={{ background: k.suave, animationDelay: "calc(var(--entrada, 0s) + .5s)" }}>
            <div className="max-w-[40ch]">
              <p className="text-[16px] font-medium">Pensado para tu comodidad</p>
              <p className="mt-2 text-[13px] leading-relaxed" style={{ color: k.texto }}>{resto.join(" ") || c.bajada}</p>
              <div className="mt-3"><Vivo c={c} abierto={k.acento} className="text-[13px]" style={{ color: k.texto }} /></div>
            </div>
            <button type="button" data-demo data-iman className={pill} style={{ background: k.fondo, color: k.tinta, outlineColor: k.tinta }}>Agendar por WhatsApp {flecha}</button>
          </div>
        </div>
        {/* La idea de Sonrisa en la portada (sistema/218): «alguien que te explica todo». Arriba la foto; encima, tu plan por
            escrito, con los pasos y el sello «sin sorpresas». Ya no es solo una foto grande. */}
        <div data-toque className={`so-entra ${tarjeta} relative flex min-h-[640px] flex-col lg:min-h-0`} style={{ background: k.bloque, animationDelay: "calc(var(--entrada, 0s) + .2s)" }}>
          <div className="relative h-[46%] min-h-[260px] overflow-hidden">
            <div data-paralaje="0.06" className="absolute -inset-y-[8%] inset-x-0"><Img src={f(0)} alt={`${c.nombre}, ${c.ciudad}`} className="object-[50%_35%]" /></div>
            <div aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent 55%, ${k.bloque} 100%)` }} />
            {c.modulos?.turnos ? (
              <div className="absolute right-4 top-4 w-[220px] rounded-[18px] p-4 text-white" style={{ background: "rgba(12,18,48,.38)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.2)" }}>
                {/* HorasLibres ya trae su título (sistema/218: salía dos veces). */}
                <HorasLibres c={c} forma="tarjeta" />
              </div>
            ) : null}
          </div>
          <div className="relative -mt-16 flex-1 px-4 pb-5 md:px-8 md:pb-8">
            <a href="#recorrido" className="so-plan relative block rounded-[18px] bg-white p-5 shadow-[0_24px_60px_-20px_rgba(0,0,0,.45)] md:p-7" style={{ color: "#0f1630" }}>
              <div className="flex items-start justify-between gap-4 border-b pb-4" style={{ borderColor: "#0f16301f" }}>
                <div>
                  <p className="text-[11px] uppercase tracking-[.14em] opacity-60">Tu plan, por escrito</p>
                  <p className="mt-1 text-[18px] font-semibold leading-tight">{c.nombre}</p>
                </div>
                <span className="shrink-0 text-[12px] opacity-60">{c.ciudad}</span>
              </div>
              <ol className="divide-y" style={{ borderColor: "#0f16301f" }}>
                {t.proceso.slice(0, 4).map(([a, b], i) => (
                  <li key={a} className="so-linea grid grid-cols-[26px_1fr] gap-3 py-3" style={{ animationDelay: `calc(var(--entrada, 0s) + ${0.7 + i * 0.15}s)` }}>
                    <span className="grid h-[22px] w-[22px] place-items-center rounded-full text-[11px] font-semibold" style={{ background: ac.vivo, color: ac.sobreVivo }}>{i + 1}</span>
                    <span><span className="block text-[14px] font-semibold leading-snug">{a}</span><span className="block text-[12px] leading-snug opacity-65">{b}</span></span>
                  </li>
                ))}
              </ol>
              <span aria-hidden className="so-sello absolute -right-2 -top-5 grid h-[86px] w-[86px] rotate-[12deg] place-items-center rounded-full text-center text-[11px] font-semibold uppercase leading-tight tracking-[.08em]" style={{ border: `2px solid ${k.bloque}`, color: k.bloque, background: "#fff" }}>Sin<br />sorpresas</span>
              <span className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-medium" style={{ color: k.bloque }}>Ver cómo funciona <Diagonal className="h-3 w-3" /></span>
            </a>
          </div>
        </div>
      </section></Sec>

      <Sec id="presentacion" c={c}>{/* La frase grande en el centro con pesos mezclados, una foto en píldora y la nota de Google al costado. */}
      <section className="mx-auto max-w-[1360px] px-5 py-20 md:px-10 md:py-32">
        <div className="flex justify-between gap-8 text-[12px] leading-snug" style={{ color: k.texto }}>
          <p className="max-w-[24ch]">{c.nombre} · {c.ciudad}</p>
          <p className="max-w-[26ch] text-right">{c.servicios.slice(0, 3).join(" · ")}</p>
        </div>
        <div className="relative mt-10 grid items-center gap-8 lg:grid-cols-[160px_minmax(0,1fr)]">
          {c.estrellas ? (
            <div className="flex gap-8 lg:flex-col">
              <div><p style={grueso} className="text-[32px] leading-none">{nota(c.estrellas)}</p><p className="mt-1 flex items-center gap-1 text-[11px]" style={{ color: k.texto }}><Estrella className="h-3 w-3" color={k.acento} /> en Google</p></div>
              <div><p style={grueso} className="text-[32px] leading-none">{c.resenas}+</p><p className="mt-1 text-[11px]" style={{ color: k.texto }}>pacientes opinaron</p></div>
            </div>
          ) : <span />}
          <p data-rev className="relative text-center text-[clamp(34px,5.6vw,84px)] uppercase leading-[1]">
            <span style={fino}>Hacemos </span>
            <span className="relative mx-2 inline-block h-[.9em] w-[1.9em] translate-y-[.12em] overflow-hidden rounded-full align-baseline" style={{ background: k.suave }}>{/* eslint-disable-next-line @next/next/no-img-element */}{f(2) ? <img src={f(2)} alt="" data-foto loading="lazy" className="h-full w-full object-cover" /> : null}</span>
            <span style={grueso}> {c.servicios[0] ?? ""}</span>
            {c.servicios[1] ? <><br /><span style={grueso}>{c.servicios[1]}</span> {c.servicios[2] ? <span style={fino}>y {c.servicios[2].toLowerCase()}</span> : null}</> : null}
          </p>
        </div>
      </section></Sec>

      <Sec id="servicios" c={c}>{/* Tratamientos: un carril de tarjetas altas; una con foto y las demás celestes, con su detalle abajo. */}
      <section id="tratamientos" className="py-6 md:py-10">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-end justify-between gap-6 px-5 md:px-10">
          <h2 data-rev style={grueso} className="text-[clamp(34px,3.6vw,52px)] leading-[1.02]">Tratamientos</h2>
          <button type="button" data-demo className={pill} style={{ boxShadow: `inset 0 0 0 1px ${k.linea}` }}>Consulta {flecha}</button>
        </div>
        <div className="so-carril mt-8 flex snap-x gap-3 overflow-x-auto px-5 pb-4 md:gap-4 md:px-10">
          {c.servicios.map((s, i) => (
            <article key={s} data-rev className={`${tarjeta} relative flex min-h-[380px] w-[78vw] shrink-0 snap-start flex-col justify-between sm:w-[320px] md:min-h-[440px]`} style={{ background: i % 3 === 1 ? k.bloque : k.suave, color: i % 3 === 1 ? k.sobreBloque : k.tinta, ["--d" as string]: `${i * 0.06}s` } as CSSProperties}>
              {i % 3 === 1 ? <div className="absolute inset-0"><Img src={f(i + 3)} alt={s} /><span aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,0,0,.35), transparent 30%, transparent 55%, rgba(0,0,0,.55))" }} /></div> : null}
              <p className="relative p-6 text-[17px] font-semibold" style={i % 3 === 1 ? { color: "#fff" } : undefined}>{s}</p>
              {/* Las celestes también llevan su foto, enmarcada (sistema/217: el Jurado las veía vacías). */}
              {i % 3 === 1 ? null : <div className="relative mx-6 aspect-[4/3] overflow-hidden rounded-[22px]" style={{ background: k.fondo }}><Img src={f(i + 3)} alt={s} /></div>}
              <div className="relative p-6" style={i % 3 === 1 ? { color: "#fff" } : { borderTop: `1px solid ${k.linea}` }}>
                {c.detalles[i] ? <p className="text-[13px] leading-relaxed opacity-85">{c.detalles[i]}</p> : null}
                <button type="button" data-demo data-mensaje={`Hola ${c.nombre}, quisiera una cita para: ${s}.`} className="mt-4 text-[12px] font-medium underline decoration-1 underline-offset-4">Agendar este tratamiento <Diagonal className="ml-0.5 h-3 w-3" /></button>
              </div>
            </article>
          ))}
        </div>
      </section></Sec>

      <Sec id="antesdespues" c={c}>{/* Antes y después que se desliza (sistema/189); solo en odontología o si el negocio subió los suyos. */}
      {(grupoDe(c.rubro) === "odontologia" || c.antesDespues?.length) ? <AntesDespues casos={c.antesDespues} titulo={{ ...grueso, color: k.tinta }} boton={{ className: pill, style: { background: k.bloque, color: k.sobreBloque } }} /> : null}</Sec>

      <Sec id="pasos" c={c}>{/* Tu visita: el recorrido paso a paso, con su foto. */}
      <section id="recorrido" className="mx-auto max-w-[1360px] px-5 py-20 md:px-10 md:py-28">
        <div className="mb-10 flex items-end justify-between gap-6">
          <h2 data-rev style={grueso} className="text-[clamp(34px,3.6vw,52px)] leading-[1.02]">Tu visita</h2>
          <p className="text-right text-[12px] leading-relaxed" style={{ color: k.texto }}>{t.proceso.map(([a]) => a).join(" · ")}</p>
        </div>
        <Recorrido pasos={t.proceso} fotos={t.proceso.map((_, i) => f(i + 4))} titulo={grueso} texto={k.texto} />
      </section></Sec>

      <Sec id="rubro" grupo c={c}>{/* Lo propio de su rubro (sistema/135). */}
      <Extras c={c} k={k} fotos={fotos} e={ex} /></Sec>

      <Sec id="equipo" c={c}><Equipo c={c} k={k} e={ex} /></Sec>

      <Sec id="galeria" c={c}>{/* Galería: tres fotos redondeadas del lugar, la primera más ancha (sus propias fotos cuando las sube). */}
      {fotos.length > 7 && (
        <section className="mx-auto grid max-w-[1360px] gap-3 px-3 py-6 md:grid-cols-[1.4fr_1fr_1fr] md:gap-4 md:px-6">
          {[6, 7, 8].map((n, i) => <div key={n} data-rev className={`${tarjeta} relative aspect-[4/3] md:aspect-auto md:h-[380px]`} style={{ background: k.suave, ["--d" as string]: `${i * 0.08}s` } as CSSProperties}><Img src={f(n)} alt={c.nombre} /></div>)}
        </section>
      )}</Sec>

      <Sec id="preguntas" c={c}>{/* Preguntas, en una tarjeta celeste. */}
      <section id="preguntas" className="mx-auto max-w-[1360px] px-3 py-10 md:px-6">
        <div className={`${tarjeta} grid gap-8 p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:p-12`} style={{ background: k.suave }}>
          <h2 data-rev style={grueso} className="text-[clamp(34px,3.6vw,52px)] leading-[1.02]">Preguntas</h2>
          <div>
            {t.preguntas.map(([q, a]) => (
              <details key={q} data-rev style={{ borderBottom: `1px solid ${k.linea}` }}>
                <summary className="flex items-center justify-between gap-6 py-5">
                  <span className="text-[17px] font-medium">{q}</span>
                  <span className="so-mas grid h-8 w-8 shrink-0 place-items-center rounded-full text-[18px]" style={{ background: k.fondo }} aria-hidden>+</span>
                </summary>
                <p className="max-w-[56ch] pb-6 text-[15px] leading-relaxed" style={{ color: k.texto }}>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Dónde: tarjeta con dirección y horario, y el mapa en otra. */}
      <section id="visitanos" className="mx-auto grid max-w-[1360px] gap-3 px-3 md:px-6 lg:grid-cols-[1fr_1.4fr] lg:gap-4">
        <div className={`${tarjeta} flex flex-col justify-between gap-8 p-6 md:p-10`} style={{ boxShadow: `inset 0 0 0 1px ${k.linea}` }}>
          <div>
            <p style={grueso} className="text-[28px] leading-tight">{c.direccion || c.ciudad}</p>
            <div className="mt-3"><Vivo c={c} abierto={k.acento} className="text-[14px]" style={{ color: k.texto }} /></div>
          </div>
          <dl>{c.horario.map(([d, h]) => <div key={d} className="flex justify-between gap-4 py-3 text-[14px]" style={{ borderTop: `1px solid ${k.linea}` }}><dt style={{ color: k.texto }}>{d}</dt><dd className="text-right">{h}</dd></div>)}</dl>
          <div className="flex flex-wrap gap-2">
            <button type="button" data-demo className={pill} style={{ background: k.bloque, color: k.sobreBloque }}>Escribir por WhatsApp</button>
            {c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer" className={pill} style={{ boxShadow: `inset 0 0 0 1px ${k.linea}` }}>Cómo llegar {flecha}</a> : null}
          </div>
        </div>
        <div className={`${tarjeta} relative min-h-[360px]`} style={{ background: k.suave }}>
          <MapaFondo c={c} k={k} />
          <iframe title={`Mapa de ${c.nombre}`} src={mapaInsertado(c)} loading="lazy" className="absolute inset-0 h-full w-full border-0" style={{ filter: "grayscale(.6) contrast(.95)" }} />
        </div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre: la tarjeta marino con el titular de pesos mezclados y una acción. */}
      <section className="mx-auto max-w-[1360px] px-3 pb-36 pt-10 md:px-6 md:pb-40">
        <div className={`${tarjeta} grid gap-8 p-8 md:grid-cols-[1.4fr_1fr] md:items-end md:p-14`} style={{ background: k.bloque, color: k.sobreBloque }}>
          <p className="text-[clamp(36px,5vw,72px)] uppercase leading-[1]"><span style={fino}>{t.cierre.split(" ").slice(0, 1).join(" ")} </span><span style={grueso}>{t.cierre.split(" ").slice(1).join(" ")}</span></p>
          <div className="md:text-right">
            <button type="button" data-demo data-iman className={pill} style={{ background: k.sobreBloque, color: k.bloque }}>Agendar por WhatsApp</button>
            <p className="mt-6 text-[12px] opacity-70">© {new Date().getFullYear()} {c.nombre} · {c.ciudad}</p>
          </div>
        </div>
      </section></Sec>
      </Orden>
    </div>
  );
}
