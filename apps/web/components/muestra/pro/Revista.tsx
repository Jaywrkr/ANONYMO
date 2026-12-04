// Plantilla pro «Revista» rehecha (sistema/135): retro de los años 70. Crema, café, naranja y mostaza, Fraunces gruesa y
// suave (con sus curvas «wonky») y Outfit, un sol de franjas que gira detrás de la foto redonda, un texto que ondula, sellos
// redondos, esquinas muy suaves y grano. Para cafeterías, heladerías, panaderías, tiendas de discos y bares tranquilos.
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/outfit/wght.css";
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import type { Paleta } from "../estilos";
import { nota } from "../Cielo";
import { textosDe } from "./textos";
import { Movimiento } from "./Movimiento";
import { Magia } from "./Magia";
import { Vivo } from "./Vivo";
import { Extras } from "./Extras";
import { Img, Mapa, estiloBase, tras, v } from "./comun";
import { Orden, Sec } from "./Sec";

const setenta: CSSProperties = { fontFamily: "'Fraunces Variable', Georgia, serif", fontWeight: 800, fontVariationSettings: "'SOFT' 100, 'WONK' 1, 'opsz' 144" };
const cuerpo: CSSProperties = { fontFamily: "'Outfit Variable', 'Helvetica Neue', Arial, sans-serif" };
const GRANO = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/><feColorMatrix values='0 0 0 0 .3 0 0 0 0 .15 0 0 0 0 .05 0 0 0 .12 0'/></filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>\")";

/** El sol de franjas. */
function Sol({ colores, className = "" }: { colores: string[]; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 200" className={className}>
      {colores.map((c, i) => <circle key={i} cx="100" cy="100" r={98 - i * 14} fill={c} />)}
      {Array.from({ length: 24 }, (_, i) => <rect key={`r${i}`} x="99" y="0" width="2" height="16" fill={colores[colores.length - 1]} transform={`rotate(${i * 15} 100 100)`} opacity=".5" />)}
    </svg>
  );
}

export function Revista({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  const t = textosDe(c);
  const f = (i: number) => (fotos.length ? fotos[i % fotos.length] : undefined);
  const motivos = t.motivos.length ? t.motivos : c.servicios;
  const rayas = [k.cielo[0], k.bloque, k.acento, k.suave];
  const boton = "inline-flex min-h-14 items-center justify-center rounded-full px-8 text-[16px] font-semibold transition-transform duration-300 hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4";
  const franjas = (h: number) => <div aria-hidden className="flex flex-col">{rayas.slice(0, 3).map((x) => <span key={x} style={{ background: x, height: h }} />)}</div>;
  return (
    <div style={{ ...cuerpo, background: k.fondo, color: k.tinta }} className="rv relative min-h-screen overflow-x-clip antialiased">
      <Movimiento />
      <Magia />
      <span aria-hidden className="pointer-events-none fixed inset-0 z-[5]" style={{ backgroundImage: GRANO }} />
      <style>{`${estiloBase("rv", "opacity: 0; transform: translateY(40px) rotate(-2deg);")}
        .rv [data-rev] { transition-timing-function: cubic-bezier(.34,1.4,.64,1); }
        @keyframes rv-gira { to { transform: rotate(360deg); } }
        @keyframes rv-ola { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-.08em); } }
        @keyframes rv-sale { from { opacity: 0; transform: scale(.6) rotate(-20deg); } to { opacity: 1; transform: none; } }
        .rv-gira { animation: rv-gira 60s linear infinite; }
        .rv-letra { display: inline-block; animation: rv-ola 2.6s ease-in-out infinite; }
        .rv-sale { animation: rv-sale 1.2s cubic-bezier(.34,1.56,.64,1) both; }
        .rv img[data-foto] { filter: sepia(.35) saturate(1.2) contrast(1.05) hue-rotate(-8deg); }
        .rv [data-cabecera][data-bajo="1"] { background: var(--m-fondo); box-shadow: 0 4px 0 var(--m-bloque); }
        /* La portada viva (sistema/149): el sol con la foto es un disco: se gira con el dedo y sigue girando al soltarlo. */
        @keyframes rv-pista { 0%, 100% { translate: 0 0; opacity: 0; } 20%, 70% { opacity: 1; } 50% { translate: 0 -14px; } }
        .rv-pista { animation: rv-pista 2.2s ease-in-out calc(var(--entrada, 0s) + 2s) 2 both; }
        @media (prefers-reduced-motion: reduce) { .rv-gira, .rv-letra, .rv-sale, .rv-pista { animation: none; } .rv-pista { display: none; } }
      `}</style>

      {franjas(6)}
      <header data-cabecera className="sticky top-0 z-30 transition-[box-shadow] duration-300">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 px-5 md:h-20 md:px-8">
          <span style={setenta} className="truncate text-[24px] md:text-[28px]">{c.nombre}</span>
          <nav className="hidden items-center gap-8 text-[16px] font-medium lg:flex"><a href="#carta">La carta</a><a href="#como">Cómo pedir</a><a href="#visitanos">Visítanos</a></nav>
          <button type="button" data-demo className={`${boton} min-h-11 shrink-0 px-5 text-[15px]`} style={{ background: k.bloque, color: k.sobreBloque }}>Pedir</button>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada: el titular que ondula y la foto redonda delante de un sol de franjas que gira. */}
      <section id="inicio" className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 pb-16 pt-10 md:px-8 md:pt-16 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="rv-sale inline-block rounded-full px-4 py-1.5 text-[14px] font-semibold" style={{ background: k.acento, color: k.sobreAcento, animationDelay: tras(0.1) }}>{c.rubro} · {c.ciudad}</p>
          <h1 style={setenta} className="mt-6 text-[clamp(52px,8.6vw,130px)] leading-[.92] tracking-[-0.02em]">
            {t.promesa.split(" ").map((p, i) => <span key={i} className="rv-letra mr-[.22em]" style={{ animationDelay: `${i * 0.18}s`, color: i % 4 === 2 ? k.bloque : undefined }}>{p}</span>)}
          </h1>
          <p className="mt-6 max-w-[38ch] text-[19px] leading-relaxed" style={{ color: k.texto }}>{c.bajada}</p>
          <Vivo c={c} abierto={k.bloque} className="mt-4 text-[15px] font-semibold" style={{ color: k.tinta }} />
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" data-demo data-iman className={boton} style={{ background: k.tinta, color: k.fondo }}>Pedir por WhatsApp</button>
            {c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer" className={boton} style={{ boxShadow: `inset 0 0 0 2px ${k.tinta}` }}>Cómo llegar</a> : null}
          </div>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-[520px]">
          <div data-gira aria-label="Gíralo con el dedo" className="absolute inset-0">
            <Sol colores={rayas} className="rv-gira absolute inset-0" />
            <div className="rv-sale absolute inset-[16%] overflow-hidden rounded-full" style={{ boxShadow: `0 0 0 8px ${k.fondo}`, animationDelay: tras(0.3) }}><Img src={f(0)} alt={`${c.nombre}, ${c.ciudad}`} /></div>
          </div>
          <span aria-hidden className="rv-pista pointer-events-none absolute right-[4%] top-[6%] z-20 text-[30px]">↻</span>
          {c.estrellas ? (
            <div data-arrastra="0" className="rv-sale absolute -left-2 bottom-6 z-10 grid h-28 w-28 place-items-center rounded-full md:h-32 md:w-32" style={{ background: k.tinta, color: k.fondo, animationDelay: tras(0.7) }}>
              <p style={setenta} className="text-center leading-none"><span className="block text-[38px]">{nota(c.estrellas)}</span><span className="text-[13px] font-semibold" style={cuerpo}>en Google</span></p>
            </div>
          ) : null}
        </div>
      </section></Sec>

      <Sec id="presentacion" c={c}>{/* Cinta naranja que corre. */}
      <div aria-hidden className="overflow-hidden py-5" style={{ background: k.bloque, color: k.sobreBloque }}>
        <div className="rv-cinta" style={v({ "--vel": "34s" })}>
          {[0, 1].map((r) => <div key={r} className="flex shrink-0">{motivos.map((m) => <span key={m} style={setenta} className="whitespace-nowrap px-6 text-[clamp(26px,3.4vw,46px)]">{m} ✺</span>)}</div>)}
        </div>
      </div>

      {/* Presentación con la foto en arco y una franja de colores. */}
      <section className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 py-24 md:grid-cols-[1fr_1.2fr] md:px-8 md:py-32">
        <div data-rev className="relative mx-auto aspect-[3/4] w-[80%] overflow-hidden rounded-t-full" style={{ boxShadow: `14px 14px 0 ${k.acento}` }}><Img src={f(1)} alt={c.nombre} /></div>
        <div>
          <p data-rev style={setenta} className="text-[clamp(32px,3.8vw,56px)] leading-[1.12]">{t.intro}</p>
          <div className="mt-8 w-40">{franjas(8)}</div>
        </div>
      </section></Sec>

      <Sec id="carta" c={c}>{/* La carta: tarjetas redondeadas con su foto en círculo. */}
      <section id="carta" className="mx-auto max-w-[1240px] px-5 md:px-8">
        <h2 data-rev style={setenta} className="text-center text-[clamp(48px,7vw,110px)] leading-[.92]">La carta</h2>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {c.servicios.map((s, i) => (
            <article key={s} data-rev className="rounded-[40px] p-6 text-center" style={v({ background: [k.suave, k.acento, k.cielo[0], k.suave][i % 4], color: i % 4 === 2 ? "#FFF3E2" : k.tinta, "--d": `${i * 0.08}s` })}>
              <div className="relative mx-auto aspect-square w-[70%] overflow-hidden rounded-full" style={{ boxShadow: `0 0 0 6px ${k.fondo}` }}><Img src={f(i + 2)} alt={s} /></div>
              <h3 style={setenta} className="mt-6 text-[28px] leading-tight">{s}</h3>
              <p className="mt-2 text-[15px] leading-relaxed opacity-80">{c.detalles[i] || "Hecho en casa, cada día."}</p>
            </article>
          ))}
        </div>
      </section></Sec>

      <Sec id="rubro" grupo c={c}><Extras c={c} k={k} fotos={fotos} e={{ titulo: setenta, tituloClase: "text-[clamp(44px,6vw,92px)] leading-[.92]", nombre: setenta, etiqueta: { fontWeight: 600 }, radio: 36, tarjeta: { fondo: k.suave, texto: k.tinta }, destacada: { fondo: k.bloque, texto: k.sobreBloque }, boton, botonEstilo: { background: k.tinta, color: k.fondo }, ancho: "mx-auto max-w-[1240px] px-5 md:px-8" }} /></Sec>

      <Sec id="pasos" c={c}>{/* Cómo pedir en círculos. */}
      <section id="como" className="px-5 py-24 md:px-8 md:py-32" style={{ background: k.tinta, color: k.fondo }}>
        <div className="mx-auto max-w-[1240px]">
          <h2 data-rev style={setenta} className="text-[clamp(44px,6vw,92px)] leading-[.92]">Así de fácil</h2>
          <ol className={`mt-12 grid gap-10 ${t.proceso.length > 3 ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
            {t.proceso.map(([a, b], i) => (
              <li key={a} data-rev style={v({ "--d": `${i * 0.12}s` })}>
                <span style={{ ...setenta, background: rayas[i % 3], color: k.tinta }} className="grid h-24 w-24 place-items-center rounded-full text-[44px]">{i + 1}</span>
                <p style={setenta} className="mt-6 text-[30px] leading-tight">{a}</p>
                <p className="mt-2 max-w-[30ch] text-[16px] leading-relaxed opacity-80">{b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section></Sec>

      <Sec id="galeria" c={c}>{/* Fotos en formas suaves. */}
      {fotos.length > 2 && (
        <section aria-label="Fotos" className="mx-auto grid max-w-[1240px] grid-cols-2 items-end gap-4 px-5 py-24 md:grid-cols-4 md:px-8 md:py-32">
          {[3, 4, 5, 6].map((i, j) => <div key={j} data-rev className={`relative overflow-hidden ${["aspect-square rounded-full", "aspect-[3/4] rounded-t-full", "aspect-[4/5] rounded-[40px]", "aspect-[3/4] rounded-b-full"][j]}`} style={v({ "--d": `${j * 0.1}s` })}><Img src={f(i)} alt={c.nombre} /></div>)}
        </section>
      )}</Sec>

      <Sec id="equipo" c={c}>{/* Equipo y preguntas. */}
      <section className="mx-auto grid max-w-[1240px] gap-10 px-5 md:grid-cols-2 md:px-8">
        <div className="rounded-[40px] p-8 md:p-12" style={{ background: k.suave }}>
          <p className="text-[15px] font-semibold" style={{ color: k.bloque }}>{t.equipo.titulo}</p>
          <p data-rev style={setenta} className="mt-4 text-[clamp(30px,3.4vw,50px)] leading-[1.05]">{t.equipo.frase}</p>
          <p data-rev className="mt-5 text-[17px] leading-relaxed" style={{ color: k.texto }}>{t.equipo.detalle}</p>
        </div>
        <div>
          {t.preguntas.map(([q, a]) => (
            <details key={q} data-rev className="border-b-2" style={{ borderColor: k.tinta }}>
              <summary className="flex items-center justify-between gap-6 py-6"><span style={setenta} className="text-[22px] leading-tight md:text-[26px]">{q}</span><span className="rv-mas grid h-10 w-10 shrink-0 place-items-center rounded-full text-[22px]" style={{ background: k.acento, color: k.sobreAcento }}>+</span></summary>
              <p className="pb-7 text-[16px] leading-relaxed" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Visítanos y cierre bajo un sol enorme. */}
      <section id="visitanos" className="mx-auto mt-24 grid max-w-[1240px] gap-5 px-5 md:mt-32 md:grid-cols-[1fr_1.2fr] md:px-8">
        <div className="rounded-[40px] p-8 md:p-10" style={{ background: k.bloque, color: k.sobreBloque }}>
          <p style={setenta} className="text-[clamp(34px,4vw,56px)] leading-none">Pasa a vernos</p>
          <p className="mt-5 text-[19px] font-semibold">{c.direccion || c.ciudad}</p>
          {c.telefono ? <p className="mt-1 text-[16px] opacity-80">{c.telefono}</p> : null}
          <dl className="mt-6">{c.horario.map(([d, h]) => <div key={d} className="flex justify-between gap-4 border-t py-4 text-[16px]" style={{ borderColor: "color-mix(in srgb, var(--m-sobreBloque) 30%, transparent)" }}><dt className="opacity-80">{d}</dt><dd className="font-semibold">{h}</dd></div>)}</dl>
        </div>
        <div data-rev className="relative min-h-[380px] overflow-hidden rounded-[40px]"><Mapa c={c} filtro="sepia(.5) saturate(1.1) hue-rotate(-10deg)" /></div>
      </section></Sec>
      <Sec id="cierre" c={c}><section className="relative mt-24 overflow-hidden px-5 pb-44 pt-24 text-center md:px-8">
        <Sol colores={rayas} className="rv-gira absolute left-1/2 top-0 w-[900px] max-w-none -translate-x-1/2 opacity-90" />
        <div className="relative">
          <p data-rev style={setenta} className="mx-auto max-w-[12ch] text-[clamp(60px,11vw,170px)] leading-[.9]" >{t.cierre}</p>
          <button type="button" data-demo data-iman className={`${boton} mt-10 min-h-16 px-10 text-[17px]`} style={{ background: k.tinta, color: k.fondo }}>Pedir por WhatsApp</button>
          <p className="mt-12 text-[14px] font-semibold">© {new Date().getFullYear()} {c.nombre} · {c.ciudad}</p>
        </div>
      </section></Sec>
      </Orden>
    </div>
  );
}
