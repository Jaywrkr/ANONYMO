// Muestra «Nítida» (sistema/131): la que va en la tanda. Jay la midió contra sus webs de Coresolutions y jayjaramillo: retícula
// precisa, líneas finas, ángulos rectos, dos colores (tinta y el del negocio), etiquetas en mono, un dibujo por servicio y aire.
// Lo único llamativo es la foto grande con marcas de registro en las esquinas; todo lo demás queda quieto y ordenado.
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import type { CSSProperties, ReactNode } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import { FRASE, RAZONES, type Paleta } from "./estilos";
import { Cielo, nota } from "./Cielo";

const sans: CSSProperties = { fontFamily: GeistSans.style.fontFamily };
const mono: CSSProperties = { fontFamily: GeistMono.style.fontFamily };
const TAM = ["text-[clamp(54px,15vw,150px)]", "text-[clamp(46px,12.5vw,120px)]", "text-[clamp(36px,9.5vw,88px)]"];

/** Una etiqueta en mono, como las de los planos. */
function Etiqueta({ children, k, className = "" }: { children: ReactNode; k: Paleta; className?: string }) {
  return <p style={{ ...mono, color: k.texto }} className={`text-[11px] uppercase leading-none tracking-[.08em] ${className}`}>{children}</p>;
}

/** El encabezado de cada sección: una línea fina, su etiqueta a la izquierda y un dato a la derecha. */
function Cabeza({ k, izq, der }: { k: Paleta; izq: string; der?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4" style={{ borderTop: `1px solid ${k.tinta}` }}>
      <Etiqueta k={k}>{izq}</Etiqueta>
      {der ? <Etiqueta k={k}>{der}</Etiqueta> : null}
    </div>
  );
}

/** Un dibujo de líneas por servicio (sistema/131): no ilustra nada en particular, le da a cada uno su propia figura. */
function Figura({ i, color }: { i: number; color: string }) {
  const p = { fill: "none", stroke: color, strokeWidth: 1.25, vectorEffect: "non-scaling-stroke" as const };
  const figuras = [
    <g key="0"><circle cx="32" cy="32" r="20" {...p} /><path d="M32 4v56M4 32h56" {...p} /></g>,
    <g key="1"><rect x="12" y="12" width="40" height="40" {...p} /><rect x="22" y="22" width="20" height="20" transform="rotate(45 32 32)" {...p} /></g>,
    <g key="2">{[8, 16, 24].map((r) => <path key={r} d={`M${32 - r} 52a${r} ${r} 0 0 1 ${2 * r} 0`} {...p} />)}<path d="M4 52h56" {...p} /></g>,
    <g key="3">{[14, 32, 50].flatMap((x) => [14, 32, 50].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={x === 32 && y === 32 ? 6 : 2.5} {...p} />))}</g>,
    <g key="4"><circle cx="32" cy="32" r="24" {...p} /><circle cx="32" cy="32" r="12" {...p} /><path d="M32 20v24M20 32h24" {...p} /></g>,
    <g key="5"><path d="M4 32c7-14 14-14 21 0s14 14 21 0 10-10 14-6" {...p} /><path d="M4 46h56M4 18h56" {...p} strokeDasharray="2 4" /></g>,
  ];
  return <svg viewBox="0 0 64 64" aria-hidden className="h-14 w-14 md:h-16 md:w-16">{figuras[i % figuras.length]}</svg>;
}

/** Marcas de registro en las cuatro esquinas de una foto. */
function Marcas({ color }: { color: string }) {
  const m = "absolute h-4 w-4";
  const b = `1px solid ${color}`;
  return (
    <>
      <span aria-hidden className={`${m} -left-2 -top-2`} style={{ borderLeft: b, borderTop: b }} />
      <span aria-hidden className={`${m} -right-2 -top-2`} style={{ borderRight: b, borderTop: b }} />
      <span aria-hidden className={`${m} -bottom-2 -left-2`} style={{ borderLeft: b, borderBottom: b }} />
      <span aria-hidden className={`${m} -bottom-2 -right-2`} style={{ borderRight: b, borderBottom: b }} />
    </>
  );
}

function Foto({ foto, alt, colores, className }: { foto?: string; alt: string; colores: [string, string, string]; className: string }) {
  return foto ? (
    <div className={`relative overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={foto} alt={alt} data-foto loading="lazy" className="nt-foto absolute inset-0 h-full w-full object-cover" />
    </div>
  ) : (
    <Cielo colores={colores} alt={alt} className={className} />
  );
}

export function Nitida({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  const razones = RAZONES[c.tono];
  const n = c.nombre.length > 34 ? 2 : c.nombre.length > 18 ? 1 : 0;
  const linea = `1px solid ${k.linea}`;
  const estado = !c.horarioReal ? "Horario" : c.hoy === "Cerrado" ? "Hoy" : "Abierto hoy";
  const boton = "inline-flex min-h-14 items-center justify-center px-7 text-[15px] font-medium transition-opacity hover:opacity-85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
  return (
    <div style={{ ...sans, background: k.fondo, color: k.tinta }} className="min-h-screen pb-40 antialiased">
      <style>{`
        @keyframes nt-sube { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
        @keyframes nt-abre { from { clip-path: inset(0 0 100% 0); } to { clip-path: inset(0 0 0 0); } }
        @keyframes nt-foto { from { transform: scale(1.08); } to { transform: scale(1); } }
        .nt-entra { animation: nt-sube .9s cubic-bezier(.16,1,.3,1) both; }
        .nt-abre { animation: nt-abre 1.2s cubic-bezier(.7,0,.2,1) .25s both; }
        .nt-abre .nt-foto { animation: nt-foto 2.4s cubic-bezier(.16,1,.3,1) .25s both; }
        @supports (animation-timeline: view()) {
          .nt-rev { animation: nt-sube linear both; animation-timeline: view(); animation-range: entry 0% entry 60%; }
        }
        @media (prefers-reduced-motion: reduce) { .nt-entra, .nt-abre, .nt-abre .nt-foto, .nt-rev { animation: none; } }
      `}</style>

      <header className="sticky top-0 z-30 border-b backdrop-blur" style={{ background: `color-mix(in srgb, ${k.fondo} 88%, transparent)`, borderColor: k.linea }}>
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-5 md:h-16 md:px-10">
          <span className="flex min-w-0 items-center gap-3">
            <span aria-hidden className="h-3 w-3 shrink-0" style={{ background: k.bloque }} />
            <span className="truncate text-[15px] font-medium tracking-[-0.01em]">{c.nombre}</span>
          </span>
          <nav className="hidden gap-8 text-[14px] md:flex" style={{ color: k.texto }}>
            <a href="#servicios">Servicios</a><a href="#nosotros">Cómo trabajamos</a><a href="#visitanos">Horario y ubicación</a>
          </nav>
          <button type="button" data-demo className="h-10 shrink-0 px-4 text-[14px] font-medium" style={{ background: k.bloque, color: k.sobreBloque }}>Agendar</button>
        </div>
      </header>

      {/* Portada: el nombre enorme y la foto grande, cada uno en su columna de la retícula. */}
      <section className="mx-auto max-w-7xl px-5 pt-8 md:px-10 md:pt-14">
        <div className="nt-entra flex items-center justify-between gap-4 pb-5" style={{ borderBottom: linea }}>
          <Etiqueta k={k}>{c.rubro} · {c.ciudad}</Etiqueta>
          {c.estrellas ? <Etiqueta k={k}>{nota(c.estrellas)} ★ en Google</Etiqueta> : null}
        </div>
        <div className="grid gap-10 pt-8 md:grid-cols-12 md:gap-10 md:pt-12">
          <div className="md:col-span-7">
            <h1 className={`nt-entra text-balance font-medium leading-[.9] tracking-[-0.055em] ${TAM[n]}`} style={{ animationDelay: ".08s" }}>{c.nombre}</h1>
            <div className="nt-entra mt-8 md:mt-12" style={{ animationDelay: ".18s" }}>
              <p className="max-w-[34ch] text-[18px] leading-[1.45] md:text-[20px]" style={{ color: k.texto }}>{c.bajada}</p>
              <div className="mt-8 grid gap-3 sm:flex">
                <button type="button" data-demo className={boton} style={{ background: k.bloque, color: k.sobreBloque, outlineColor: k.bloque }}>Agendar por WhatsApp</button>
                {c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer" className={boton} style={{ boxShadow: `inset 0 0 0 1px ${k.tinta}`, outlineColor: k.tinta }}>Cómo llegar</a> : null}
              </div>
            </div>
          </div>
          <div className="relative self-start md:col-span-5">
            <Marcas color={k.tinta} />
            <div className="nt-abre">
              <Foto foto={fotos[0]} alt={`${c.nombre}, ${c.ciudad}`} colores={k.cielo} className="aspect-[4/5] w-full md:aspect-[5/6]" />
            </div>
          </div>
        </div>

        {/* Lo que se sabe de verdad del negocio, como una ficha técnica. */}
        <dl className="mt-12 grid md:mt-16 md:grid-cols-3" style={{ borderTop: `1px solid ${k.tinta}` }}>
          {[
            ...(c.estrellas ? [["Nota en Google", `${nota(c.estrellas)} de 5`, `${c.resenas} reseñas`]] : []),
            [estado, c.hoy, c.horarioReal ? "Hora de Cuenca" : "De ejemplo"],
            ["Dónde", c.direccion || c.ciudad, c.telefono ?? c.ciudad],
          ].map(([t, v, x], i) => (
            <div key={t} className="flex items-baseline justify-between gap-4 py-5 md:block md:py-6 md:pr-6" style={{ borderBottom: linea, borderLeft: i > 0 ? undefined : undefined }}>
              <dt style={{ ...mono, color: k.texto }} className="text-[11px] uppercase tracking-[.08em]">{t}</dt>
              <dd className="text-right md:mt-4 md:text-left">
                <span className="block text-[18px] font-medium tracking-[-0.02em] md:text-[26px]">{v}</span>
                <span className="mt-1 block text-[13px]" style={{ color: k.texto }}>{x}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Servicios en una retícula de celdas con líneas finas, cada uno con su figura. */}
      <section id="servicios" className="mx-auto mt-24 max-w-7xl px-5 md:mt-36 md:px-10">
        <Cabeza k={k} izq="Servicios" der={String(c.servicios.length).padStart(2, "0")} />
        <h2 className="nt-rev mt-6 max-w-[16ch] text-balance text-[40px] font-medium leading-[.98] tracking-[-0.045em] md:mt-10 md:text-[72px]">Lo que hacemos por ti</h2>
        <ul className="mt-10 grid md:mt-16 md:grid-cols-2" style={{ borderTop: linea, borderLeft: linea }}>
          {c.servicios.map((s, i) => (
            <li key={s} className="nt-rev flex min-h-[220px] flex-col justify-between gap-10 p-6 md:min-h-[300px] md:p-10" style={{ borderRight: linea, borderBottom: linea }}>
              <div className="flex items-start justify-between gap-4">
                <Figura i={i} color={k.bloque} />
                <span style={{ ...mono, color: k.texto }} className="text-[11px]">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <div>
                <p className="text-[26px] font-medium leading-tight tracking-[-0.03em] md:text-[32px]">{s}</p>
                <p className="mt-3 max-w-[38ch] text-[15px] leading-relaxed" style={{ color: k.texto }}>{c.detalles[i] || "Escríbenos y te contamos cómo trabajamos."}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Una frase grande, sola, con mucho aire. */}
      <section className="mx-auto max-w-7xl px-5 py-28 md:px-10 md:py-44">
        <p className="nt-rev max-w-[22ch] text-balance text-[34px] font-medium leading-[1.04] tracking-[-0.045em] md:text-[68px]">{FRASE[c.tono]}</p>
        <span aria-hidden className="mt-10 block h-3 w-3" style={{ background: k.bloque }} />
      </section>

      {/* Cómo trabajamos: la segunda foto y tres razones en filas. */}
      <section id="nosotros" className="mx-auto max-w-7xl px-5 md:px-10">
        <Cabeza k={k} izq="Cómo trabajamos" der={c.ciudad} />
        <div className="mt-8 grid gap-10 md:mt-12 md:grid-cols-12 md:gap-10">
          <div className="nt-rev md:col-span-5">
            <Foto foto={fotos[1] ?? fotos[0]} alt={c.nombre} colores={k.cielo} className="aspect-[4/3] w-full md:aspect-[4/5]" />
          </div>
          <ul className="md:col-span-7 md:pl-6">
            {razones.map(([t, x]) => (
              <li key={t} className="nt-rev grid gap-2 py-7 md:grid-cols-[1fr_1.3fr] md:gap-8 md:py-10" style={{ borderTop: linea }}>
                <p className="text-[24px] font-medium leading-tight tracking-[-0.03em] md:text-[30px]">{t === "De aquí" ? `De ${c.ciudad}` : t}</p>
                <p className="text-[16px] leading-relaxed" style={{ color: k.texto }}>{x}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {fotos.length > 2 && (
        <section aria-label="Fotos" className="mx-auto mt-24 grid max-w-7xl gap-3 px-5 sm:grid-cols-2 md:mt-36 md:gap-4 md:px-10">
          {fotos.slice(2, 4).map((f) => (
            <div key={f} className="nt-rev relative aspect-[4/3] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f} alt={c.nombre} data-foto loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            </div>
          ))}
        </section>
      )}

      {/* Horario y ubicación como una tabla con líneas finas. */}
      <section id="visitanos" className="mx-auto mt-24 max-w-7xl px-5 md:mt-36 md:px-10">
        <Cabeza k={k} izq="Horario y ubicación" der={c.horarioReal ? "Según Google" : "De ejemplo"} />
        <div className="mt-8 grid gap-12 md:mt-12 md:grid-cols-12 md:gap-10">
          <div className="nt-rev md:col-span-5">
            <p className="text-[34px] font-medium leading-[1.02] tracking-[-0.045em] md:text-[52px]">Ven a vernos</p>
            <p className="mt-6 text-[18px] leading-snug">{c.direccion || c.ciudad}</p>
            {c.telefono ? <p style={{ ...mono, color: k.texto }} className="mt-2 text-[14px]">{c.telefono}</p> : null}
            {c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer" className={`${boton} mt-8 w-full sm:w-auto`} style={{ boxShadow: `inset 0 0 0 1px ${k.tinta}` }}>Abrir en Google Maps</a> : null}
          </div>
          <dl className="nt-rev md:col-span-7 md:pl-6">
            {c.horario.map(([d, h], i) => (
              <div key={d} className="flex justify-between gap-4 py-5 text-[16px] md:text-[18px]" style={{ borderTop: linea, borderBottom: i === c.horario.length - 1 ? linea : undefined }}>
                <dt style={{ color: k.texto }}>{d}</dt>
                <dd style={mono} className="text-right text-[15px] md:text-[16px]">{h}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* El cierre: un bloque del color del negocio con la acción principal. */}
      <section className="mx-auto mt-24 max-w-7xl px-5 md:mt-36 md:px-10">
        <div className="nt-rev flex flex-col justify-between gap-12 p-7 md:min-h-[420px] md:p-14" style={{ background: k.bloque, color: k.sobreBloque }}>
          <p style={mono} className="text-[11px] uppercase tracking-[.08em] opacity-75">{c.nombre}</p>
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <p className="max-w-[12ch] text-[44px] font-medium leading-[.95] tracking-[-0.05em] md:text-[96px]">Agenda tu cita hoy</p>
            <button type="button" data-demo className={`${boton} shrink-0`} style={{ background: k.sobreBloque, color: k.bloque }}>Escríbenos por WhatsApp</button>
          </div>
        </div>
      </section>

      <footer className="mx-auto mt-10 grid max-w-7xl gap-3 px-5 pt-6 md:grid-cols-3 md:px-10" style={{ borderTop: linea }}>
        <Etiqueta k={k}>© {new Date().getFullYear()} {c.nombre}</Etiqueta>
        <Etiqueta k={k} className="md:text-center">{c.direccion || c.ciudad}</Etiqueta>
        <Etiqueta k={k} className="md:text-right">{c.ciudad}, Ecuador</Etiqueta>
      </footer>
    </div>
  );
}
