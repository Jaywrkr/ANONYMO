// Plantilla «Esmalte» (sistema/214), para odontología con cara de marca (ortodoncia invisible, estética dental). Como The
// Ordinary y el moodboard dental de Jay: blanco puro, el nombre en una grotesca gruesa al lado de una frase en serif con
// cursiva, gotas de foto entre las letras, y un mosaico editorial de fotos en duotono de color atrevido (amarillo, lila,
// verde). Figtree y Libre Caslon. Lo propio: el antes y después que se desliza y el recorrido paso a paso.
import "@fontsource-variable/figtree/wght.css";
import "@fontsource/libre-caslon-text/400.css";
import "@fontsource/libre-caslon-text/400-italic.css";
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { acentoDe, aHsl, hsl } from "@anonymo/pipeline/src/prospectos/paleta.ts";
import { Orden, Sec } from "./Sec";
import { MapaFondo } from "./MapaFondo";
import type { Paleta } from "../estilos";
import { Estrella, nota } from "../Cielo";
import { textosDe, mapaInsertado, grupoDe } from "./textos";
import { Movimiento } from "./Movimiento";
import { Magia } from "./Magia";
import { Vivo } from "./Vivo";
import { Extras, type EstiloExtras } from "./Extras";
import { Equipo } from "./Equipo";
import { AntesDespues } from "./AntesDespues";
import { Recorrido } from "./Recorrido";

const sans: CSSProperties = { fontFamily: "'Figtree Variable', 'Helvetica Neue', Arial, sans-serif" };
const grueso: CSSProperties = { ...sans, fontWeight: 700, letterSpacing: "-0.045em" };
const serif: CSSProperties = { fontFamily: "'Libre Caslon Text', Georgia, serif", fontWeight: 400, letterSpacing: "-0.01em" };
const DUO = ["#F2E85C", "#B9A6F2", "#9DB87A", "#F2B8C6", "#8FC1E8"];
/** Cuatro tonos claros del color de la marca y su acento, o los pasteles de siempre si la marca es gris. */
function tonosMosaico(p: { bloque: string; acento: string }, vivo: string): string[] {
  const conColor = [p.acento, p.bloque].find((x) => /^#[0-9a-f]{6}$/i.test(x) && aHsl(x)[1] > 0.15);
  if (!conColor) return DUO;
  const [h, sat] = aHsl(conColor);
  const s2 = Math.min(0.7, Math.max(0.35, sat));
  return [hsl(h, s2, 0.8), aHsl(vivo)[1] > 0.15 ? vivo : hsl((h + 30) % 360, s2, 0.78), hsl(h, s2 * 0.6, 0.86), hsl((h + 330) % 360, s2, 0.82)];
}

function Img({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={alt} data-foto loading="lazy" className={`h-full w-full object-cover ${className}`} /> : <div className={`h-full w-full ${className}`} style={{ background: "linear-gradient(160deg, var(--m-cielo-0), var(--m-cielo-1))" }} />;
}

export function Esmalte({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  // Su color de acento (sistema/216): el elegido o una variación del principal. De `c.paleta`: `k` son variables CSS.
  const ac = acentoDe(c.paleta, c.color2);
  // El duotono del mosaico (sistema/218): con color de marca, cuatro tonos de ese color; sin marca, los pasteles de siempre.
  const duo = tonosMosaico(c.paleta, ac.vivo);
  const t = textosDe(c);
  const f = (i: number) => fotos.length ? fotos[i % fotos.length] : undefined;
  // La frase de la derecha en tres líneas, la del medio en cursiva (como «Clinical Formulations / with / Integrity.»).
  const pal = t.promesa.replace(/\.$/, "").split(" ");
  const tercio = Math.max(1, Math.round(pal.length / 3));
  const [l1, l2, l3] = [pal.slice(0, tercio).join(" "), pal.slice(tercio, tercio * 2).join(" "), pal.slice(tercio * 2).join(" ")];
  const pill = "inline-flex min-h-11 items-center justify-center rounded-full px-6 text-[15px] font-semibold transition-[transform,opacity] duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
  const ex: EstiloExtras = { titulo: grueso, nombre: grueso, etiqueta: { ...sans, fontWeight: 500 }, radio: 4, tarjeta: { fondo: k.suave, texto: k.tinta }, destacada: { fondo: k.tinta, texto: k.fondo }, boton: pill, botonEstilo: { background: k.suave, color: k.tinta }, ancho: "mx-auto max-w-[1180px] px-5 md:px-10" };
  return (
    <div style={{ ...sans, background: k.fondo, color: k.tinta, ["--m-fuente-titulo" as string]: "'Figtree Variable', Arial, sans-serif", ["--m-peso-titulo" as string]: 700, ["--m-estilo-titulo" as string]: "normal" } as CSSProperties} className="es min-h-screen overflow-x-clip antialiased">
      <Movimiento />
      <Magia />
      <style>{`
        [data-muestra]:has([data-saludo]) { --entrada: 2.7s; }
        .es img[data-foto] { filter: contrast(1.04) brightness(1.03); }
        /* El mosaico editorial: cada foto en blanco y negro bajo un color atrevido, como el moodboard. */
        .es-duo img[data-foto] { filter: grayscale(1) contrast(1.15) brightness(1.05); mix-blend-mode: multiply; }
        @keyframes es-sube { from { opacity: 0; transform: translateY(26px); } to { opacity: 1; transform: none; } }
        @keyframes es-gota { from { opacity: 0; transform: scale(.6); } to { opacity: 1; transform: none; } }
        .es-sube { animation: es-sube 1s cubic-bezier(.16,1,.3,1) both; }
        .es-gota { animation: es-gota 1.2s cubic-bezier(.34,1.56,.64,1) both; }
        [data-mov] .es [data-rev]:not([data-visto]) { opacity: 0; transform: translateY(22px); }
        .es [data-rev] { transition: opacity 1s cubic-bezier(.16,1,.3,1), transform 1s cubic-bezier(.16,1,.3,1); transition-delay: var(--d, 0s); }
        .es details summary { list-style: none; cursor: pointer; } .es details summary::-webkit-details-marker { display: none; }
        .es details .es-mas { transition: transform .4s ease; } .es details[open] .es-mas { transform: rotate(45deg); }
        .es [data-cabecera][data-bajo="1"] { background: color-mix(in srgb, var(--m-fondo) 90%, transparent); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); }
        @media (prefers-reduced-motion: reduce) { .es-sube, .es-gota { animation: none; } }
      `}</style>

      <header data-cabecera className="sticky top-0 z-30 transition-[background] duration-500">
        <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between gap-4 px-5 md:h-20 md:px-10">
          <a href="#inicio" style={grueso} className="truncate text-[20px]">{c.nombre}</a>
          <button type="button" data-demo className={`${pill} min-h-10 text-[13px]`} style={{ background: ac.vivo, color: ac.sobreVivo }}>Agendar</button>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada: el nombre grueso, la frase en serif y gotas de foto entre las letras; debajo, la fila de tratamientos. */}
      <section id="inicio" className="mx-auto max-w-[1180px] px-5 pt-10 md:px-10 md:pt-16">
        <div className="relative grid items-center gap-8 md:grid-cols-[1.2fr_1fr] md:gap-4">
          <div className="relative">
            <h1 className="es-sube" style={{ ...grueso, animationDelay: "calc(var(--entrada, 0s) + .1s)" }}>
              <span className="block text-[clamp(30px,4vw,56px)] font-semibold leading-none" style={{ letterSpacing: "-0.03em" }}>{c.rubro.charAt(0).toUpperCase() + c.rubro.slice(1)}</span>
              <span className="block text-balance text-[clamp(54px,9vw,128px)] leading-[.9]">{c.nombre}.</span>
            </h1>
            <span data-toque className="es-gota absolute -top-4 right-[8%] block h-16 w-28 overflow-hidden rounded-[50%] shadow-[0_18px_30px_-12px_rgba(0,0,0,.3)] md:h-24 md:w-40" style={{ rotate: "-10deg", animationDelay: "calc(var(--entrada, 0s) + .6s)" }}><Img src={f(0)} alt="" /></span>
          </div>
          <div className="relative md:pl-8">
            <span className="es-gota absolute -left-6 top-[38%] hidden h-20 w-20 overflow-hidden rounded-full shadow-[0_18px_30px_-12px_rgba(0,0,0,.3)] md:block" style={{ animationDelay: "calc(var(--entrada, 0s) + .8s)" }}><Img src={f(1)} alt="" /></span>
            <p style={serif} className="es-sube text-[clamp(30px,3.6vw,50px)] leading-[1.12] md:pl-16" >
              <span className="block">{l1}</span>
              <span className="block pl-[18%] italic">{l2}</span>
              <span className="block pl-[18%]">{l3}.</span>
            </p>
            <div className="es-sube mt-6 md:pl-16" style={{ animationDelay: "calc(var(--entrada, 0s) + .5s)" }}><Vivo c={c} abierto={k.acento} className="text-[14px]" style={{ color: k.texto }} /></div>
          </div>
        </div>
        <nav aria-label="Tratamientos" className="es-sube mt-14 flex flex-wrap justify-between gap-x-8 gap-y-3 text-[15px] md:mt-20 md:text-[17px]" style={{ animationDelay: "calc(var(--entrada, 0s) + .7s)" }}>
          {c.servicios.map((s) => <a key={s} href="#tratamientos" className="transition-opacity hover:opacity-60">{s}</a>)}
        </nav>
      </section></Sec>

      <Sec id="presentacion" c={c}>{/* «Lo nuevo»: el titular y su texto a la izquierda, una foto grande y limpia a la derecha. */}
      <section className="mx-auto grid max-w-[1180px] items-center gap-8 px-5 py-14 md:grid-cols-[1fr_2fr] md:gap-0 md:px-10 md:py-20">
        <div className="md:pr-10">
          <h2 data-rev style={grueso} className="text-[clamp(36px,3.8vw,54px)] leading-[1]">Sin sorpresas.</h2>
          <p data-rev className="mt-6 max-w-[34ch] text-[17px] leading-relaxed" style={{ color: k.texto }}>{t.intro}</p>
          <button type="button" data-demo data-iman className={`${pill} mt-8`} style={{ background: ac.vivo, color: ac.sobreVivo, outlineColor: k.tinta }}>Agendar por WhatsApp</button>
        </div>
        <div data-rev className="relative aspect-[16/11] overflow-hidden" style={{ background: k.suave }}><Img src={f(2)} alt={c.nombre} /></div>
      </section></Sec>

      <Sec id="servicios" c={c}>{/* El mosaico editorial: fotos en duotono de color atrevido con el nombre del tratamiento encima. */}
      <section id="tratamientos" className="mx-auto max-w-[1180px] px-5 py-10 md:px-10">
        <div className={`grid grid-cols-2 gap-2 md:gap-3 ${c.servicios.length % 3 === 0 ? "md:grid-cols-3" : ""}`}>
          {c.servicios.map((s, i) => (
            <button key={s} type="button" data-demo data-mensaje={`Hola ${c.nombre}, quisiera una cita para: ${s}.`} data-rev
              className="es-duo group relative aspect-square overflow-hidden text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 md:aspect-[4/3]"
              style={{ background: duo[i % duo.length], ["--d" as string]: `${(i % 3) * 0.08}s` } as CSSProperties}>
              <Img src={f(i + 3)} alt={s} className="transition-transform duration-700 group-hover:scale-105" />
              {/* El nombre y el detalle van sobre su color, no sobre la foto: se leen con cualquier foto (sistema/215). */}
              <span aria-hidden className="pointer-events-none absolute inset-0" style={{ background: `linear-gradient(to bottom, ${duo[i % duo.length]} 0%, ${duo[i % duo.length]}00 42%, ${duo[i % duo.length]}00 70%, ${duo[i % duo.length]} 100%)` }} />
              <span style={{ ...grueso, color: "#111" }} className="absolute inset-x-4 top-4 text-[clamp(22px,2.6vw,38px)] leading-[.95]">{s}</span>
              {c.detalles[i] ? <span className="absolute inset-x-4 bottom-4 text-[13px] leading-snug" style={{ color: "#111" }}>{c.detalles[i]}</span> : null}
            </button>
          ))}
        </div>
      </section></Sec>

      <Sec id="antesdespues" c={c}>{/* Antes y después que se desliza (sistema/189). */}
      {(grupoDe(c.rubro) === "odontologia" || c.antesDespues?.length) ? <AntesDespues casos={c.antesDespues} titulo={{ ...grueso, color: k.tinta }} boton={{ className: pill, style: { background: k.suave, color: k.tinta } }} /> : null}</Sec>

      <Sec id="pasos" c={c}>{/* Tu visita, paso a paso. */}
      <section className="mx-auto max-w-[1180px] px-5 py-16 md:px-10 md:py-24">
        <h2 data-rev style={grueso} className="mb-10 text-[clamp(36px,3.8vw,54px)] leading-[1]">Tu visita</h2>
        <Recorrido pasos={t.proceso} fotos={t.proceso.map((_, i) => f(i + 6))} titulo={serif} texto={k.texto} />
      </section></Sec>

      <Sec id="rubro" grupo c={c}>{/* Lo propio de su rubro (sistema/135). */}
      <Extras c={c} k={k} fotos={fotos} e={ex} /></Sec>

      <Sec id="equipo" c={c}><Equipo c={c} k={k} e={ex} /></Sec>

      <Sec id="resenas" c={c}>{/* Su nota de Google, en grande y en serif. */}
      {c.estrellas ? (
        <section className="mx-auto max-w-[1180px] px-5 py-14 text-center md:px-10">
          <p style={serif} className="text-[clamp(80px,12vw,170px)] leading-none">{nota(c.estrellas)}</p>
          <p className="mt-2 flex items-center justify-center gap-2 text-[15px]" style={{ color: k.texto }}><Estrella className="h-4 w-4" color={ac.vivoTexto} />{c.resenas} opiniones en Google</p>
        </section>
      ) : null}</Sec>

      <Sec id="galeria" c={c}>{/* Galería (sistema/214): tres fotos del lugar, la primera más ancha; aquí van las que sube el negocio. */}
      {fotos.length > 7 && (
        <section className="mx-auto grid max-w-[1180px] gap-2 px-5 py-10 md:grid-cols-[1.4fr_1fr_1fr] md:gap-3 md:px-10">
          {[6, 7, 8].map((n, i) => <div key={n} data-rev className=" relative aspect-[4/3] overflow-hidden md:aspect-auto md:h-[360px]" style={{ background: k.suave, ["--d" as string]: `${i * 0.08}s` } as CSSProperties}><Img src={f(n)} alt={c.nombre} /></div>)}
        </section>
      )}</Sec>

      <Sec id="preguntas" c={c}>{/* Preguntas. */}
      <section id="preguntas" className="mx-auto max-w-[860px] px-5 py-14 md:px-10 md:py-20">
        <h2 data-rev style={grueso} className="text-[clamp(36px,3.8vw,54px)] leading-[1]">Preguntas</h2>
        <div className="mt-8" style={{ borderTop: `1px solid ${k.linea}` }}>
          {t.preguntas.map(([q, a]) => (
            <details key={q} data-rev style={{ borderBottom: `1px solid ${k.linea}` }}>
              <summary className="flex items-center justify-between gap-6 py-5"><span className="text-[18px] font-semibold">{q}</span><span className="es-mas text-[24px] font-light" aria-hidden>+</span></summary>
              <p className="max-w-[56ch] pb-6 text-[16px] leading-relaxed" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Visítanos: el mapa ancho y, debajo, columnas como el pie de una marca. */}
      <section id="visitanos" className="mx-auto max-w-[1180px] px-5 md:px-10">
        <div className="relative h-[320px] overflow-hidden md:h-[400px]" style={{ background: k.suave }}>
          <MapaFondo c={c} k={k} />
          <iframe title={`Mapa de ${c.nombre}`} src={mapaInsertado(c)} loading="lazy" className="absolute inset-0 h-full w-full border-0" style={{ filter: "grayscale(1) contrast(.95)" }} />
        </div>
        <div className="mt-10 grid gap-10 pt-10 md:grid-cols-3" style={{ borderTop: `1px solid ${k.linea}` }}>
          <div><p className="text-[20px] font-semibold tracking-[-0.02em]">Dónde estamos</p><p className="mt-2 text-[15px] leading-relaxed" style={{ color: k.texto }}>{c.direccion || c.ciudad}</p>{c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer" className="mt-2 inline-block text-[15px] underline underline-offset-4">Cómo llegar</a> : null}</div>
          <div><p className="text-[20px] font-semibold tracking-[-0.02em]">Horario</p><dl className="mt-2 space-y-1 text-[15px]" style={{ color: k.texto }}>{c.horario.map(([d, h]) => <div key={d} className="flex justify-between gap-4"><dt>{d}</dt><dd>{h}</dd></div>)}</dl></div>
          <div><p className="text-[20px] font-semibold tracking-[-0.02em]">Escríbenos</p><p className="mt-2 text-[15px]" style={{ color: k.texto }}>Te respondemos por WhatsApp.</p><button type="button" data-demo className={`${pill} mt-4`} style={{ background: k.suave }}>Escribir por WhatsApp</button></div>
        </div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre: la frase en serif y una acción. */}
      <section className="mx-auto max-w-[1180px] px-5 pb-36 pt-20 text-center md:px-10 md:pb-40">
        <p data-rev style={serif} className="mx-auto max-w-[18ch] text-[clamp(38px,5vw,70px)] leading-[1.08]">{t.cierre}<span className="italic">.</span></p>
        <button type="button" data-demo data-iman className={`${pill} mt-8`} style={{ background: k.tinta, color: k.fondo }}>Agendar por WhatsApp</button>
        <p className="mt-12 text-[12px]" style={{ color: k.texto }}>© {new Date().getFullYear()} {c.nombre} · {c.ciudad}</p>
      </section></Sec>
      </Orden>
    </div>
  );
}
