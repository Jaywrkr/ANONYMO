// Plantilla pro «Color» rehecha (sistema/135): gradientes vivos que se mueven, tarjetas de vidrio, letra gruesa y
// redondeada (Bricolage Grotesque) con DM Sans, un titular con el degradado adentro, una foto que se inclina hacia el
// cursor y fichas que flotan. Para marketing, eventos, tiendas, academias y estética moderna.
import "@fontsource-variable/bricolage-grotesque/wdth.css";
import "@fontsource-variable/dm-sans/wght.css";
import type { CSSProperties } from "react";
import type { ContenidoMuestra } from "@anonymo/pipeline";
import type { Paleta } from "../estilos";
import { Estrella, nota } from "../Cielo";
import { textosDe } from "./textos";
import { Movimiento } from "./Movimiento";
import { Magia } from "./Magia";
import { Vivo } from "./Vivo";
import { Extras } from "./Extras";
import { Img, Mapa, estiloBase, tras, v } from "./comun";
import { Orden, Sec } from "./Sec";

const gruesa: CSSProperties = { fontFamily: "'Bricolage Grotesque Variable', 'Helvetica Neue', Arial, sans-serif", fontWeight: 800, fontVariationSettings: "'wdth' 92" };
const cuerpo: CSSProperties = { fontFamily: "'DM Sans Variable', 'Helvetica Neue', Arial, sans-serif" };

export function Color({ c, k, fotos = [] }: { c: ContenidoMuestra; k: Paleta; fotos?: string[] }) {
  const t = textosDe(c);
  const f = (i: number) => (fotos.length ? fotos[i % fotos.length] : undefined);
  const motivos = t.motivos.length ? t.motivos : c.servicios;
  const degradado = `linear-gradient(100deg, ${k.cielo[0]}, ${k.bloque} 45%, ${k.acento} 75%, ${k.cielo[2]})`;
  const vidrio: CSSProperties = { background: "rgba(255,255,255,.55)", backdropFilter: "blur(18px) saturate(1.4)", WebkitBackdropFilter: "blur(18px) saturate(1.4)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.7), 0 20px 60px rgba(30,10,60,.12)" };
  const boton = "inline-flex min-h-14 items-center justify-center rounded-full px-7 text-[15px] font-bold transition-transform duration-300 hover:scale-[1.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4";
  return (
    <div style={{ ...cuerpo, background: k.fondo, color: k.tinta }} className="co relative min-h-screen overflow-x-clip pb-40 antialiased">
      <Movimiento />
      <Magia />
      <style>{`${estiloBase("co", "opacity: 0; transform: translateY(40px) scale(.96);")}
        @keyframes co-mueve { 0% { transform: translate(0,0) scale(1); } 33% { transform: translate(8vw,-6vh) scale(1.15); } 66% { transform: translate(-6vw,8vh) scale(.9); } 100% { transform: translate(0,0) scale(1); } }
        @keyframes co-fluye { to { background-position: 200% 50%; } }
        @keyframes co-flota { 0%,100% { transform: translateY(0) rotate(var(--g,0deg)); } 50% { transform: translateY(-12px) rotate(var(--g,0deg)); } }
        @keyframes co-entra { from { opacity: 0; transform: translateY(30px) scale(.94); } to { opacity: 1; transform: none; } }
        .co-mancha { position: absolute; border-radius: 9999px; filter: blur(70px); opacity: .55; animation: co-mueve 22s ease-in-out infinite; }
        .co-texto { background-size: 200% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: co-fluye 8s linear infinite; }
        .co-flota { animation: co-flota 5s ease-in-out infinite; }
        .co-entra { animation: co-entra 1s cubic-bezier(.16,1,.3,1) both; }
        .co img[data-foto] { filter: saturate(1.15) contrast(1.04); }
        .co-tarjeta { transition: transform .5s cubic-bezier(.16,1,.3,1); } .co-tarjeta:hover { transform: translateY(-8px); }
        .co [data-cabecera] > div { transition: box-shadow .3s; }
        .co [data-cabecera][data-bajo="1"] > div { box-shadow: inset 0 0 0 1px rgba(255,255,255,.7), 0 16px 40px rgba(30,10,60,.14); }
        /* La portada viva (sistema/149): una mancha de color sigue el dedo y las demás se corren; las fichas se arrastran. */
        .co-sigue { left: calc(var(--tx, .5) * 100% - 22vmax); top: calc(var(--ty, .4) * 100% - 22vmax); width: 44vmax; height: 44vmax; opacity: .5; animation: none; }
        .co-corre { translate: calc((.5 - var(--tx, .5)) * 8vw) calc((.4 - var(--ty, .4)) * 8vh); }
        @media (prefers-reduced-motion: reduce) { .co-mancha, .co-texto, .co-flota, .co-entra { animation: none; } .co-sigue { display: none; } .co-corre { translate: none; } }
      `}</style>

      {/* Fondo de manchas de color que se mueven. */}
      <div aria-hidden data-toque className="co-corre pointer-events-none fixed inset-0 overflow-hidden">
        <span className="co-mancha co-sigue" style={{ background: k.acento }} />
        <span className="co-mancha" style={{ background: k.cielo[0], width: "48vw", height: "48vw", left: "-10vw", top: "-10vw" }} />
        <span className="co-mancha" style={{ background: k.bloque, width: "42vw", height: "42vw", right: "-8vw", top: "20vh", animationDelay: "-7s" }} />
        <span className="co-mancha" style={{ background: k.cielo[2], width: "38vw", height: "38vw", left: "20vw", bottom: "-12vw", animationDelay: "-14s" }} />
      </div>

      <header data-cabecera className="sticky top-3 z-30 px-3">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-3 rounded-full pl-6 pr-2" style={vidrio}>
          <span style={gruesa} className="truncate text-[20px] tracking-[-0.02em]">{c.nombre}</span>
          <nav className="hidden gap-7 text-[15px] font-semibold lg:flex"><a href="#servicios">Servicios</a><a href="#como">Cómo funciona</a><a href="#visitanos">Contacto</a></nav>
          <button type="button" data-demo className={`${boton} min-h-12 shrink-0 px-5 text-white`} style={{ background: degradado }}>Agendar</button>
        </div>
      </header>

      <Orden c={c}>
      <Sec id="portada" c={c}>{/* Portada centrada: el titular con el degradado que corre, la foto que se inclina y fichas flotando. */}
      <section id="inicio" className="relative mx-auto max-w-[1240px] px-5 pb-16 pt-14 text-center md:px-8 md:pt-24">
        <p className="co-entra mx-auto inline-flex items-center gap-2 rounded-full px-4 py-2 text-[14px] font-semibold" style={{ ...vidrio, animationDelay: tras(0.1) }}>{c.rubro} · {c.ciudad}</p>
        <h1 style={{ ...gruesa, backgroundImage: degradado, animationDelay: tras(0.2) }} className="co-texto co-entra mx-auto mt-6 max-w-[14ch] text-[clamp(50px,9.4vw,140px)] leading-[.92] tracking-[-0.045em]">{t.promesa}</h1>
        <p className="co-entra mx-auto mt-6 max-w-[42ch] text-[19px] leading-relaxed" style={{ color: k.texto, animationDelay: tras(0.45) }}>{c.bajada}</p>
        <div className="co-entra mt-4 flex justify-center" style={{ animationDelay: tras(0.5) }}><Vivo c={c} abierto="#1FB86B" className="rounded-full px-4 py-1.5 text-[14px] font-semibold" style={vidrio} /></div>
        <div className="co-entra mt-8 flex flex-wrap justify-center gap-3" style={{ animationDelay: tras(0.6) }}>
          <button type="button" data-demo data-iman className={`${boton} text-white`} style={{ background: degradado }}>Agendar por WhatsApp</button>
          {c.mapa ? <a href={c.mapa} target="_blank" rel="noreferrer" className={boton} style={vidrio}>Cómo llegar</a> : null}
        </div>
        <div className="relative mx-auto mt-16 max-w-[980px]">
          <div data-inclina className="co-entra relative aspect-[16/10] overflow-hidden rounded-[36px] p-2" style={{ ...vidrio, animationDelay: tras(0.8) }}>
            <div className="relative h-full w-full overflow-hidden rounded-[28px]"><Img src={f(0)} alt={`${c.nombre}, ${c.ciudad}`} /></div>
          </div>
          {c.estrellas ? <p data-arrastra="0" className="co-flota absolute -left-3 top-10 z-10 flex items-center gap-2 rounded-2xl px-4 py-3 text-[15px] font-bold md:-left-10" style={v({ ...vidrio, "--g": "-6deg" })}><Estrella className="h-4 w-4" color={k.acento} /> {nota(c.estrellas)} · {c.resenas} reseñas</p> : null}
          <p data-arrastra="0" className="co-flota absolute -right-3 bottom-10 z-10 rounded-2xl px-4 py-3 text-left text-[15px] font-bold md:-right-10" style={v({ ...vidrio, "--g": "5deg", animationDelay: "-2s" })}><span className="block text-[12px] font-semibold opacity-70">{!c.horarioReal ? "Horario" : c.hoy === "Cerrado" ? "Hoy" : "Abierto hoy"}</span>{c.hoy}</p>
        </div>
      </section></Sec>

      <Sec id="servicios" c={c}>{/* Cinta de pastillas con degradado. */}
      <div aria-hidden className="relative overflow-hidden py-8">
        <div className="co-cinta" style={v({ "--vel": "30s" })}>
          {[0, 1].map((r) => <div key={r} className="flex shrink-0 gap-3 pr-3">{motivos.map((m, i) => <span key={m} style={{ ...gruesa, background: i % 2 ? degradado : "rgba(255,255,255,.6)", color: i % 2 ? "#fff" : k.tinta }} className="whitespace-nowrap rounded-full px-7 py-3 text-[clamp(22px,3vw,38px)]">{m}</span>)}</div>)}
        </div>
      </div>

      {/* Servicios en tarjetas de vidrio con su número en degradado. */}
      <section id="servicios" className="relative mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-28">
        <h2 data-rev style={gruesa} className="text-[clamp(44px,6.4vw,100px)] leading-[.92] tracking-[-0.045em]">Lo que hacemos</h2>
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {c.servicios.map((s, i) => (
            <article key={s} data-rev className="co-tarjeta grid grid-cols-[1fr_110px] gap-5 rounded-[32px] p-6 md:grid-cols-[1fr_160px] md:p-8" style={v({ ...vidrio, "--d": `${(i % 2) * 0.1}s` })}>
              <div className="flex flex-col justify-between gap-8">
                <span style={{ ...gruesa, backgroundImage: degradado }} className="co-texto text-[56px] leading-none">{String(i + 1).padStart(2, "0")}</span>
                <div><h3 style={gruesa} className="text-[28px] leading-tight tracking-[-0.03em]">{s}</h3><p className="mt-2 text-[16px] leading-relaxed" style={{ color: k.texto }}>{c.detalles[i] || "Hecho con cuidado."}</p></div>
              </div>
              <div className="relative overflow-hidden rounded-[22px]"><Img src={f(i + 1)} alt={s} /></div>
            </article>
          ))}
        </div>
      </section></Sec>

      <Sec id="presentacion" c={c}>{/* Banda de degradado con la promesa y los números. */}
      <section className="relative mx-3 overflow-hidden rounded-[40px] px-6 py-20 text-white md:mx-5 md:px-14 md:py-28" style={{ background: degradado }}>
        <p style={gruesa} className="max-w-[18ch] text-[clamp(34px,4.6vw,72px)] leading-[1] tracking-[-0.04em]">{t.intro}</p>
        <div className="mt-14 grid gap-6 sm:grid-cols-3">
          {[
            ...(c.estrellas ? [[String(c.estrellas), "de 5 en Google"], [String(c.resenas), "reseñas"]] : []),
            [String(c.servicios.length), "servicios"],
            ["1 min", "para agendar"],
          ].slice(0, 3).map(([n, x], i) => (
            <div key={x} data-rev className="rounded-[28px] p-6" style={v({ background: "rgba(255,255,255,.16)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.35)", "--d": `${i * 0.1}s` })}>
              <p style={gruesa} className="text-[clamp(56px,6vw,90px)] leading-none"><span data-cuenta={/^\d/.test(n) && !n.includes(" ") ? n : undefined}>{n.replace(".", ",")}</span></p>
              <p className="mt-2 text-[16px] font-semibold opacity-90">{x}</p>
            </div>
          ))}
        </div>
      </section></Sec>

      <Sec id="rubro" c={c}><Extras c={c} k={k} fotos={fotos} e={{ titulo: { ...gruesa, letterSpacing: "-0.045em" }, tituloClase: "text-[clamp(40px,5.6vw,88px)] leading-[.92]", nombre: { ...gruesa, letterSpacing: "-0.03em" }, etiqueta: { fontWeight: 700 }, radio: 28, tarjeta: { fondo: "rgba(255,255,255,.6)", texto: k.tinta, borde: "rgba(255,255,255,.8)" }, destacada: { fondo: k.bloque, texto: k.sobreBloque }, boton, botonEstilo: { background: k.tinta, color: "#fff" }, ancho: "relative mx-auto max-w-[1240px] px-5 md:px-8" }} /></Sec>

      <Sec id="pasos" c={c}>{/* Cómo funciona. */}
      <section id="como" className="relative mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-28">
        <h2 data-rev style={gruesa} className="text-[clamp(44px,6vw,92px)] leading-[.92] tracking-[-0.045em]">Cómo funciona</h2>
        <ol className={`mt-12 grid gap-4 ${t.proceso.length > 3 ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
          {t.proceso.map(([a, b], i) => (
            <li key={a} data-rev className="rounded-[32px] p-7" style={v({ ...vidrio, "--d": `${i * 0.1}s` })}>
              <span className="grid h-14 w-14 place-items-center rounded-full text-[22px] text-white" style={{ ...gruesa, background: degradado }}>{i + 1}</span>
              <p style={gruesa} className="mt-8 text-[26px] leading-tight">{a}</p>
              <p className="mt-2 text-[16px] leading-relaxed" style={{ color: k.texto }}>{b}</p>
            </li>
          ))}
        </ol>
      </section></Sec>

      <Sec id="galeria" c={c}>{/* Fotos en vidrio. */}
      {fotos.length > 2 && (
        <section aria-label="Fotos" className="relative mx-auto grid max-w-[1240px] grid-cols-2 gap-4 px-5 md:grid-cols-3 md:px-8">
          {[2, 3, 4].map((i, j) => <div key={j} data-rev data-inclina className={`relative overflow-hidden rounded-[32px] p-2 ${j === 0 ? "col-span-2 aspect-[16/10] md:col-span-1 md:aspect-[3/4]" : "aspect-[3/4]"}`} style={v({ ...vidrio, "--d": `${j * 0.1}s` })}><div className="relative h-full w-full overflow-hidden rounded-[24px]"><Img src={f(i)} alt={c.nombre} /></div></div>)}
        </section>
      )}</Sec>

      <Sec id="equipo" c={c}>{/* Equipo y preguntas. */}
      <section className="relative mx-auto grid max-w-[1240px] gap-5 px-5 py-20 md:grid-cols-2 md:px-8 md:py-28">
        <div className="rounded-[36px] p-8 md:p-10" style={vidrio}>
          <p className="text-[14px] font-bold" style={{ color: k.bloque }}>{t.equipo.titulo}</p>
          <p data-rev style={gruesa} className="mt-4 text-[clamp(30px,3.4vw,48px)] leading-[1] tracking-[-0.035em]">{t.equipo.frase}</p>
          <p data-rev className="mt-5 text-[17px] leading-relaxed" style={{ color: k.texto }}>{t.equipo.detalle}</p>
        </div>
        <div className="rounded-[36px] p-4 md:p-6" style={vidrio}>
          {t.preguntas.map(([q, a]) => (
            <details key={q} className="border-b last:border-b-0" style={{ borderColor: k.linea }}>
              <summary className="flex items-center justify-between gap-4 px-3 py-5"><span style={gruesa} className="text-[19px] leading-tight md:text-[22px]">{q}</span><span className="co-mas grid h-9 w-9 shrink-0 place-items-center rounded-full text-[20px] text-white" style={{ background: degradado }}>+</span></summary>
              <p className="px-3 pb-6 text-[16px] leading-relaxed" style={{ color: k.texto }}>{a}</p>
            </details>
          ))}
        </div>
      </section></Sec>

      <Sec id="ubicacion" c={c}>{/* Contacto. */}
      <section id="visitanos" className="relative mx-auto grid max-w-[1240px] gap-5 px-5 md:grid-cols-[1fr_1.2fr] md:px-8">
        <div className="rounded-[36px] p-8 md:p-10" style={vidrio}>
          <p style={gruesa} className="text-[clamp(32px,3.6vw,52px)] leading-[1] tracking-[-0.035em]">Encuéntranos</p>
          <p className="mt-5 text-[19px] font-semibold">{c.direccion || c.ciudad}</p>
          {c.telefono ? <p className="mt-1 text-[16px]" style={{ color: k.texto }}>{c.telefono}</p> : null}
          <dl className="mt-6">{c.horario.map(([d, h]) => <div key={d} className="flex justify-between gap-4 border-t py-4 text-[16px]" style={{ borderColor: k.linea }}><dt style={{ color: k.texto }}>{d}</dt><dd className="font-bold">{h}</dd></div>)}</dl>
        </div>
        <div data-rev className="relative min-h-[400px] overflow-hidden rounded-[36px] p-2" style={vidrio}><div className="relative h-full min-h-[384px] overflow-hidden rounded-[28px]"><Mapa c={c} filtro="saturate(.8) hue-rotate(10deg)" /></div></div>
      </section></Sec>

      <Sec id="cierre" c={c}>{/* Cierre. */}
      <section className="relative mx-auto max-w-[1240px] px-5 pt-24 text-center md:px-8">
        <p data-rev style={{ ...gruesa, backgroundImage: degradado }} className="co-texto mx-auto max-w-[12ch] text-[clamp(56px,11vw,170px)] leading-[.88] tracking-[-0.05em]">{t.cierre}</p>
        <button type="button" data-demo data-iman className={`${boton} mt-10 min-h-16 px-10 text-[17px] text-white`} style={{ background: degradado }}>Escríbenos por WhatsApp</button>
        <p className="mt-14 text-[14px]" style={{ color: k.texto }}>© {new Date().getFullYear()} {c.nombre} · {c.ciudad}</p>
      </section></Sec>
      </Orden>
    </div>
  );
}
