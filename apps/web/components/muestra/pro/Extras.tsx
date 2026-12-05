// Las secciones propias del rubro (sistema/135), dibujadas con el estilo de cada plantilla: la plantilla pasa sus letras,
// sus esquinas, sus superficies y sus botones, y aquí se arman horario, precios, día a día, listas y estilos.
import type { CSSProperties, ReactNode } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import type { Paleta } from "../estilos";
import type { Extra } from "./extras";
import { extrasDe } from "./bloques";
import { Sec } from "./Sec";
import { Img, v } from "./comun";

export interface EstiloExtras {
  /** Letra de los títulos y tamaño (clases). */
  titulo: CSSProperties;
  tituloClase?: string;
  /** Letra de los nombres dentro de tarjetas y filas. */
  nombre?: CSSProperties;
  /** Etiquetas pequeñas (horas, notas). */
  etiqueta?: CSSProperties;
  /** Radio de esquinas de tarjetas, en px (0 = rectas). */
  radio: number;
  /** Fondo y texto de las tarjetas. */
  tarjeta: { fondo: string; texto: string; borde?: string };
  /** Las tarjetas destacadas (el plan del medio). */
  destacada: { fondo: string; texto: string };
  /** Clases y estilo del botón. */
  boton: string;
  botonEstilo: CSSProperties;
  /** Ancho del contenedor (clases). */
  ancho?: string;
}

function Bloque({ x, e, k, children }: { x: Extra; e: EstiloExtras; k: Paleta; children: ReactNode }) {
  return (
    <section className={`${e.ancho ?? "mx-auto max-w-[1320px] px-5 md:px-8"} py-14 md:py-20`}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 data-rev style={e.titulo} className={e.tituloClase ?? "text-[clamp(38px,5vw,72px)] leading-[.95]"}>{x.titulo}</h2>
        {"nota" in x && x.nota ? <p className="text-[13px]" style={{ ...e.etiqueta, color: k.texto }}>{x.nota}</p> : null}
      </div>
      {x.intro ? <p data-rev className="mt-5 max-w-[52ch] text-[17px] leading-relaxed" style={{ color: k.texto }}>{x.intro}</p> : null}
      <div className="mt-10 md:mt-14">{children}</div>
    </section>
  );
}

function Una({ x, e, k, fotos }: { x: Extra; e: EstiloExtras; k: Paleta; fotos: string[] }) {
  const r = `${e.radio}px`;
  const tarjeta: CSSProperties = { background: e.tarjeta.fondo, color: e.tarjeta.texto, borderRadius: r, boxShadow: e.tarjeta.borde ? `inset 0 0 0 1px ${e.tarjeta.borde}` : undefined };
  const nombre = e.nombre ?? e.titulo;
  switch (x.tipo) {
    case "tarjetas":
      return (
        <Bloque x={x} e={e} k={k}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {x.items.map(([a, b], i) => (
              <article key={a} data-rev className="flex flex-col overflow-hidden" style={v({ ...tarjeta, "--d": `${i * 0.08}s` })}>
                {/* Con fotos, cada tarjeta lleva la suya (sistema/188): ya no son cuatro cajas grises solo con texto. */}
                {fotos.length ? <div className="relative aspect-[16/10] overflow-hidden"><Img src={fotos[(i + 5) % fotos.length]} alt={a} /></div>
                  : <span aria-hidden className="px-6 pt-6 text-[56px] leading-none md:px-7" style={{ ...nombre, color: k.acento }}>{String(i + 1).padStart(2, "0")}</span>}
                <div className="flex flex-1 flex-col justify-end p-6 md:p-7"><p style={nombre} className="text-[22px] leading-tight md:text-[24px]">{a}</p><p className="mt-2 text-[15px] leading-relaxed opacity-80">{b}</p></div>
              </article>
            ))}
          </div>
        </Bloque>
      );
    case "lista":
      return (
        <Bloque x={x} e={e} k={k}>
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {x.items.map((a, i) => (
              <li key={a} data-rev className="flex items-center gap-4 border-t py-5 text-[18px]" style={v({ borderColor: k.linea, "--d": `${(i % 2) * 0.06}s` })}>
                <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6 shrink-0" style={{ color: k.acento }}><circle cx="12" cy="12" r="11" fill="currentColor" opacity=".16" /><path d="M7 12.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                {a}
              </li>
            ))}
          </ul>
        </Bloque>
      );
    case "linea":
      return (
        <Bloque x={x} e={e} k={k}>
          <ol data-progreso className="relative">
            <span aria-hidden className="absolute bottom-3 left-[7px] top-3 w-px md:left-[159px]" style={{ background: k.linea }} />
            <span aria-hidden className="absolute bottom-3 left-[7px] top-3 w-[2px] origin-top md:left-[159px]" style={{ background: k.acento, transform: "scaleY(var(--p, 1))" }} />
            {x.items.map(([h, a, b], i) => (
              <li key={h + a} data-rev className="relative grid gap-1 pb-9 pl-9 last:pb-0 md:grid-cols-[136px_1fr] md:gap-12 md:pl-0" style={v({ "--d": `${i * 0.05}s` })}>
                <span aria-hidden className="absolute left-0 top-1.5 h-4 w-4 rounded-full md:left-[152px]" style={{ background: k.fondo, boxShadow: `inset 0 0 0 3px ${k.acento}` }} />
                <span className="text-[15px] md:pt-0.5 md:text-right" style={{ ...e.etiqueta, color: k.texto }}>{h}</span>
                <div className="md:pl-8"><p style={nombre} className="text-[24px] leading-tight">{a}</p><p className="mt-1 text-[16px] leading-relaxed" style={{ color: k.texto }}>{b}</p></div>
              </li>
            ))}
          </ol>
        </Bloque>
      );
    case "semana":
      return (
        <Bloque x={x} e={e} k={k}>
          {/* En el celular, día por día (sistema/203): la tabla de 7 columnas se cortaba por la derecha. */}
          <div data-rev className="grid gap-3 md:hidden">
            {x.columnas.map((d, j) => {
              const del = x.filas.map(([h, celdas]) => [h, celdas[j]] as const).filter(([, t]) => t && t !== "—");
              return del.length ? (
                <div key={d} className="p-4" style={{ ...tarjeta, borderRadius: Math.min(e.radio, 16) }}>
                  <p className="text-[13px] font-semibold" style={{ ...e.etiqueta, color: k.texto }}>{d}</p>
                  <ul className="mt-2 grid gap-1.5">{del.map(([h, t]) => <li key={h} className="flex justify-between gap-4 text-[15px]"><span className="tabular-nums" style={{ color: k.texto }}>{h}</span><span className="text-right">{t}</span></li>)}</ul>
                </div>
              ) : null;
            })}
          </div>
          <div data-rev className="hidden md:block">
            <table className="w-full border-separate border-spacing-1.5 text-left">
              <thead><tr><th className="w-24" />{x.columnas.map((d) => <th key={d} scope="col" className="px-3 pb-2 text-[13px] font-semibold" style={{ ...e.etiqueta, color: k.texto }}>{d}</th>)}</tr></thead>
              <tbody>
                {x.filas.map(([h, celdas]) => (
                  <tr key={h}>
                    <th scope="row" className="pr-3 text-[14px] font-semibold" style={{ ...e.etiqueta, color: k.texto }}>{h}</th>
                    {celdas.map((t, i) => <td key={i} className="px-3 py-4 text-[14px] leading-snug" style={t === "—" ? { color: k.texto, opacity: 0.4 } : { ...tarjeta, borderRadius: Math.min(e.radio, 16) }}>{t}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Bloque>
      );
    case "precios":
      return (
        <Bloque x={x} e={e} k={k}>
          <div className="grid gap-4 md:grid-cols-3">
            {x.items.map((p, i) => {
              const d = p.destacado;
              return (
                <article key={p.nombre} data-rev className="flex flex-col p-7 md:p-9" style={v({ ...(d ? { background: e.destacada.fondo, color: e.destacada.texto, borderRadius: r } : tarjeta), "--d": `${i * 0.1}s` })}>
                  <p style={nombre} className="text-[26px] leading-none">{p.nombre}</p>
                  <p style={e.titulo} className="mt-6 text-[clamp(44px,5vw,64px)] leading-none">{p.precio}</p>
                  <p className="mt-2 text-[14px] opacity-70">{p.detalle}</p>
                  <ul className="mt-6 grid flex-1 gap-2.5 text-[15px]">{p.incluye.map((a) => <li key={a} className="flex gap-2.5"><span aria-hidden>·</span>{a}</li>)}</ul>
                  <button type="button" data-demo className={`${e.boton} mt-8`} style={d ? { ...e.botonEstilo, background: e.destacada.texto, color: e.destacada.fondo } : e.botonEstilo}>Lo quiero</button>
                </article>
              );
            })}
          </div>
        </Bloque>
      );
    case "estilos":
      return (
        <Bloque x={x} e={e} k={k}>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
            {x.items.map(([a, b], i) => (
              <figure key={a} data-rev style={v({ "--d": `${(i % 3) * 0.08}s` })}>
                <div className="relative aspect-[4/5] overflow-hidden" style={{ borderRadius: r }}><Img src={fotos.length ? fotos[(i + 3) % fotos.length] : undefined} alt={a} /></div>
                <figcaption className="mt-3"><p style={nombre} className="text-[20px] leading-tight md:text-[24px]">{a}</p><p className="mt-1 text-[14px]" style={{ color: k.texto }}>{b}</p></figcaption>
              </figure>
            ))}
          </div>
        </Bloque>
      );
  }
}

/** Las secciones propias del rubro del negocio, en el estilo de la plantilla. */
export function Extras({ c, k, fotos = [], e }: { c: ContenidoMuestra; k: Paleta; fotos?: string[]; e: EstiloExtras }) {
  // Cada bloque del rubro es su propia sección (sistema/194): se esconde y se edita por separado. Lo que ya tenía escondida
  // toda la sección «rubro» (antes de esto) sigue escondido. La nota «de ejemplo» solo mientras no ponga lo suyo.
  const todoOculto = c.secciones?.ocultas?.includes("rubro");
  const cc = todoOculto ? { ...c, secciones: { orden: c.secciones?.orden ?? [], ocultas: [...(c.secciones?.ocultas ?? []), ...extrasDe(c).map((x) => x.id)] } } : c;
  return (
    <div data-extras>
      {extrasDe(c).map(({ id, x, ejemplo }) => (
        <Sec key={id} id={id} c={cc} nombre={x.titulo}>
          <Una x={ejemplo || !("nota" in x) ? x : { ...x, nota: "" } as Extra} e={e} k={k} fotos={fotos} />
        </Sec>
      ))}
      {c.preguntas?.length ? <Preguntas q={c.preguntas} e={e} k={k} /> : null}
    </div>
  );
}

/** Las preguntas frecuentes de la web en vivo (sistema/138), con el estilo de la plantilla. Las mismas que leen Google y la IA. */
function Preguntas({ q, e, k }: { q: [string, string][]; e: EstiloExtras; k: Paleta }) {
  const r = `${e.radio}px`;
  return (
    <Bloque x={{ tipo: "lista", titulo: "Preguntas frecuentes", items: [] } as unknown as Extra} e={e} k={k}>
      <div data-preguntas className="grid gap-3">
        {q.map(([p, resp]) => (
          <details key={p} data-rev className="group px-5 py-4 md:px-6" style={{ background: e.tarjeta.fondo, color: e.tarjeta.texto, borderRadius: r, boxShadow: e.tarjeta.borde ? `inset 0 0 0 1px ${e.tarjeta.borde}` : undefined }}>
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-[18px] leading-snug [&::-webkit-details-marker]:hidden" style={e.nombre ?? e.titulo}>
              {p}<span aria-hidden className="shrink-0 text-[24px] leading-none transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-2 max-w-[60ch] text-[16px] leading-relaxed opacity-80">{resp}</p>
          </details>
        ))}
      </div>
    </Bloque>
  );
}
