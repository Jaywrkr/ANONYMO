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
      // Índice en vez de cuatro cajas iguales (sistema/206): cada tipo en su fila, con el nombre grande y su detalle al lado.
      // Con fotos, una sola foto acompaña la lista (en escritorio queda fija mientras bajas).
      return (
        <Bloque x={x} e={e} k={k}>
          <div data-indice className={`grid gap-10 ${fotos.length ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,.62fr)] lg:gap-16" : ""}`}>
            <ol style={{ borderTop: `1px solid ${k.linea}` }}>
              {x.items.map(([a, b], i) => (
                <li key={a} data-rev className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 gap-y-2 py-6 md:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,1fr)] md:gap-x-8 md:py-8" style={v({ borderBottom: `1px solid ${k.linea}`, "--d": `${i * 0.06}s` })}>
                  <span aria-hidden className="pt-1 text-[15px] tabular-nums" style={{ ...e.etiqueta, color: k.acento }}>{String(i + 1).padStart(2, "0")}</span>
                  <p style={nombre} className="text-[clamp(24px,2.6vw,34px)] leading-[1.05]">{a}</p>
                  <p className="col-start-2 text-[16px] leading-relaxed md:col-start-3 md:pt-1" style={{ color: k.texto }}>{b}</p>
                </li>
              ))}
            </ol>
            {fotos.length ? <div className="relative hidden lg:block"><div className="sticky top-28 aspect-[4/5] overflow-hidden" style={{ borderRadius: r }}><Img src={fotos[5 % fotos.length]} alt={x.titulo} /></div></div> : null}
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
      // El plan destacado manda (sistema/206): grande a la izquierda; los demás, en filas a su lado. Antes eran tres cajas iguales.
      {
        const top = x.items.find((p) => p.destacado) ?? x.items[0];
        const resto = x.items.filter((p) => p !== top);
        return (
          <Bloque x={x} e={e} k={k}>
            <div data-planes className={`grid gap-4 ${resto.length ? "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-8" : "max-w-[640px]"}`}>
              {top ? (
                <article data-rev className="flex flex-col p-7 md:p-11" style={{ background: e.destacada.fondo, color: e.destacada.texto, borderRadius: r }}>
                  <p style={nombre} className="text-[28px] leading-none md:text-[34px]">{top.nombre}</p>
                  <p style={e.titulo} className="mt-8 text-[clamp(56px,7vw,96px)] leading-none">{top.precio}</p>
                  <p className="mt-3 text-[15px] opacity-75">{top.detalle}</p>
                  <ul className="mt-8 grid flex-1 gap-3 text-[16px]">{top.incluye.map((a) => <li key={a} className="flex gap-3"><span aria-hidden className="opacity-60">—</span>{a}</li>)}</ul>
                  <button type="button" data-demo className={`${e.boton} mt-10 self-start`} style={{ ...e.botonEstilo, background: e.destacada.texto, color: e.destacada.fondo }}>Quiero {top.nombre.toLowerCase()}</button>
                </article>
              ) : null}
              {resto.length ? (
                <div style={{ borderTop: `1px solid ${k.linea}` }}>
                  {resto.map((p, i) => (
                    <article key={p.nombre} data-rev className="py-7 md:py-9" style={v({ borderBottom: `1px solid ${k.linea}`, "--d": `${(i + 1) * 0.08}s` })}>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                        <p style={nombre} className="text-[24px] leading-tight">{p.nombre}</p>
                        <p style={e.titulo} className="text-[clamp(32px,3.4vw,44px)] leading-none">{p.precio}</p>
                      </div>
                      <p className="mt-2 text-[14px]" style={{ color: k.texto }}>{[p.detalle, ...p.incluye].filter(Boolean).join(" · ")}</p>
                      <button type="button" data-demo className={`${e.boton} mt-5`} style={e.botonEstilo}>Quiero {p.nombre.toLowerCase()}</button>
                    </article>
                  ))}
                </div>
              ) : null}
            </div>
          </Bloque>
        );
      }
    case "estilos":
      // Muro de alturas distintas (sistema/206) en vez de una grilla de cuadros iguales.
      return (
        <Bloque x={x} e={e} k={k}>
          <div data-muro className="columns-2 gap-3 md:columns-3 md:gap-5">
            {x.items.map(([a, b], i) => (
              <figure key={a} data-rev className="mb-5 break-inside-avoid md:mb-8" style={v({ "--d": `${(i % 3) * 0.08}s` })}>
                <div className={`relative overflow-hidden ${["aspect-[4/5]", "aspect-square", "aspect-[3/4]", "aspect-[5/6]"][i % 4]}`} style={{ borderRadius: r }}><Img src={fotos.length ? fotos[(i + 3) % fotos.length] : undefined} alt={a} /></div>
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
