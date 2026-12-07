// Plantilla «Pausa» (sistema/213), para yoga, pilates y estudios de movimiento. Fresca y ordenada como Momentus: fondo gris
// muy claro, titular centrado, tarjetas redondeadas y un solo color vivo (lima) en la tarjeta que invita a probar; un momento
// grande como Tenista: el titular enorme detrás de una foto inclinada. Albert Sans. Fotos de una misma sesión de pilates
// (Roxana Popovici). Lo propio: «Encuentra tu clase» propone la clase según lo que se busca.
import "@fontsource-variable/albert-sans/wght.css";
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { acentoDe } from "@anonymo/pipeline/src/prospectos/paleta.ts";
import { Orden, Sec } from "./Sec";
import { MapaFondo } from "./MapaFondo";
import type { Paleta } from "../estilos";
import { nota } from "../Cielo";
import { textosDe, mapaInsertado } from "./textos";
import { Movimiento } from "./Movimiento";
import { Magia } from "./Magia";
import { Vivo } from "./Vivo";
import { Extras, type EstiloExtras } from "./Extras";
import { Equipo } from "./Equipo";
import { TuClase } from "./TuClase";
import { bloqueDe } from "./bloques";

const sans: CSSProperties = { fontFamily: "'Albert Sans Variable', 'Helvetica Neue', Arial, sans-serif" };
const titulo: CSSProperties = { ...sans, fontWeight: 450, letterSpacing: "-0.035em" };
const grande: CSSProperties = { ...sans, fontWeight: 500, letterSpacing: "-0.06em" };

function Img({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={alt} data-foto loading="lazy" className={`h-full w-full object-cover ${className}`} /> : <div className={`h-full w-full ${className}`} style={{ background: "linear-gradient(160deg, var(--m-cielo-0), var(--m-cielo-1))" }} />;
}

/** La flor de cuatro pétalos de la marca (como la de Momentus): en el logo y, grande y blanca, en la tarjeta de color. */
function Flor({ className = "", color = "currentColor" }: { className?: string; color?: string }) {
  return <svg aria-hidden viewBox="0 0 100 100" className={className}><g fill={color}><ellipse cx="50" cy="26" rx="15" ry="24" /><ellipse cx="50" cy="74" rx="15" ry="24" /><ellipse cx="26" cy="50" rx="24" ry="15" /><ellipse cx="74" cy="50" rx="24" ry="15" /></g></svg>;
}

export function Pausa({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  // Su color de acento (sistema/216): el elegido o una variación del principal. De `c.paleta`: `k` son variables CSS.
  const ac = acentoDe(c.paleta, c.color2);
  const t = textosDe(c);
  const f = (i: number) => fotos.length ? fotos[i % fotos.length] : undefined;
  const persona = c.secciones?.ocultas?.includes("equipo") ? undefined : bloqueDe(c, "equipo").filas.find((x) => x[0]?.trim());
  // El texto grande detrás de la foto es su nombre y su ciudad, no otra vez el titular (sistema/215).
  const [m1, m2] = [c.ciudad ? `En ${c.ciudad}` : "Bienvenida", c.nombre];
  const boton = "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-[14px] font-medium transition-[transform,opacity] duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
  const tarjeta = "overflow-hidden rounded-[20px] md:rounded-[24px]";
  const ex: EstiloExtras = { titulo, nombre: { ...sans, fontWeight: 500, letterSpacing: "-0.03em" }, etiqueta: { ...sans, fontWeight: 500 }, radio: 20, tarjeta: { fondo: "#FFFFFF", texto: k.tinta }, destacada: { fondo: k.acento, texto: k.sobreAcento }, boton, botonEstilo: { background: k.tinta, color: k.fondo }, ancho: "mx-auto max-w-[1200px] px-5 md:px-10" };
  return (
    <div style={{ ...sans, background: k.fondo, color: k.tinta, ["--m-fuente-titulo" as string]: "'Albert Sans Variable', Arial, sans-serif", ["--m-peso-titulo" as string]: 450, ["--m-estilo-titulo" as string]: "normal" } as CSSProperties} className="pa min-h-screen overflow-x-clip antialiased">
      <Movimiento />
      <Magia />
      <style>{`
        [data-muestra]:has([data-saludo]) { --entrada: 2.7s; }
        /* Una misma sesión: luz suave y fría, poco contraste, como Momentus. */
        .pa img[data-foto] { filter: saturate(.82) contrast(.96) brightness(1.04); }
        @keyframes pa-sube { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
        @keyframes pa-flor { to { rotate: 360deg; } }
        .pa-sube { animation: pa-sube 1s cubic-bezier(.16,1,.3,1) both; }
        .pa-flor { animation: pa-flor 40s linear infinite; }
        [data-mov] .pa [data-rev]:not([data-visto]) { opacity: 0; transform: translateY(24px); }
        .pa [data-rev] { transition: opacity 1s cubic-bezier(.16,1,.3,1), transform 1s cubic-bezier(.16,1,.3,1); transition-delay: var(--d, 0s); }
        .pa details summary { list-style: none; cursor: pointer; } .pa details summary::-webkit-details-marker { display: none; }
        .pa details .pa-mas { transition: transform .4s ease; } .pa details[open] .pa-mas { transform: rotate(45deg); }
        .pa [data-cabecera][data-bajo="1"] { background: color-mix(in srgb, var(--m-fondo) 88%, transparent); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); }
        @media (prefers-reduced-motion: reduce) { .pa-sube, .pa-flor { animation: none; } }
      `}</style>

      <header data-cabecera className="sticky top-0 z-30 transition-[background] duration-500">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 md:h-20 md:px-10">
          <a href="#inicio" className="flex min-w-0 items-center gap-2.5"><Flor className="h-6 w-6 shrink-0" color={ac.vivoTexto} /><span className="truncate text-[19px] font-medium tracking-[-0.03em]">{c.nombre}</span></a>
          <nav className="hidden items-center gap-8 text-[14px] lg:flex" style={{ color: k.texto }}><a href="#clases">Clases</a><a href="#clase">Tu clase</a><a href="#preguntas">Preguntas</a><a href="#visitanos">Visítanos</a></nav>
          <button type="button" data-demo className={`${boton} min-h-10 text-[13px]`} style={{ background: k.tinta, color: k.fondo }}>Reservar</button>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada (sistema/217): el titular grande a la izquierda con la reserva; a la derecha, la clase en una foto alta con quien la guía; la tarjeta de color invita a probar. */}
      <section id="inicio" className="mx-auto max-w-[1200px] px-4 pt-6 md:px-10 md:pt-10">
        <div className="grid gap-3 md:grid-cols-[1.05fr_1fr] md:gap-4">
          <div className="flex flex-col justify-between gap-10 py-4 md:py-8 md:pr-6">
            <div>
              <h1 style={titulo} className="pa-sube text-balance text-[clamp(46px,6.8vw,96px)] leading-[.98]">{t.promesa}</h1>
              <p className="pa-sube mt-6 max-w-[42ch] text-[16px] leading-relaxed" style={{ color: k.texto, animationDelay: "calc(var(--entrada, 0s) + .15s)" }}>{c.bajada}</p>
              <div className="pa-sube mt-7 flex flex-wrap gap-2" style={{ animationDelay: "calc(var(--entrada, 0s) + .3s)" }}>
                <button type="button" data-demo data-iman className={boton} style={{ background: k.tinta, color: k.fondo, outlineColor: k.tinta }}>Reservar clase de prueba</button>
                <a href="#clase" className={boton} style={{ background: k.suave }}>Encuentra tu clase</a>
              </div>
              <div className="pa-sube mt-4" style={{ animationDelay: "calc(var(--entrada, 0s) + .4s)" }}><Vivo c={c} abierto={k.tinta} className="text-[13px]" style={{ color: k.texto }} /></div>
            </div>
            <div className={`pa-sube ${tarjeta} relative flex flex-col gap-5 overflow-hidden p-6 md:flex-row md:items-end md:justify-between md:p-7`} style={{ background: k.acento, color: k.sobreAcento, animationDelay: "calc(var(--entrada, 0s) + .55s)" }}>
              <div className="relative z-10">
                <p style={titulo} className="text-[26px] leading-[1.05]">Tu primera clase</p>
                <p className="mt-2 max-w-[34ch] text-[14px] leading-relaxed opacity-80">{t.proceso[0]?.[1] ?? "Vienes, conoces el estudio y a tu profe."}{c.estrellas ? ` ${nota(c.estrellas)} en Google, ${c.resenas} opiniones.` : ""}</p>
              </div>
              <button type="button" data-demo data-mensaje={`Hola ${c.nombre}, quisiera reservar una clase de prueba.`} className={`${boton} relative z-10 shrink-0 self-start md:self-auto`} style={{ background: k.tinta, color: k.fondo }}>Reservar</button>
              <Flor className="pa-flor pointer-events-none absolute -bottom-14 -right-12 h-44 w-44 opacity-80" color={k.fondo} />
            </div>
          </div>
          <div data-toque className={`pa-sube ${tarjeta} relative aspect-[4/5] md:aspect-auto md:min-h-[640px]`} style={{ background: k.suave, animationDelay: "calc(var(--entrada, 0s) + .25s)" }}>
            <Img src={f(0)} alt={`Clase en ${c.nombre}`} />
            {persona ? <span className="absolute bottom-4 left-4 flex items-center gap-3 rounded-full py-2 pl-2 pr-4 text-[12px] leading-tight text-white" style={{ background: "rgba(20,20,20,.34)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}><span className="grid h-8 w-8 place-items-center rounded-full" style={{ background: ac.vivo }}><Flor className="h-4 w-4" color={ac.sobreVivo} /></span><span><span className="block font-semibold">{persona[0]}</span>{persona[1]}</span></span> : null}
          </div>
        </div>
      </section></Sec>

      <Sec id="presentacion" c={c}>{/* El momento grande: el titular enorme detrás de una foto inclinada, con quien guía (como Tenista). */}
      <section className="mx-auto max-w-[1200px] px-4 py-20 md:px-10 md:py-28">
        <div className="relative">
          <p aria-hidden style={grande} className="select-none text-center text-[clamp(52px,11vw,150px)] leading-[.92]">
            <span className="block" style={{ color: k.texto, opacity: 0.4 }}>{m1.replace(/\.$/, "")}</span>
            <span className="block">{m2.replace(/\.$/, "")}</span>
          </p>
          <div data-rev className="absolute inset-0 grid place-items-center">
            <div className="relative aspect-[3/4] w-[38%] max-w-[300px] overflow-hidden shadow-[0_30px_60px_-20px_rgba(0,0,0,.35)]" style={{ rotate: "-7deg", background: k.suave, borderRadius: "28px 28px 28px 80px" }}>
              <Img src={f(2)} alt={persona?.[0] ?? c.nombre} />
              {persona ? <span className="absolute bottom-3 left-3 right-3 rounded-[10px] px-3 py-2 text-[11px] leading-tight text-white md:text-[12px]" style={{ background: "rgba(20,20,20,.32)", backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)" }}><span className="block font-semibold">{persona[0]}</span>{persona[1]}</span> : null}
            </div>
          </div>
        </div>
        <p className="mx-auto mt-14 max-w-[52ch] text-center text-[16px] leading-relaxed" style={{ color: k.texto }}>{t.intro}</p>
      </section></Sec>

      <Sec id="servicios" c={c}>{/* Las clases: tarjetas grandes, la primera teñida, con su ícono redondo y la flor de fondo. */}
      <section id="clases" className="mx-auto max-w-[1200px] px-4 py-12 md:px-10 md:py-20">
        <div className="text-center">
          <h2 data-rev style={titulo} className="text-[clamp(36px,4vw,56px)] leading-[1]">Nuestras clases</h2>
          <p className="mx-auto mt-3 max-w-[48ch] text-[15px]" style={{ color: k.texto }}>Para empezar desde cero o para ir más lejos. Grupos chicos.</p>
        </div>
        <div className="mt-10 grid gap-3 md:grid-cols-2 md:gap-4">
          {c.servicios.map((s, i) => (
            <article key={s} data-rev className={`${tarjeta} relative flex min-h-[260px] flex-col justify-between p-6 md:min-h-[300px] md:p-8`} style={{ background: i === 0 ? k.suave : "#FFFFFF", ["--d" as string]: `${(i % 2) * 0.08}s` } as CSSProperties}>
              <div className="relative">
                {/* Cada clase con su foto (sistema/217: el Jurado veía cuatro tarjetas iguales con el mismo ícono). */}
                <div className="relative aspect-[16/10] overflow-hidden rounded-[16px]" style={{ background: k.suave }}><Img src={f(i + 3)} alt={s} /></div>
                <h3 className="mt-5 flex items-center gap-2.5 text-[22px] font-medium tracking-[-0.02em]"><Flor className="h-4 w-4 shrink-0" color={i === 0 ? k.tinta : ac.vivoTexto} />{s}</h3>
              </div>
              <div className="relative">
                {c.detalles[i] ? <p className="max-w-[44ch] text-[14px] leading-relaxed" style={{ color: k.texto }}>{c.detalles[i]}</p> : null}
                <button type="button" data-demo data-mensaje={`Hola ${c.nombre}, quisiera reservar: ${s}.`} className="mt-4 text-[14px] font-medium underline decoration-1 underline-offset-4">Reservar {s.toLowerCase()}</button>
              </div>
            </article>
          ))}
        </div>
      </section></Sec>

      <Sec id="clase" c={c}>{/* Encuentra tu clase (sistema/211). */}
      <TuClase negocio={c.nombre} bloque={bloqueDe(c, "clase")} titulo={titulo} mono={{ ...sans, fontWeight: 500 }} boton={{ className: boton, style: { background: k.tinta, color: k.fondo } }} /></Sec>

      <Sec id="rubro" grupo c={c}>{/* Lo propio de su rubro: horario de la semana y planes. */}
      <Extras c={c} k={k} fotos={fotos} e={ex} /></Sec>

      <Sec id="pasos" c={c}>{/* Cómo empezar, en tres tarjetas; la primera, oscura. */}
      <section className="mx-auto max-w-[1200px] px-4 py-12 md:px-10 md:py-20">
        <h2 data-rev style={titulo} className="text-center text-[clamp(36px,4vw,56px)] leading-[1]">Cómo empezar</h2>
        <ol className={`mt-10 grid gap-3 md:gap-4 ${t.proceso.length > 3 ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
          {t.proceso.map(([a, b], i) => (
            <li key={a} data-rev className={`${tarjeta} flex min-h-[220px] flex-col justify-between p-6 md:p-7`} style={{ background: i === 0 ? k.tinta : "#FFFFFF", color: i === 0 ? k.fondo : k.tinta, ["--d" as string]: `${i * 0.1}s` } as CSSProperties}>
              <span className="text-[13px] opacity-70">Paso {i + 1}</span>
              <div>
                <p style={titulo} className="text-[26px] leading-tight">{a}</p>
                <p className="mt-2 text-[14px] leading-relaxed opacity-75">{b}</p>
              </div>
            </li>
          ))}
        </ol>
      </section></Sec>

      <Sec id="equipo" c={c}><Equipo c={c} k={k} e={ex} /></Sec>

      <Sec id="galeria" c={c}>{/* Galería (sistema/214): tres fotos del lugar, la primera más ancha; aquí van las que sube el negocio. */}
      {fotos.length > 7 && (
        <section className="mx-auto grid max-w-[1200px] gap-3 px-4 py-10 md:grid-cols-[1.4fr_1fr_1fr] md:gap-4 md:px-10">
          {[6, 7, 8].map((n, i) => <div key={n} data-rev className="rounded-[20px] relative aspect-[4/3] overflow-hidden md:aspect-auto md:h-[360px]" style={{ background: k.suave, ["--d" as string]: `${i * 0.08}s` } as CSSProperties}><Img src={f(n)} alt={c.nombre} /></div>)}
        </section>
      )}</Sec>

      <Sec id="preguntas" c={c}>{/* Preguntas. */}
      <section id="preguntas" className="mx-auto max-w-[860px] px-5 py-12 md:px-10 md:py-20">
        <h2 data-rev style={titulo} className="text-center text-[clamp(36px,4vw,56px)] leading-[1]">Preguntas</h2>
        <div className="mt-10 grid gap-2">
          {t.preguntas.map(([q, a]) => (
            <details key={q} data-rev className="rounded-[16px] px-5" style={{ background: "#FFFFFF" }}>
              <summary className="flex items-center justify-between gap-6 py-5">
                <span className="text-[17px] font-medium">{q}</span>
                <span className="pa-mas grid h-8 w-8 shrink-0 place-items-center rounded-full text-[18px]" style={{ background: k.fondo }} aria-hidden>+</span>
              </summary>
              <p className="max-w-[56ch] pb-5 text-[15px] leading-relaxed" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Visítanos: tarjeta blanca con dirección y horario, y el mapa en otra. */}
      <section id="visitanos" className="mx-auto grid max-w-[1200px] gap-3 px-4 md:px-10 lg:grid-cols-[1fr_1.3fr] lg:gap-4">
        <div className={`${tarjeta} flex flex-col justify-between gap-8 p-6 md:p-10`} style={{ background: "#FFFFFF" }}>
          <div>
            <p style={titulo} className="text-[30px] leading-tight">{c.direccion || c.ciudad}</p>
            <div className="mt-3"><Vivo c={c} abierto={k.tinta} className="text-[14px]" style={{ color: k.texto }} /></div>
          </div>
          <dl>{c.horario.map(([d, h]) => <div key={d} className="flex justify-between gap-4 py-3 text-[14px]" style={{ borderTop: `1px solid ${k.linea}` }}><dt style={{ color: k.texto }}>{d}</dt><dd className="text-right">{h}</dd></div>)}</dl>
          <div className="flex flex-wrap gap-2">
            <button type="button" data-demo className={boton} style={{ background: k.tinta, color: k.fondo }}>Escribir por WhatsApp</button>
            {c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer" className={boton} style={{ background: k.fondo }}>Abrir en Maps</a> : null}
          </div>
        </div>
        <div className={`${tarjeta} relative min-h-[360px]`} style={{ background: k.suave }}>
          <MapaFondo c={c} k={k} />
          <iframe title={`Mapa de ${c.nombre}`} src={mapaInsertado(c)} loading="lazy" className="absolute inset-0 h-full w-full border-0" style={{ filter: "grayscale(1) contrast(.92)" }} />
        </div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre: la tarjeta de color con la flor grande y una acción. */}
      <section className="mx-auto max-w-[1200px] px-4 pb-36 pt-12 md:px-10 md:pb-40">
        <div className={`${tarjeta} relative overflow-hidden px-6 py-16 text-center md:py-24`} style={{ background: k.acento, color: k.sobreAcento }}>
          <Flor className="pa-flor pointer-events-none absolute -left-16 -top-16 h-64 w-64" color={k.fondo} />
          <p data-rev style={titulo} className="relative mx-auto max-w-[16ch] text-[clamp(38px,5.4vw,72px)] leading-[1]">{t.cierre}</p>
          <button type="button" data-demo data-iman className={`${boton} relative mt-8`} style={{ background: k.tinta, color: k.fondo }}>Reservar por WhatsApp</button>
          <p className="relative mt-10 text-[12px] opacity-70">© {new Date().getFullYear()} {c.nombre} · {c.ciudad}</p>
        </div>
      </section></Sec>
      </Orden>
    </div>
  );
}
