// La muestra completa: la franja que dice que es una idea, y la variante que le toca (rehechas en sistema/84).
import "@fontsource-variable/bricolage-grotesque/wdth.css";
import "@fontsource-variable/fraunces/soft.css";
import "@fontsource-variable/fraunces/soft-italic.css";
import "@fontsource-variable/sora/wght.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import type { ReactNode } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { kVars, varsDe } from "./colores";
import { EstilosMuestra } from "./Cielo";
import { Serena } from "./Serena";
import { Nitida } from "./Nitida";
import { Sonrisa } from "./pro/Sonrisa";
import { Refugio } from "./pro/Refugio";
import { Brotes } from "./pro/Brotes";
import { Brasa } from "./pro/Brasa";
import { Mantel } from "./pro/Mantel";
import { Atelier } from "./pro/Atelier";
import { Navaja } from "./pro/Navaja";
import { Pulso } from "./pro/Pulso";
import { Toga } from "./pro/Toga";
import { Taller } from "./pro/Taller";
import { Grafica } from "./Grafica";
import { Mosaico } from "./Mosaico";
import { Revista } from "./Revista";
import { Noche } from "./Noche";
import { Saludo } from "./Saludo";

/** Quién hizo las fotos de ejemplo y dónde están. */
export interface Credito { fuente: string; autores: string[]; enlace: string }

const VARIANTE = { sonrisa: Sonrisa, refugio: Refugio, brotes: Brotes, brasa: Brasa, mantel: Mantel, atelier: Atelier, navaja: Navaja, pulso: Pulso, toga: Toga, taller: Taller, nitido: Nitida, grafico: Grafica, sereno: Serena, mosaico: Mosaico, revista: Revista, noche: Noche } as const;

/** `fotos`: las direcciones de las fotos que subió el negocio (sistema/82). Sin fotos, un cielo de color hace de imagen. */
/** `saludo`: la cortina de entrada con su nombre (sistema/87). Solo en la muestra de verdad, no en los ejemplos del estudio. */
export function MuestraVariante({ c, fotos = [], saludo = false, barra, creditos = [], portada = false }: { c: ContenidoMuestra; fotos?: string[]; saludo?: boolean; barra?: ReactNode; creditos?: Credito[]; portada?: boolean }) {
  // Los colores van como variables (sistema/94): así el negocio puede cambiar su color y toda la página cambia al instante.
  const k = kVars;
  const Variante = VARIANTE[c.plantilla];
  // «Nítida» ya abre con su foto grande: no lleva la portada aparte.
  const conPortada = portada && !!fotos[0] && !["nitido", "sonrisa", "refugio", "brotes", "brasa", "mantel", "atelier", "navaja", "pulso", "toga", "taller"].includes(c.plantilla);
  return (
    <div className="font-sans" data-plantilla={c.plantilla} data-muestra style={varsDe(c.paleta)}>
      <EstilosMuestra />
      {saludo && <Saludo c={c} k={k} />}
      <p className="px-5 py-2 text-center text-[12px] leading-snug" style={{ background: "#141414", color: "#f4f4f2" }}>
        {/* Que es un boceto se dice una sola vez (sistema/94). Quién la hizo lleva a la página de Jay (sistema/90). Más corto en sistema/130. */}
        Así podría verse la web de {c.nombre}. Un boceto de <a href="/jay" target="_blank" rel="noreferrer" className="underline underline-offset-2">Jay Jaramillo</a>, de Unmake: el final lo hacemos contigo.{c.horarioReal ? "" : " El horario es de ejemplo."}
      </p>
      {barra}
      {/* Con fotos (sistema/130): lo primero que ve es su local, grande, con su nombre encima. */}
      {conPortada && <Portada c={c} foto={fotos[0]!} />}
      <Variante c={c} k={k} fotos={conPortada ? fotos.slice(1) : fotos} />
      {/* El crédito a los fotógrafos, con enlace a donde salen las fotos (sistema/131). */}
      {creditos.length > 0 && (
        <p data-creditos className="relative -mt-28 px-5 pb-40 pt-6 text-center text-[11px]" style={{ background: "var(--m-fondo)", color: "var(--m-texto)" }}>
          {creditos.map((x, i) => <span key={x.fuente}>{i ? " · " : ""}Fotos de ejemplo de {x.autores.join(", ")} en <a href={x.enlace} target="_blank" rel="noreferrer" className="underline underline-offset-2">{x.fuente}</a></span>)}.
        </p>
      )}
    </div>
  );
}

/** La portada con su foto (sistema/130): con márgenes, esquinas suaves, su nombre y su nota encima, y un acercamiento lento. */
function Portada({ c, foto }: { c: ContenidoMuestra; foto: string }) {
  return (
    <section data-portada aria-label={c.nombre} className="px-3 pt-3 md:px-6 md:pt-6" style={{ background: "var(--m-fondo-pagina, transparent)" }}>
      <div className="relative mx-auto aspect-[4/5] max-h-[78svh] w-full max-w-6xl overflow-hidden rounded-[28px] sm:aspect-[16/10] md:aspect-[21/9] md:rounded-[36px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={foto} alt={`${c.nombre}, ${c.ciudad}`} data-foto className="muestra-zoom absolute inset-0 h-full w-full object-cover" />
        <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,.62) 100%)" }} />
        <div className="muestra-entra absolute inset-x-0 bottom-0 p-6 text-white md:p-10" style={{ animationDelay: ".5s" }}>
          <p className="text-[14px] opacity-85">{c.rubro} en {c.ciudad}{c.estrellas ? ` · ★ ${String(c.estrellas).replace(".", ",")} en Google` : ""}</p>
          <p className="mt-2 max-w-[18ch] text-balance text-[40px] font-semibold leading-[.95] tracking-[-0.03em] md:text-[72px]">{c.nombre}</p>
        </div>
      </div>
    </section>
  );
}
