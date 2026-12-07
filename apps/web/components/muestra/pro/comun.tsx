// Piezas que comparten las plantillas pro (sistema/133). Cada plantilla trae su propio diseño; aquí solo va lo mecánico:
// la foto (o su color si no hay), el mapa, y el estilo base de entradas, acordeones y cabecera con el prefijo de cada una.
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { mapaInsertado } from "./textos";

export function Img({ src, alt, className = "", style }: { src?: string; alt: string; className?: string; style?: CSSProperties }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} data-foto loading="lazy" className={`h-full w-full object-cover ${className}`} style={style} />
  ) : (
    <div className={`h-full w-full ${className}`} style={{ background: "linear-gradient(150deg, var(--m-cielo-0), var(--m-cielo-1))", ...style }} />
  );
}

export function Mapa({ c, filtro = "grayscale(1)", className = "" }: { c: ContenidoMuestra; filtro?: string; className?: string }) {
  return <iframe title={`Mapa de ${c.nombre}`} src={mapaInsertado(c)} loading="lazy" className={`absolute inset-0 h-full w-full border-0 ${className}`} style={{ filter: filtro }} />;
}

/** El estilo mecánico de una plantilla pro, con su prefijo (`.so`, `.br`…). La entrada de cada bloque la define `entrada`. */
export function estiloBase(p: string, entrada = "opacity: 0; transform: translateY(28px);") {
  return `
    [data-muestra]:has([data-saludo]) { --entrada: 2.7s; }
    [data-mov] .${p} [data-rev]:not([data-visto]) { ${entrada} }
    .${p} [data-rev] { transition: opacity 1s cubic-bezier(.16,1,.3,1), transform 1s cubic-bezier(.16,1,.3,1), filter 1s, clip-path 1.2s cubic-bezier(.7,0,.2,1); transition-delay: var(--d, 0s); }
    .${p} details summary { list-style: none; cursor: pointer; } .${p} details summary::-webkit-details-marker { display: none; }
    .${p} details .${p}-mas { transition: transform .45s cubic-bezier(.16,1,.3,1); } .${p} details[open] .${p}-mas { transform: rotate(45deg); }
    .${p} div:has(> img[data-foto]):not(.absolute) { position: relative; }
    @keyframes ${p}-cinta { to { transform: translate3d(-50%,0,0); } }
    .${p}-cinta { display: flex; width: max-content; animation: ${p}-cinta var(--vel, 32s) linear infinite; }
    .${p}-fila { transform: translate3d(calc(var(--p, 0) * (-100% + 100vw)), 0, 0); will-change: transform; }
    .${p}-luz span { opacity: clamp(.16, calc(var(--p, 1) * var(--n) * 1.5 - var(--i)), 1); }
    .${p}-gal { scrollbar-width: none; } .${p}-gal::-webkit-scrollbar { display: none; }
    @media (prefers-reduced-motion: reduce) { .${p}-cinta { animation: none; } }
  `;
}

/** Retraso de una animación de portada: espera a que se levante la cortina si la hay. */
export const tras = (s: number) => `calc(var(--entrada, 0s) + ${s}s)`;

/** Un texto partido en palabras con su índice, para que se encienda al leerlo (con `${p}-luz` y data-progreso). */
export function Luz({ texto, className = "", style }: { texto: string; className?: string; style?: CSSProperties }) {
  const ps = texto.split(" ");
  return (
    <p data-progreso className={className} style={{ ...style, ["--n" as string]: ps.length } as CSSProperties}>
      {ps.map((x, i) => <span key={i} style={{ ["--i" as string]: i } as CSSProperties}>{x} </span>)}
    </p>
  );
}

export const v = (x: Record<string, string | number>) => x as CSSProperties;

/** Estrella de cuatro puntas en SVG (sistema/207): el carácter ✦ no existe en varias tipografías de las plantillas y salía como □. */
export function Chispa({ className = "", color = "currentColor" }: { className?: string; color?: string }) {
  return <svg aria-hidden viewBox="0 0 24 24" className={`inline-block h-[.6em] w-[.6em] align-[.08em] ${className}`}><path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z" fill={color} /></svg>;
}

/** Flecha en diagonal dibujada (sistema/218): el carácter «↗» no está en todas las fuentes y salía como un cuadro roto. */
export function Diagonal({ className = "h-[0.8em] w-[0.8em]", color = "currentColor" }: { className?: string; color?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 12 12" className={`inline-block shrink-0 ${className}`} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9 9 3M4.2 3H9v4.8" />
    </svg>
  );
}
