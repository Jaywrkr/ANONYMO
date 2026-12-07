// Quién atiende (sistema/204): la persona detrás del negocio, con nombre, qué hace, su formación y su foto. Antes era un
// aviso («Aquí va tu foto…») que el Jurado leía como una caja vacía. Sale del bloque «equipo» (bloques.ts): el del cliente
// o uno de ejemplo de su rubro. Sin foto va su inicial en grande, con los colores de la plantilla: nunca una foto de banco
// que haga pasar a un desconocido por el doctor.
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import type { Paleta } from "../estilos";
import type { EstiloExtras } from "./Extras";
import { bloqueDe } from "./bloques";

const TITULOS = /^(dr|dra|ab|abg|lcda|lcdo|lic|ps|psic|ing|arq|mgs|msc|chef)\.?\s+/i;
/** Las iniciales de un nombre, sin «Dra.», «Ab.»… */
export function iniciales(nombre: string) {
  const p = nombre.replace(TITULOS, "").split(/\s+/).filter(Boolean);
  return ((p[0]?.[0] ?? "") + (p.length > 1 ? p[p.length - 1]![0] : "")).toUpperCase();
}
/** Solo fotos subidas a su web o de Unsplash: lo que escribe alguien nunca termina en un src cualquiera. */
export const fotoValida = (u?: string) => !!u && (/^\/w\/[a-z0-9_-]+\/img\/mw-[a-f0-9]{16}\.(webp|jpe?g|png)$/.test(u) || u.startsWith("https://images.unsplash.com/"));

function Retrato({ nombre, foto, e, k, grande, medio }: { nombre: string; foto?: string; e: EstiloExtras; k: Paleta; grande?: boolean; medio?: boolean }) {
  const r = `${grande ? e.radio : Math.min(e.radio, 999)}px`;
  if (fotoValida(foto)) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={foto} alt={nombre} loading="lazy" className="h-full w-full object-cover" style={{ borderRadius: r }} />;
  }
  return (
    <div aria-hidden className="grid h-full w-full place-items-center overflow-hidden" style={{ background: e.destacada.fondo, color: e.destacada.texto, borderRadius: r }}>
      <span style={{ ...e.titulo, color: e.destacada.texto }} className={grande ? "text-[clamp(96px,14vw,200px)] leading-none" : medio ? "text-[44px] leading-none md:text-[60px]" : "text-[26px] leading-none"}>{iniciales(nombre)}</span>
    </div>
  );
}

export function Equipo({ c, k, e, nombreEstilo }: { c: ContenidoMuestra; k: Paleta; e: EstiloExtras; nombreEstilo?: CSSProperties }) {
  const b = bloqueDe(c, "equipo");
  const gente = b.filas.filter((f) => f[0]?.trim());
  if (!gente.length) return null;
  const [primera, ...resto] = gente;
  const [nombre, que, texto, foto] = primera!;
  const letra = nombreEstilo ?? e.nombre ?? e.titulo;
  const conFoto = fotoValida(foto ?? "");
  return (
    <section className={`${e.ancho ?? "mx-auto max-w-[1320px] px-5 md:px-8"} py-16 md:py-24`} data-equipo>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 data-rev style={e.titulo} className={e.tituloClase ?? "text-[clamp(38px,5vw,72px)] leading-[.95]"}>{b.titulo}</h2>
        {b.nota ? <p className="text-[13px]" style={{ ...e.etiqueta, color: k.texto }}>{b.nota}</p> : null}
      </div>
      {b.intro ? <p data-rev className="mt-5 max-w-[52ch] text-[17px] leading-relaxed" style={{ color: k.texto }}>{b.intro}</p> : null}
      {/* Sin foto, el monograma va chico al lado del nombre (sistema/207): a tamaño retrato, el Jurado lo leía como una caja vacía. */}
      <div className={`mt-10 grid grid-cols-[minmax(0,1fr)] gap-8 md:mt-14 md:gap-14 ${conFoto ? "items-end md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" : "items-start md:grid-cols-[auto_minmax(0,1fr)]"}`}>
        <div data-rev="foto" className={conFoto ? "aspect-[4/5] w-[62%] max-w-[460px] overflow-hidden md:w-full" : "h-28 w-28 overflow-hidden md:h-40 md:w-40"} style={{ borderRadius: conFoto ? `${e.radio}px` : `${Math.min(e.radio * 2, 999)}px` }}><Retrato nombre={nombre!} foto={foto} e={e} k={k} grande={conFoto} medio={!conFoto} /></div>
        <div className="pb-2">
          {que ? <p data-rev className="text-[14px]" style={{ ...e.etiqueta, color: k.acento }}>{que}</p> : null}
          <p data-rev style={letra} className="mt-3 text-[clamp(36px,4.6vw,68px)] leading-[1]">{nombre}</p>
          {texto ? <p data-rev className="mt-6 max-w-[40ch] text-[18px] leading-relaxed" style={{ color: k.texto }}>{texto}</p> : null}
        </div>
      </div>
      {resto.length > 0 && (
        <ul className="mt-12 grid grid-cols-[minmax(0,1fr)] md:mt-16 md:grid-cols-2 md:gap-x-14" style={{ borderTop: `1px solid ${k.linea}` }}>
          {resto.map(([n, q, t, ft]) => (
            <li key={n} data-rev className="flex items-start gap-4 py-6" style={{ borderBottom: `1px solid ${k.linea}` }}>
              <div className="h-16 w-16 shrink-0 overflow-hidden" style={{ borderRadius: `${Math.min(e.radio * 2, 999)}px` }}><Retrato nombre={n!} foto={ft} e={e} k={k} /></div>
              <div className="min-w-0">
                <p style={letra} className="text-[24px] leading-tight">{n}</p>
                {q ? <p className="mt-1 text-[13px]" style={{ ...e.etiqueta, color: k.acento }}>{q}</p> : null}
                {t ? <p className="mt-2 text-[15px] leading-relaxed" style={{ color: k.texto }}>{t}</p> : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
