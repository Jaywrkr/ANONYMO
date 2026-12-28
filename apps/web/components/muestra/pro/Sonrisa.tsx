// Plantilla «Sonrisa» (sistema/213), para odontología y ortodoncia. Clínica moderna y luminosa, como Orthosense. Sin color del
// negocio, papel cálido, pino hondo y durazno (sistema/222); con su color, ese color del claro al hondo; el titular en mayúsculas que mezcla pesos (fino y grueso) de Outfit; todo en tarjetas
// redondeadas que se acomodan como un mosaico (fotos, una tarjeta marino con quien atiende, una celeste con la acción).
// Las fotos son de una misma luz clínica, azulada. Lo propio: el recorrido paso a paso y el antes y después que se desliza.
import "@fontsource-variable/outfit/wght.css";
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { acentoDe } from "@anonymo/pipeline/src/prospectos/paleta.ts";
import { Orden, Sec } from "./Sec";
import { MapaFondo } from "./MapaFondo";
import { Diagonal } from "./comun";
import { Diente } from "./Diente";
import type { Paleta } from "../estilos";
import { Estrella, nota } from "../Cielo";
import { palabrasDe, textosDe, mapaInsertado, grupoDe } from "./textos";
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
        @keyframes so-diente { 0%, 100% { transform: translate(-50%, -50%) rotate(-4deg); } 50% { transform: translate(-50%, -54%) rotate(3deg); } }
        .so-diente { animation: so-diente 7s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .so-diente { animation: none; } }
        @keyframes so-linea { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: none; } }
        @keyframes so-sello { 0% { opacity: 0; transform: rotate(12deg) scale(1.6); } 70% { opacity: 1; transform: rotate(12deg) scale(.94); } 100% { opacity: 1; transform: rotate(12deg) scale(1); } }
        .so-linea { animation: so-linea .6s cubic-bezier(.2,.7,.2,1) both; }
        .so-sello { animation: so-sello .7s cubic-bezier(.2,.7,.2,1) both; animation-delay: calc(var(--entrada, 0s) + 1.4s); }
        @media (prefers-reduced-motion: reduce) { .so-linea, .so-sello { animation: none; } }
        [data-muestra]:has([data-saludo]) { --entrada: 2.7s; }
        /* Una misma luz para todas las fotos (sistema/222): cálida y suave, con un velo del color del bloque, como una sola sesión. */
        .so img[data-foto] { filter: sepia(.16) saturate(.78) contrast(.98) brightness(1.03); }
        .so div:has(> img[data-foto]):not(.absolute) { position: relative; }
        .so div:has(> img[data-foto])::after { content: ""; position: absolute; inset: 0; pointer-events: none; mix-blend-mode: soft-light; background: color-mix(in srgb, var(--m-bloque) 30%, transparent); }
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
            {[["#tratamientos", palabrasDe(c).nav], ["#recorrido", "Tu visita"], ["#visitanos", "Dónde"]].map(([h, n]) => <a key={h} href={h} className="rounded-full px-4 py-1.5 hover:bg-black/5">{n}</a>)}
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
              <p className="text-[15px] leading-snug md:text-[17px]">{frase1}</p>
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
        {/* La foto grande, como en Orthosense (sistema/221): limpia, con las horas libres arriba y «Cómo funciona» abajo.
            La hoja del plan cargaba demasiado la portada; el plan pasa a la frase central con el diente. */}
        <div data-toque className={`so-entra ${tarjeta} relative min-h-[60svh] lg:min-h-0`} style={{ background: k.suave, animationDelay: "calc(var(--entrada, 0s) + .2s)" }}>
          <div data-paralaje="0.06" className="absolute -inset-y-[8%] inset-x-0"><Img src={f(0)} alt={`${c.nombre}, ${c.ciudad}`} className="object-[50%_35%]" /></div>
          {c.modulos?.turnos ? (
            <div className="absolute right-4 top-4 w-[220px] rounded-[18px] p-4 text-white" style={{ background: `color-mix(in srgb, ${k.bloque} 42%, transparent)`, backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.2)" }}>
              <HorasLibres c={c} forma="tarjeta" />
            </div>
          ) : null}
          <a href="#recorrido" className="absolute bottom-5 right-5 text-right text-white [text-shadow:0_1px_14px_rgba(0,0,0,.35)] md:bottom-7 md:right-7">
            <span className="block text-[10px] uppercase tracking-[.2em] opacity-85">El proceso</span>
            <span className="mt-1 block text-[clamp(16px,1.4vw,20px)] font-medium uppercase leading-tight">Cómo<br />funciona</span>
            <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] uppercase tracking-[.2em] opacity-85">Ver los pasos <Diagonal className="h-2.5 w-2.5" /></span>
          </a>
        </div>
      </section></Sec>

      <Sec id="presentacion" c={c}>{/* La frase central como en Orthosense (sistema/221): un diente que flota entre dos titulares de pesos mezclados,
           los números de Google a la izquierda y dos notas chicas. La idea de Sonrisa: te explicamos todo y tu plan va por escrito. */}
      <section className="mx-auto max-w-[1360px] px-5 py-20 md:px-10 md:py-28">
        <div className="flex justify-between gap-8 text-[12px] leading-snug" style={{ color: k.texto }}>
          <p className="max-w-[26ch]">{c.rubro.charAt(0).toUpperCase() + c.rubro.slice(1)} en {c.ciudad}, con todo explicado antes de empezar</p>
          <p className="max-w-[26ch] text-right">{c.servicios.slice(0, 3).join(" · ")}</p>
        </div>
        <div className="relative mt-10 grid gap-10 lg:grid-cols-[140px_minmax(0,1fr)] lg:items-center">
          {c.estrellas ? (
            <div className="flex gap-8 lg:flex-col">
              <div><p style={grueso} className="text-[30px] leading-none">{nota(c.estrellas)}</p><p className="mt-1 flex items-center gap-1 text-[11px]" style={{ color: k.texto }}><Estrella className="h-3 w-3" color={k.acento} /> en Google</p><div className="mt-2 h-8 w-20 overflow-hidden rounded-full" style={{ background: k.suave }}><Img src={f(3)} alt="" /></div></div>
              <div><p style={grueso} className="text-[30px] leading-none">{c.resenas}+</p><p className="mt-1 text-[11px]" style={{ color: k.texto }}>pacientes opinaron</p><div className="mt-2 h-8 w-20 overflow-hidden rounded-full" style={{ background: k.suave }}><Img src={f(4)} alt="" /></div></div>
            </div>
          ) : <span />}
          <div data-rev className={`relative ${grupoDe(c.rubro) === "odontologia" ? "min-h-[360px] md:min-h-[440px]" : ""}`}>
            {/* El diente solo en odontología (sistema/252): Sonrisa también le toca a médicos y pediatras. */}
            {grupoDe(c.rubro) === "odontologia" && <Diente className="so-diente pointer-events-none absolute left-1/2 top-1/2 h-[min(78vw,420px)] w-auto -translate-x-1/2 -translate-y-1/2" tono={k.bloque} />}
            <p className="relative text-[clamp(30px,4.4vw,64px)] uppercase leading-[1]"><span style={fino}>Te explicamos </span><span style={grueso}>todo</span><br /><span style={grueso}>antes de empezar</span></p>
            <p className={`relative ${grupoDe(c.rubro) === "odontologia" ? "mt-[clamp(120px,16vw,200px)]" : "mt-[clamp(48px,7vw,96px)]"} text-right text-[clamp(30px,4.4vw,64px)] uppercase leading-[1]`}><span style={fino}>Tu plan </span><span style={grueso}>por escrito</span><br /><span style={grueso}>sin sorpresas +</span></p>
            <div className="relative mt-8 flex flex-wrap justify-between gap-6 text-[12px] leading-snug" style={{ color: k.texto }}>
              <p className="max-w-[34ch]">{t.proceso[1]?.[1] ?? c.bajada}</p>
              <p className="max-w-[24ch] text-right uppercase tracking-[.08em]">{c.nombre}</p>
            </div>
          </div>
        </div>
      </section></Sec>

      <Sec id="servicios" c={c}>{/* Tratamientos (sistema/222): ya no un carril de tarjetas iguales. A la izquierda una foto grande que se queda
           quieta y cambia según el tratamiento que señalas; a la derecha la lista, con su detalle y su botón. En el celular,
           cada fila lleva su foto chica. */}
      <section id="tratamientos" className="so-trat mx-auto max-w-[1360px] px-5 py-16 md:px-10 md:py-24">
        <style>{c.servicios.map((_, i) => `.so-trat:has([data-i="${i}"]:hover) [data-f="${i}"] { opacity: 1; }`).join(" ") + ` .so-trat:has([data-i]:hover) [data-f="0"]:not(:hover) { opacity: 0; } .so-trat:has([data-i="0"]:hover) [data-f="0"] { opacity: 1; }`}</style>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 data-rev style={grueso} className="text-[clamp(34px,3.6vw,52px)] uppercase leading-[1.02]"><span style={fino}>Nuestros </span>tratamientos</h2>
          <button type="button" data-demo className={pill} style={{ boxShadow: `inset 0 0 0 1px ${k.linea}` }}>Consulta de valoración {flecha}</button>
        </div>
        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
          <div className="hidden lg:block">
            <div className={`${tarjeta} sticky top-28 aspect-[4/5]`} style={{ background: k.suave }}>
              {c.servicios.map((s, i) => <div key={s} data-f={i} className="absolute inset-0 transition-opacity duration-700" style={{ opacity: i === 0 ? 1 : 0 }}><Img src={f(i + 3)} alt={s} /></div>)}
            </div>
          </div>
          <div style={{ borderTop: `1px solid ${k.linea}` }}>
            {c.servicios.map((s, i) => (
              <article key={s} data-i={i} data-rev className="group grid grid-cols-[64px_minmax(0,1fr)] gap-x-5 gap-y-3 py-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:py-9" style={{ borderBottom: `1px solid ${k.linea}`, ["--d" as string]: `${i * 0.05}s` } as CSSProperties}>
                <div className="row-span-2 h-16 w-16 overflow-hidden rounded-[16px] lg:hidden" style={{ background: k.suave }}><Img src={f(i + 3)} alt="" /></div>
                <h3 style={grueso} className="text-[clamp(22px,2.2vw,32px)] leading-[1.05] transition-transform duration-500 lg:group-hover:translate-x-2">{s}</h3>
                <div className="flex flex-col gap-4 lg:col-span-2 lg:flex-row lg:items-end lg:justify-between">
                  {c.detalles[i] ? <p className="max-w-[48ch] text-[15px] leading-relaxed" style={{ color: k.texto }}>{c.detalles[i]}</p> : <span />}
                  <button type="button" data-demo data-mensaje={`Hola ${c.nombre}, quisiera una cita para: ${s}.`} className={`${pill} min-h-10 shrink-0 self-start text-[13px]`} style={{ background: k.suave, color: k.tinta }}>Agendar {flecha}</button>
                </div>
              </article>
            ))}
          </div>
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
