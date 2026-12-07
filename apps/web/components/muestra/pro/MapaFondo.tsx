// Lo que se ve detrás del mapa mientras carga, o si el navegador no lo deja cargar (sistema/217: el Jurado veía un
// bloque plano). Calles dibujadas con su color, un pin y la dirección: se lee como mapa aunque Google no responda.
import type { ContenidoMuestra } from "@anonymo/pipeline";
import type { Paleta } from "../estilos";

export function MapaFondo({ c, k }: { c: Pick<ContenidoMuestra, "direccion" | "ciudad" | "nombre">; k: Paleta }) {
  const calle = `color-mix(in srgb, ${k.tinta} 12%, transparent)`;
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden" style={{ background: k.suave }}>
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 800 500">
        <g fill="none" stroke={calle} strokeLinecap="round">
          <path d="M-20 120 C 180 100 320 160 520 130 S 760 90 840 110" strokeWidth="14" />
          <path d="M-20 330 C 200 360 360 300 560 340 S 760 380 840 360" strokeWidth="10" />
          <path d="M210 -20 C 230 140 190 320 240 520" strokeWidth="12" />
          <path d="M560 -20 C 540 160 600 300 570 520" strokeWidth="8" />
          <path d="M-20 230 L 840 250" strokeWidth="5" />
          <path d="M380 -20 L 400 520" strokeWidth="5" />
          <path d="M690 -20 L 650 520" strokeWidth="4" />
          <path d="M80 -20 L 120 520" strokeWidth="4" />
        </g>
      </svg>
      <div className="absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-full justify-items-center">
        <svg width="34" height="44" viewBox="0 0 34 44"><path d="M17 43s15-14.6 15-26A15 15 0 0 0 2 17c0 11.4 15 26 15 26z" fill={k.bloque} /><circle cx="17" cy="17" r="5.5" fill={k.sobreBloque} /></svg>
      </div>
      <span className="absolute inset-x-0 bottom-4 block px-4 text-center text-[13px]" style={{ color: k.texto }}>{c.direccion || c.ciudad}</span>
    </div>
  );
}
