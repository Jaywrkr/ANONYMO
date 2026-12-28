// La estrategia como entregable de Unmake (sistema/232): un documento con la marca de la agencia, para leer en el
// celular, mandar por enlace o imprimir en PDF. Dos versiones del mismo documento:
// · completa: lo que recibe el cliente que la compró.
// · corta: las tres primeras partes, hechas con lo que el negocio ya muestra en Google; sirve para prospectar.
// Blanco, tinta negra y una sola luz de color arriba, como la web de Unmake. Las partes van numeradas porque se leen en orden.
import type { ReactNode } from "react";
import type { Estrategia } from "@anonymo/pipeline";

export const CSS_DOCUMENTO = `
@font-face{font-family:"Unmake Line";src:url("/fuentes/UnmakeLine-Regular.woff2") format("woff2");font-display:swap}
@font-face{font-family:"Instrument Serif";src:url("/fuentes/instrument-serif-latin-400-normal.woff2") format("woff2");font-display:swap}
@font-face{font-family:"Instrument Serif";font-style:italic;src:url("/fuentes/instrument-serif-latin-400-italic.woff2") format("woff2");font-display:swap}
@font-face{font-family:"IBM Plex Sans";font-weight:400;src:url("/fuentes/ibm-plex-sans-latin-400-normal.woff2") format("woff2");font-display:swap}
@font-face{font-family:"IBM Plex Sans";font-weight:500;src:url("/fuentes/ibm-plex-sans-latin-500-normal.woff2") format("woff2");font-display:swap}
@font-face{font-family:"IBM Plex Mono";src:url("/fuentes/ibm-plex-mono-latin-400-normal.woff2") format("woff2");font-display:swap}
.de{--tinta:#0E0C0C;--medio:#5d5854;--suave:#9a948e;--linea:#e7e2db;--papel:#F4EFE9;background:#fff;color:var(--tinta);font-family:"IBM Plex Sans",system-ui,sans-serif;font-size:17px;line-height:1.55;min-height:100vh;overflow-x:hidden;position:relative}
.de *{box-sizing:border-box;border-radius:0}
.de .luz{position:absolute;top:-22vw;right:-18vw;width:62vw;height:62vw;max-width:820px;max-height:820px;background:conic-gradient(from 210deg,#F0602A,#FFB21A,#1FCF8F,#3D5BFF,#FF3D8B,#F0602A);filter:blur(90px);opacity:.42;pointer-events:none}
.de .de-hoja{position:relative;max-width:1080px;margin:0 auto;padding:28px 22px 80px}
.de .cab{display:flex;justify-content:space-between;align-items:baseline;gap:16px;font-family:"IBM Plex Mono",monospace;font-size:12.5px;color:var(--medio)}
.de .marca{font-family:"Unmake Line",monospace;font-size:26px;color:var(--tinta);letter-spacing:0}
.de .de-portada{padding:18vh 0 12vh}
.de .de-portada .que{font-family:"IBM Plex Mono",monospace;font-size:13px;color:var(--medio)}
.de h1{font-family:"Instrument Serif",serif;font-weight:400;font-size:clamp(52px,11vw,132px);line-height:.94;letter-spacing:-.02em;margin:14px 0 0;max-width:11ch;text-wrap:balance}
.de .de-portada .de-quien{margin-top:26px;max-width:46ch;color:var(--medio);font-size:16px}
.de .parte{display:grid;grid-template-columns:1fr;gap:10px;padding:56px 0;border-top:1px solid var(--linea)}
.de .num{font-family:"Unmake Line",monospace;font-size:44px;line-height:1;color:var(--tinta)}
.de h2{font-family:"IBM Plex Sans",sans-serif;font-weight:500;font-size:15px;margin:0;color:var(--medio)}
.de .grande{font-family:"Instrument Serif",serif;font-size:clamp(30px,5.2vw,56px);line-height:1.06;letter-spacing:-.01em;margin:18px 0 0;max-width:20ch;text-wrap:balance}
.de .grande em{font-style:italic}
.de .nota{margin-top:20px;max-width:56ch;color:var(--medio)}
.de .tres{display:grid;gap:14px;margin-top:22px}
.de .caja{background:var(--papel);padding:20px}
.de .caja b{display:block;font-weight:500;font-size:18px;line-height:1.25}
.de .caja small{display:block;margin-top:14px;font-family:"IBM Plex Mono",monospace;font-size:11.5px;color:var(--suave)}
.de .caja p{margin:2px 0 0;font-size:15px;color:var(--tinta)}
.de .mensajes{list-style:none;margin:20px 0 0;padding:0;display:grid;gap:0}
.de .mensajes li{display:grid;grid-template-columns:44px 1fr;gap:8px;align-items:baseline;padding:20px 0;border-top:1px solid var(--linea);font-family:"Instrument Serif",serif;font-size:clamp(24px,3.6vw,38px);line-height:1.1}
.de .mensajes li span{font-family:"IBM Plex Mono",monospace;font-size:12.5px;color:var(--suave)}
.de .dos{display:grid;gap:22px;margin-top:22px}
.de .dos h3{font-family:"IBM Plex Mono",monospace;font-weight:400;font-size:12px;color:var(--suave);margin:0 0 8px}
.de ul.simple{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.de ul.simple li{display:grid;grid-template-columns:18px 1fr;gap:6px}
.de ul.simple li::before{content:"";width:7px;height:7px;background:var(--tinta);margin-top:10px}
.de ul.simple.no li{color:var(--medio)}
.de ul.simple.no li::before{background:none;box-shadow:inset 0 0 0 1.5px var(--suave)}
.de .filas{margin-top:22px;display:grid}
.de .fila{display:grid;gap:4px;padding:16px 0;border-top:1px solid var(--linea)}
.de .fila b{font-weight:500;font-size:18px}
.de .fila i{font-style:normal;font-family:"IBM Plex Mono",monospace;font-size:12.5px;color:var(--medio)}
.de .fila em{font-family:"Instrument Serif",serif;font-style:italic;font-size:19px;color:var(--tinta)}
.de ol.pasos{list-style:none;counter-reset:p;margin:22px 0 0;padding:0;display:grid;gap:0}
.de ol.pasos li{counter-increment:p;display:grid;grid-template-columns:44px 1fr;gap:8px;padding:14px 0;border-top:1px solid var(--linea);font-size:18px}
.de ol.pasos li::before{content:counter(p,decimal-leading-zero);font-family:"IBM Plex Mono",monospace;font-size:12.5px;color:var(--suave);padding-top:5px}
.de .sigue{margin-top:8px;background:var(--tinta);color:#fff;padding:34px 24px}
.de .sigue h2{color:#fff;opacity:.6}
.de .sigue .grande{color:#fff}
.de .sigue ul{list-style:none;margin:26px 0 0;padding:0;display:grid;gap:0}
.de .sigue li{display:grid;gap:2px;padding:14px 0;border-top:1px solid rgba(255,255,255,.16)}
.de .sigue li b{font-weight:500}
.de .sigue li span{color:rgba(255,255,255,.66);font-size:15px}
.de .precio{margin-top:26px;font-family:"IBM Plex Mono",monospace;font-size:13px;color:rgba(255,255,255,.7)}
.de .boton{display:inline-flex;min-height:54px;align-items:center;justify-content:center;margin-top:18px;padding:0 26px;background:#fff;color:var(--tinta);font-weight:500;font-size:16px;text-decoration:none}
.de .boton:focus-visible{outline:2px solid #F0602A;outline-offset:3px}
.de .pie{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;margin-top:56px;padding-top:18px;border-top:1px solid var(--linea);font-family:"IBM Plex Mono",monospace;font-size:12px;color:var(--suave)}
@media(min-width:820px){
 .de .de-hoja{padding:40px 56px 120px}
 .de .parte{grid-template-columns:150px minmax(0,1fr);gap:24px;padding:84px 0}
 .de .num{font-size:64px}
 .de .tres{grid-template-columns:repeat(3,1fr)}
 .de .dos{grid-template-columns:1fr 1fr;gap:40px}
 .de .fila{grid-template-columns:200px 1fr 170px;gap:24px;align-items:baseline}
 .de .fila.tema{grid-template-columns:200px 1fr}
 .de .sigue{padding:64px 56px}
}
@media print{
 .de .luz{opacity:.25}
 .de .parte{break-inside:avoid;padding:36px 0}
 .de .boton{display:none}
 .de .de-portada{padding:9vh 0 6vh}
}
@media(prefers-reduced-motion:no-preference){.de .luz{animation:de-luz 26s linear infinite}@keyframes de-luz{to{transform:rotate(360deg)}}}
`;

function Parte({ n, titulo, children, id }: { n: number; titulo: string; children: ReactNode; id: string }) {
  return (
    <section className="parte" aria-labelledby={`de-${id}`} data-parte={id}>
      <div className="num" aria-hidden>{String(n).padStart(2, "0")}</div>
      <div>
        <h2 id={`de-${id}`}>{titulo}</h2>
        {children}
      </div>
    </section>
  );
}

const LO_QUE_SIGUE: [string, string][] = [
  ["Cómo hablas", "Qué palabras sí y cuáles no, para sonar siempre a ti."],
  ["Dónde estar", "En qué canales vale la pena y con qué ritmo, según tu tiempo."],
  ["De qué publicar", "Cuatro temas con ejemplos, para no quedarte sin ideas."],
  ["Tus primeros 30 días", "Qué hacer primero, paso a paso."],
  ["Cómo saber si funciona", "Qué mirar cada mes, sin perderte en números."],
  ["Tu banco de 18 piezas", "Imágenes y textos listos para publicar, con tus colores y tu letra."],
];

export function DocumentoEstrategia({ e, corta = false, contacto, precio, fecha }: { e: Estrategia; corta?: boolean; /** A dónde escribe quien la quiere completa. */ contacto?: string; /** «USD 180 + IVA». */ precio?: string; fecha?: string }) {
  let n = 0;
  return (
    <div className="de" data-documento-estrategia={corta ? "corta" : "completa"}>
      <style dangerouslySetInnerHTML={{ __html: CSS_DOCUMENTO }} />
      <div className="luz" aria-hidden />
      <div className="de-hoja">
        <header className="cab"><span className="marca">unmake.</span><span>{fecha ?? ""}</span></header>
        <div className="de-portada">
          <p className="que">{corta ? "Un adelanto de tu estrategia" : "Estrategia"}{e.ciudad ? ` · ${e.ciudad}` : ""}</p>
          <h1>{e.negocio}</h1>
          <p className="de-quien">{corta ? "La armamos con lo que tu negocio ya muestra en Google. Son las tres primeras partes: lo que vendes, a quién le hablas y qué decir." : "Qué decir, a quién y dónde. Y qué hacer este mes."}</p>
        </div>

        <Parte n={++n} id="esencia" titulo="Lo que vendes de verdad">
          <p className="grande" data-esencia>{e.esencia}</p>
          <p className="nota">{e.promesa}</p>
        </Parte>

        <Parte n={++n} id="publico" titulo="A quién le hablas">
          <div className="tres">
            {e.publico.map((p, i) => (
              <div className="caja" key={i}><b>{p.quien}</b><small>Qué busca</small><p>{p.busca}</p><small>Cómo decide</small><p>{p.decide}</p></div>
            ))}
          </div>
        </Parte>

        <Parte n={++n} id="mensajes" titulo="Tus tres mensajes">
          <ul className="mensajes">{e.mensajes.map((m, i) => <li key={i}><span>{String(i + 1).padStart(2, "0")}</span>{m}</li>)}</ul>
          <p className="nota">Son lo que tiene que repetirse en tu web, en tus redes y cuando respondes un mensaje.</p>
        </Parte>

        {corta ? (
          <section className="sigue" data-lo-que-sigue aria-label="Lo que sigue">
            <h2>La estrategia completa</h2>
            <p className="grande">Esto es el comienzo. Lo que sigue te dice <em>qué hacer</em>.</p>
            <ul>{LO_QUE_SIGUE.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ul>
            {precio && <p className="precio" data-precio>{precio} · lista en 5 días · una reunión para repasarla</p>}
            {contacto && <a className="boton" href={contacto} target="_blank" rel="noreferrer" data-quiero-estrategia>Quiero la estrategia completa</a>}
          </section>
        ) : (<>
          <Parte n={++n} id="voz" titulo="Cómo hablas">
            <div className="dos">
              <div><h3>Así sí</h3><ul className="simple">{e.voz.si.map((v, i) => <li key={i}>{v}</li>)}</ul></div>
              <div><h3>Así no</h3><ul className="simple no">{e.voz.no.map((v, i) => <li key={i}>{v}</li>)}</ul></div>
            </div>
          </Parte>
          <Parte n={++n} id="canales" titulo="Dónde estar">
            <div className="filas">{e.canales.map((c, i) => <div className="fila" key={i}><b>{c.canal}</b><span>{c.para}</span><i>{c.ritmo}</i></div>)}</div>
          </Parte>
          <Parte n={++n} id="temas" titulo="De qué publicar">
            <div className="filas">{e.temas.map((t, i) => <div className="fila tema" key={i}><b>{t.nombre}</b><span>{t.idea}{t.ejemplo ? <><br /><em>{t.ejemplo}</em></> : null}</span></div>)}</div>
          </Parte>
          <Parte n={++n} id="primeros" titulo="Tus primeros 30 días">
            <ol className="pasos">{e.primeros.map((p, i) => <li key={i}>{p}</li>)}</ol>
          </Parte>
          <Parte n={++n} id="medir" titulo="Cómo saber si funciona">
            <ul className="simple" style={{ marginTop: 22, fontSize: 18 }}>{e.medir.map((m, i) => <li key={i}>{m}</li>)}</ul>
          </Parte>
        </>)}

        <footer className="pie"><span>unmake.studio</span><span>{corta ? "Hecha por Unmake para ti. No la compartimos con nadie más." : `Versión ${e.version}`}</span></footer>
      </div>
    </div>
  );
}
