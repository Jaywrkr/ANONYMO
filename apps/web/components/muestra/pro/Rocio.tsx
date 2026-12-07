// Plantilla «Rocío» (sistema/210), para estética, spa y faciales. Una marca de cuidado de la piel, no una clínica: todo en el
// color del negocio, del más claro al más hondo (como Deon Libra u OOMA); el nombre enorme en una serif finísima (Italiana)
// sobre la piel en primer plano (como Her Glow); los tratamientos en una franja de cuatro fotos con líneas finas y etiquetas
// chicas (como Mineral). Jost para leer. Lo que la hace memorable: «¿Cómo está tu piel hoy?» propone el tratamiento.
import "@fontsource/italiana/400.css";
import "@fontsource-variable/jost/wght.css";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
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
import { PielHoy } from "./PielHoy";
import { bloqueDe } from "./bloques";

const jost: CSSProperties = { fontFamily: "'Jost Variable', 'Helvetica Neue', Arial, sans-serif" };
const cursiva: CSSProperties = { fontFamily: "'Cormorant Garamond Variable', Georgia, serif", fontStyle: "italic", fontWeight: 400 };
const fina: CSSProperties = { fontFamily: "'Italiana', 'Didot', Georgia, serif", fontWeight: 400, letterSpacing: "-0.01em" };

function Img({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={alt} data-foto loading="lazy" className={`h-full w-full object-cover ${className}`} /> : <div className={`h-full w-full ${className}`} style={{ background: "linear-gradient(160deg, var(--m-cielo-0), var(--m-cielo-1))" }} />;
}

export function Rocio({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  // Su color de acento (sistema/216): el elegido o una variación del principal. De `c.paleta`: `k` son variables CSS.
  const ac = acentoDe(c.paleta, c.color2);
  const t = textosDe(c);
  const f = (i: number) => fotos.length ? fotos[i % fotos.length] : undefined;
  // La promesa en dos tonos: la primera parte recta y el resto en cursiva, como «Actually, you can / have it all».
  const corte = t.promesa.indexOf(",");
  const [p1, p2] = corte > 0 ? [t.promesa.slice(0, corte + 1), t.promesa.slice(corte + 1).trim()] : [t.promesa, ""];
  const boton = "inline-flex min-h-12 items-center justify-center px-7 text-[14px] font-medium tracking-[.02em] transition-[opacity,transform] duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
  const linea = `1px solid ${k.linea}`;
  const ex: EstiloExtras = { titulo: fina, nombre: fina, etiqueta: { ...jost, fontWeight: 500 }, radio: 0, tarjeta: { fondo: k.suave, texto: k.tinta }, destacada: { fondo: k.bloque, texto: k.sobreBloque }, boton, botonEstilo: { background: k.tinta, color: k.fondo }, ancho: "mx-auto max-w-[1440px] px-5 md:px-12" };
  // Cuadrícula de tratamientos: texto y foto alternados como Retreat (T T F / F T F), completando filas de tres con fotos.
  const celdas: ({ tipo: "texto"; s: string; d?: string } | { tipo: "foto"; foto: number })[] = [];
  { let n = 0, fo = 1; const patron = "TTFFTF"; for (let i = 0; n < c.servicios.length || celdas.length % 3; i++) { if (patron[i % 6] === "T" && n < c.servicios.length) { celdas.push({ tipo: "texto", s: c.servicios[n]!, d: c.detalles[n] }); n++; } else celdas.push({ tipo: "foto", foto: fo++ }); if (i > 40) break; } }
  return (
    <div style={{ ...jost, background: k.fondo, color: k.tinta, ["--m-fuente-titulo" as string]: "'Italiana', Georgia, serif", ["--m-peso-titulo" as string]: 400, ["--m-estilo-titulo" as string]: "normal" } as CSSProperties} className="ro min-h-screen overflow-x-clip antialiased">
      <Movimiento />
      <Magia />
      <style>{`
        [data-muestra]:has([data-saludo]) { --entrada: 2.7s; }
        /* Un solo tono para todas las fotos: cálidas, poco contraste y un velo del color de la marca, como una misma sesión. */
        .ro img[data-foto] { filter: sepia(.18) saturate(.8) contrast(.96) brightness(1.02); }
        .ro div:has(> img[data-foto]):not(.absolute) { position: relative; }
        .ro div:has(> img[data-foto])::after { content: ""; position: absolute; inset: 0; pointer-events: none; mix-blend-mode: multiply; background: color-mix(in srgb, var(--m-cielo-0) 38%, transparent); }
        @keyframes ro-sube { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
        @keyframes ro-nombre { from { opacity: 0; letter-spacing: .08em; filter: blur(8px); } to { opacity: 1; letter-spacing: -0.01em; filter: none; } }
        @keyframes ro-acerca { from { transform: scale(1.08); } to { transform: scale(1); } }
        .ro-sube { animation: ro-sube 1.1s cubic-bezier(.16,1,.3,1) both; }
        .ro-nombre { animation: ro-nombre 1.8s cubic-bezier(.16,1,.3,1) calc(var(--entrada, 0s) + .2s) both; }
        .ro-acerca { animation: ro-acerca 2.6s cubic-bezier(.16,1,.3,1) var(--entrada, 0s) both; }
        [data-mov] .ro [data-rev]:not([data-visto]) { opacity: 0; transform: translateY(22px); }
        .ro [data-rev] { transition: opacity 1s cubic-bezier(.16,1,.3,1), transform 1s cubic-bezier(.16,1,.3,1); transition-delay: var(--d, 0s); }
        .ro-celda img[data-foto] { transition: transform 1.4s cubic-bezier(.16,1,.3,1); }
        .ro-celda:hover img[data-foto] { transform: scale(1.04); }
        .ro details summary { list-style: none; cursor: pointer; } .ro details summary::-webkit-details-marker { display: none; }
        .ro details .ro-mas { transition: transform .4s ease; } .ro details[open] .ro-mas { transform: rotate(45deg); }
        .ro [data-cabecera][data-bajo="1"] { background: color-mix(in srgb, var(--m-fondo) 88%, transparent); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); }
        @media (prefers-reduced-motion: reduce) { .ro-sube, .ro-nombre, .ro-acerca { animation: none; } }
      `}</style>

      {/* Una cinta fina con lo de hoy, como el aviso de una marca. */}
      <p className="px-4 py-2 text-center text-[12px] tracking-[.04em]" style={c.color2 ? { background: ac.vivo, color: ac.sobreVivo } : { background: k.bloque, color: k.sobreBloque }}>{c.horarioReal ? `${c.hoy === "Cerrado" ? "Hoy cerrado" : `Hoy ${c.hoy}`} · ` : ""}{c.direccion || c.ciudad}</p>
      <header data-cabecera className="sticky top-0 z-30 transition-[background] duration-500">
        <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 md:h-20 md:px-12">
          <nav className="hidden items-center gap-7 text-[14px] lg:flex" style={{ color: k.texto }}><a href="#tratamientos">Tratamientos</a><a href="#piel">Tu piel</a><a href="#visitanos">Visítanos</a></nav>
          <a href="#inicio" style={fina} className="col-start-2 truncate text-center text-[24px] leading-none md:text-[30px]">{c.nombre}</a>
          <div className="col-start-3 flex justify-end"><button type="button" data-demo className={`${boton} min-h-10 px-5 text-[13px]`} style={{ background: k.tinta, color: k.fondo }}>Reservar</button></div>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada (sistema/218): «con tiempo y sin prisa» hecho página. A la izquierda la promesa en dos tonos y la
           reserva; a la derecha tu visita en tres fotos escalonadas, unidas por una línea fina, cada una con su paso. Ya no es el
           nombre enorme sobre la cara. */}
      <section id="inicio" className="px-3 md:px-6">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-2 pb-12 pt-8 md:px-6 md:pb-20 md:pt-12 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] lg:gap-16" style={{ borderBottom: linea }}>
          <div className="flex flex-col justify-center">
            <p style={fina} className="ro-sube text-[clamp(22px,2vw,30px)] italic" >{c.nombre}</p>
            <h1 style={fina} className="ro-sube mt-5 text-balance text-[clamp(44px,5.6vw,92px)] leading-[.98]" >{p1}{p2 ? <> <span className="italic" style={{ color: ac.vivoTexto }}>{p2}</span></> : null}</h1>
            <p className="ro-sube mt-6 max-w-[44ch] text-[17px] leading-relaxed" style={{ color: k.texto, animationDelay: "calc(var(--entrada, 0s) + .4s)" }}>{c.bajada}</p>
            <div className="ro-sube mt-8 flex flex-wrap items-center gap-5" style={{ animationDelay: "calc(var(--entrada, 0s) + .55s)" }}>
              <button type="button" data-demo data-iman className={boton} style={{ background: k.tinta, color: k.fondo, outlineColor: k.tinta }}>Reservar por WhatsApp</button>
              <Vivo c={c} abierto={k.acento} className="text-[13px]" style={{ color: k.texto }} />
            </div>
            {c.estrellas ? <p className="ro-sube mt-8 text-[13px]" style={{ color: k.texto, animationDelay: "calc(var(--entrada, 0s) + .7s)" }}><span style={fina} className="text-[22px]" >{nota(c.estrellas)}</span> · {c.resenas} reseñas en Google</p> : null}
          </div>
          <div data-toque className="relative grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-3 md:gap-5">
            <svg aria-hidden className="ro-hilo pointer-events-none absolute inset-0 z-10 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M28 8 C 30 40, 74 30, 72 52 S 30 72, 34 94" fill="none" stroke={k.tinta} strokeOpacity=".35" strokeWidth=".25" vectorEffect="non-scaling-stroke" strokeDasharray="2 3" /></svg>
            {t.proceso.slice(0, 3).map(([a], i) => {
              const marco = i === 0 ? "row-span-2 min-h-[320px]" : "aspect-[4/5]";
              return (
                <figure key={a} className={`ro-sube relative ${marco} ${i === 2 ? "col-start-2" : ""}`} style={{ animationDelay: `calc(var(--entrada, 0s) + ${0.2 + i * 0.18}s)` }}>
                  <div className="absolute inset-0 overflow-hidden" style={{ background: k.suave }}><Img src={f(i === 0 ? 0 : i + 1)} alt={a} className={i === 0 ? "ro-acerca" : ""} /></div>
                  <figcaption className="absolute bottom-3 left-3 z-20 flex max-w-[calc(100%-24px)] items-baseline gap-2 px-3 py-1.5 text-[13px] leading-tight" style={{ background: k.fondo, color: k.tinta }}><span style={fina} className="text-[18px] italic">{String(i + 1).padStart(2, "0")}</span>{a}</figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      </section></Sec>

      <Sec id="servicios" c={c}>{/* Tratamientos en una cuadrícula de texto y fotos con líneas finas, como Retreat: el nombre en cursiva
           y su detalle centrado; las fotos, de la misma sesión. Tocar un tratamiento arma el mensaje (sistema/213). */}
      <section id="tratamientos" className="px-3 md:px-6">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 md:grid-cols-3" style={{ borderLeft: linea, borderTop: linea }}>
          {celdas.map((x, i) => x.tipo === "texto" ? (
            <button key={`t${i}`} type="button" data-demo data-mensaje={`Hola ${c.nombre}, quisiera reservar: ${x.s}.`} data-rev className="flex aspect-square flex-col items-center justify-center gap-4 p-5 text-center transition-colors duration-500 hover:bg-[color-mix(in_srgb,var(--m-suave)_60%,transparent)] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 md:p-10" style={{ borderRight: linea, borderBottom: linea, background: k.fondo }}>
              <span style={cursiva} className="text-[clamp(30px,3.6vw,56px)] leading-[1]">{x.s}</span>
              {x.d ? <span className="max-w-[26ch] text-[13px] leading-relaxed md:text-[14px]" style={{ color: k.texto }}>{x.d}</span> : null}
              <span className="text-[12px] tracking-[.04em]" style={{ color: ac.vivoTexto }}>Reservar</span>
            </button>
          ) : (
            <div key={`f${i}`} data-rev className="ro-celda relative aspect-square overflow-hidden" style={{ borderRight: linea, borderBottom: linea, background: k.suave }}><Img src={f(x.foto)} alt={c.nombre} /></div>
          ))}
        </div>
      </section></Sec>

      <Sec id="presentacion" c={c}>{/* Cómo trabajamos: la frase grande con aire, y lo que les traen. */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 md:px-12 md:py-32">
        <p data-rev style={fina} className="mx-auto max-w-[22ch] text-center text-[clamp(34px,4.4vw,64px)] leading-[1.08]">{t.intro}</p>
        {t.motivos.length ? (
          <ul className="mx-auto mt-12 flex max-w-[900px] flex-wrap justify-center gap-x-6 gap-y-2 text-[15px]" style={{ color: k.texto }}>
            {t.motivos.map((m) => <li key={m}>{m}</li>)}
          </ul>
        ) : null}
      </section></Sec>

      <Sec id="piel" c={c}>{/* ¿Cómo está tu piel hoy? Propone el tratamiento y arma el mensaje (sistema/210). */}
      <PielHoy negocio={c.nombre} bloque={bloqueDe(c, "piel")} titulo={fina} boton={{ className: boton, style: { background: k.sobreBloque, color: k.bloque } }} /></Sec>

      <Sec id="rubro" grupo c={c}>{/* Lo propio de su rubro (sistema/135). */}
      <Extras c={c} k={k} fotos={fotos} e={ex} /></Sec>

      <Sec id="pasos" c={c}>{/* Tu visita como un programa, sobre el color hondo de la marca: el título en cursiva y una tabla con líneas finas. */}
      <section className="px-3 md:px-6">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-6 py-16 md:grid-cols-[1fr_1.3fr] md:px-14 md:py-24" style={{ background: k.bloque, color: k.sobreBloque }}>
          <h2 data-rev style={cursiva} className="text-center text-[clamp(52px,6vw,96px)] leading-[1]">Tu visita</h2>
          <div data-rev style={{ border: "1px solid color-mix(in srgb, var(--m-sobreBloque) 40%, transparent)" }}>
            <p className="py-5 text-center text-[18px] tracking-[.06em]" style={{ borderBottom: "1px solid color-mix(in srgb, var(--m-sobreBloque) 40%, transparent)" }}>Tu primera vez</p>
            {t.proceso.map(([a, b], i) => (
              <div key={a} className="grid grid-cols-[88px_1fr] md:grid-cols-[120px_1fr]" style={{ borderBottom: i < t.proceso.length - 1 ? "1px solid color-mix(in srgb, var(--m-sobreBloque) 40%, transparent)" : undefined }}>
                <p style={fina} className="grid place-items-center py-5 text-[22px]" >{["Uno", "Dos", "Tres", "Cuatro"][i] ?? i + 1}</p>
                <div className="px-5 py-5" style={{ borderLeft: "1px solid color-mix(in srgb, var(--m-sobreBloque) 40%, transparent)" }}>
                  <p className="text-[16px] font-medium">{a}</p>
                  <p className="mt-1 text-[14px] leading-relaxed opacity-80">{b}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section></Sec>

      <Sec id="equipo" c={c}><Equipo c={c} k={k} e={ex} /></Sec>

      <Sec id="galeria" c={c}>{/* Una foto grande y dos chicas, en el mismo tono. */}
      {fotos.length > 5 && (
        <section className="px-3 md:px-6">
          <div className="mx-auto grid max-w-[1440px] gap-3 md:grid-cols-[1.4fr_1fr] md:gap-4">
            <div data-rev className="aspect-[4/5] overflow-hidden md:aspect-auto md:min-h-[640px]"><Img src={f(5)} alt={c.nombre} /></div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-1 md:gap-4">
              <div data-rev className="aspect-square overflow-hidden md:aspect-auto"><Img src={f(6)} alt={c.nombre} /></div>
              <div data-rev className="aspect-square overflow-hidden md:aspect-auto"><Img src={f(7)} alt={c.nombre} /></div>
            </div>
          </div>
        </section>
      )}</Sec>

      <Sec id="preguntas" c={c}>{/* Preguntas. */}
      <section id="preguntas" className="mx-auto max-w-[960px] px-5 py-20 md:px-10 md:py-28">
        <h2 data-rev style={fina} className="text-center text-[clamp(40px,5vw,76px)] leading-[1]">Preguntas</h2>
        <div className="mt-12" style={{ borderTop: linea }}>
          {t.preguntas.map(([q, a]) => (
            <details key={q} data-rev style={{ borderBottom: linea }}>
              <summary className="flex items-center justify-between gap-6 py-6">
                <span className="text-[19px] md:text-[21px]">{q}</span>
                <span className="ro-mas text-[24px] font-light" aria-hidden>+</span>
              </summary>
              <p className="max-w-[56ch] pb-7 text-[16px] leading-relaxed" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Dónde estamos: dirección y horario a un lado, el mapa al otro, con líneas finas. */}
      <section id="visitanos" className="px-3 md:px-6">
        <div className="mx-auto grid max-w-[1440px] lg:grid-cols-[1fr_1.3fr]" style={{ border: linea }}>
          <div className="flex flex-col justify-between gap-10 p-7 md:p-12">
            <div>
              <p className="text-[13px]" style={{ color: k.texto }}>Visítanos</p>
              <p style={fina} className="mt-4 text-[clamp(32px,3.4vw,50px)] leading-[1.05]">{c.direccion || c.ciudad}</p>
            </div>
            <dl>
              {c.horario.map(([d, h]) => (
                <div key={d} className="flex justify-between gap-4 py-3.5 text-[15px]" style={{ borderTop: linea }}><dt style={{ color: k.texto }}>{d}</dt><dd className="text-right">{h}</dd></div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-3">
              <button type="button" data-demo className={boton} style={{ background: k.tinta, color: k.fondo }}>Escribir por WhatsApp</button>
              {c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer" className={boton} style={{ boxShadow: `inset 0 0 0 1px ${k.linea}` }}>Abrir en Maps</a> : null}
            </div>
          </div>
          <div className="relative min-h-[380px]" style={{ borderLeft: linea, background: k.suave }}>
            <MapaFondo c={c} k={k} />
            <iframe title={`Mapa de ${c.nombre}`} src={mapaInsertado(c)} loading="lazy" className="absolute inset-0 h-full w-full border-0" style={{ filter: "grayscale(1) sepia(.3) contrast(.92)" }} />
          </div>
        </div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre: el nombre otra vez, enorme, sobre el color más hondo de la marca. */}
      <section className="mt-16 px-3 pb-3 md:mt-24 md:px-6 md:pb-6">
        <div className="mx-auto max-w-[1440px] px-5 pb-40 pt-16 text-center md:pb-44 md:pt-24" style={{ background: k.bloque, color: k.sobreBloque }}>
          <p data-rev className="text-[15px] opacity-80">{t.cierre}</p>
          <p data-rev style={fina} className="mt-4 text-balance text-[clamp(64px,14vw,220px)] leading-[.86]">{c.nombre}</p>
          <button type="button" data-demo data-iman className={`${boton} mt-10`} style={{ background: k.sobreBloque, color: k.bloque }}>Reservar por WhatsApp</button>
          <p className="mt-14 text-[13px] opacity-70">© {new Date().getFullYear()} {c.nombre} · {c.ciudad}</p>
        </div>
      </section></Sec>
      </Orden>
    </div>
  );
}
