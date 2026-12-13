// La página propia de un caso (web/186), en HTML puro como la portada: sin el JS de Next, carga en un instante.
// Se puede compartir y la encuentran Google y la IA. Mismo lenguaje que la ventana del caso en la portada.
import { CASOS, type Caso } from "./casos";

const CSS = `
@font-face{font-family:'Instrument Serif';src:url(/fuentes/instrument-serif-latin-400-normal.woff2) format('woff2');font-display:swap}
@font-face{font-family:'Instrument Serif';src:url(/fuentes/instrument-serif-latin-400-italic.woff2) format('woff2');font-style:italic;font-display:swap}
@font-face{font-family:'IBM Plex Mono';src:url(/fuentes/ibm-plex-mono-latin-400-normal.woff2) format('woff2');font-display:swap}
@font-face{font-family:'Unmake Line';src:url(/fuentes/UnmakeLine-Regular.woff2) format('woff2');font-display:swap}
.cs{--pad:clamp(20px,6vw,100px);min-height:100vh;background:#F4EFE9;color:#0E0C0C;font:400 17px/1.55 'IBM Plex Sans',system-ui,sans-serif;position:relative;overflow:hidden}
.cs a{color:inherit}
.cs .m{font:13px/1.4 'IBM Plex Mono',monospace;color:#6E6660}
.cs-top{display:grid;grid-template-columns:1fr auto auto;gap:24px;align-items:center;padding:28px var(--pad)}
.cs-top .lt{font:400 24px/1 'Unmake Line',sans-serif;text-decoration:none}
.cs-btn{display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:0 16px;border:1px solid #0E0C0C;text-decoration:none;font:13px/1 'IBM Plex Mono',monospace}
.cs-btn:hover{background:#0E0C0C;color:#F4EFE9}
.cs-btn.lleno{background:#0E0C0C;color:#F4EFE9}.cs-btn.lleno:hover{background:transparent;color:#0E0C0C}
.cs-hero{display:grid;gap:clamp(24px,4vh,48px);padding:clamp(40px,10vh,120px) var(--pad) 40px}.cs-hero .cs-dat{max-width:900px}
.cs h1{margin:0;font:400 clamp(64px,12vw,200px)/.85 'Instrument Serif',serif;overflow-wrap:anywhere;letter-spacing:-.02em}
.cs h1 i{font-style:italic}
.cs-dat{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;border-top:1px solid rgba(14,12,12,.2);padding-top:18px}
.cs-dat ul{list-style:none;margin:6px 0 0;padding:0;font-size:15px;line-height:1.5}.cs-dat p{margin:6px 0 0;font-size:15px}
.cs-img{padding:0 var(--pad)}.cs-img img{display:block;width:100%;height:auto;background:#0E0C0C}
.cs-luz{height:clamp(260px,50vh,520px)}
.cs-txt{padding:clamp(48px,9vh,110px) var(--pad);display:grid;grid-template-columns:minmax(0,4fr) minmax(0,7fr);gap:clamp(24px,4vw,64px)}
.cs-txt p.big{margin:0;font-size:clamp(22px,2.2vw,32px);line-height:1.4;max-width:34ch}
.cs-imgs{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px;padding:0 var(--pad) 40px}.cs-imgs img{width:100%;height:auto;display:block}
.cs-sig{display:block;padding:clamp(48px,10vh,120px) var(--pad);border-top:1px solid rgba(14,12,12,.2);text-decoration:none}
.cs-sig b{display:block;font:400 clamp(56px,10vw,160px)/.9 'Instrument Serif',serif}.cs-sig b i{font-style:italic}
.cs-sig:hover b{opacity:.7}
.cs-fin{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center;padding:28px var(--pad) 40px}
@media(max-width:760px){.cs-txt{grid-template-columns:1fr}.cs-dat{grid-template-columns:1fr 1fr}.cs-top{grid-template-columns:1fr auto}.cs-top .m{display:none}}
`;

const esc = (t: string) => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function htmlCaso(caso: Caso, en = false): string {
  const i = CASOS.findIndex((c) => c.slug === caso.slug);
  const sig = CASOS[(i + 1) % CASOS.length];
  const base = en ? "/en" : "";
  const t = (es: string, ing: string) => (en ? ing : es);
  const nombre = caso.a + caso.b;
  const texto = en ? caso.texto_en : caso.texto;
  const url = `https://unmake.studio${base}/casos/${caso.slug}`;
  const titulo = en ? `${nombre} — a case by Unmake` : `${nombre} — caso de Unmake`;
  const luz = `radial-gradient(55% 45% at 100% 0%, ${caso.luz[0]}38, transparent 70%), radial-gradient(50% 45% at 0% 100%, ${caso.luz[1]}30, transparent 70%), #F4EFE9`;
  const ld = {
    "@context": "https://schema.org", "@type": "CreativeWork", name: nombre, dateCreated: caso.anio, description: texto, inLanguage: en ? "en" : "es", url,
    creator: { "@type": "Organization", "@id": "https://unmake.studio/#unmake", name: "Unmake", url: "https://unmake.studio" },
    ...(caso.hero ? { image: `https://unmake.studio${caso.hero}` } : {}),
  };
  const img = caso.hero
    ? `<img src="${caso.hero}" alt="${esc(t(`La web de ${nombre}`, `${nombre}'s website`))}" width="1400" height="700" fetchpriority="high">`
    : `<div class="cs-luz" aria-hidden="true" style="background:radial-gradient(60% 70% at 50% 55%, ${caso.luz[0]}, ${caso.luz[1]}88 45%, #0E0C0C 100%)"></div>`;
  return `<!DOCTYPE html><html lang="${en ? "en" : "es"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#F4EFE9">
<title>${esc(titulo)}</title><meta name="description" content="${esc(texto)}"><link rel="canonical" href="${url}">
<link rel="alternate" hreflang="es" href="https://unmake.studio/casos/${caso.slug}"><link rel="alternate" hreflang="en" href="https://unmake.studio/en/casos/${caso.slug}">
<meta property="og:type" content="article"><meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(texto)}"><meta property="og:url" content="${url}"><meta property="og:image" content="https://unmake.studio${caso.hero ?? "/opengraph-image"}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-icon.png">
<link rel="preload" href="/fuentes/instrument-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fuentes/instrument-serif-latin-400-italic.woff2" as="font" type="font/woff2" crossorigin>
<style>@font-face{font-family:'IBM Plex Sans';src:url(/fuentes/ibm-plex-sans-latin-400-normal.woff2) format('woff2');font-display:swap}body{margin:0}*{box-sizing:border-box}${CSS}</style>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script></head><body>
<main class="cs" style="background:${luz}">
<nav class="cs-top" aria-label="${t("Caso", "Case")}"><a class="lt" href="${base}/" aria-label="${t("Unmake, volver a la portada", "Unmake, back home")}">unmake.</a><span class="m">${t("caso", "case")} ${String(i + 1).padStart(2, "0")} · ${caso.anio}</span><a class="cs-btn" href="${base}/#trabajo">← ${t("todo el trabajo", "all work")}</a></nav>
<header class="cs-hero"><h1 aria-label="${esc(nombre)}">${esc(caso.a)}<i>${esc(caso.b)}</i></h1>
<div class="cs-dat"><div><span class="m">${t("año", "year")}</span><p>©${caso.anio}</p></div><div><span class="m">${t("qué hicimos", "what we did")}</span><ul>${(en ? caso.servicios_en : caso.servicios).map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div><div><span class="m">${t("sector", "sector")}</span><p>${esc(en ? caso.sector_en : caso.sector)}</p></div></div></header>
<div class="cs-img">${img}</div>
<section class="cs-txt"><span class="m">${t("el proyecto", "the project")}</span><div><p class="big">${esc(texto)}</p>${caso.web ? `<p style="margin:40px 0 0"><a class="cs-btn lleno" href="${esc(caso.web)}" target="_blank" rel="noopener">${t("ver la web", "see the website")} ↗</a></p>` : ""}</div></section>
${caso.imagenes.length ? `<div class="cs-imgs">${caso.imagenes.map((u) => `<img src="${u}" alt="" loading="lazy">`).join("")}</div>` : ""}
<a class="cs-sig" href="${base}/casos/${sig.slug}"><span class="m">${t("siguiente caso", "next case")} →</span><b>${esc(sig.a)}<i>${esc(sig.b)}</i></b></a>
<footer class="cs-fin"><span class="m">unmake. ${t("agencia de estrategia, diseño y tecnología", "strategy, design and technology agency")}</span><a class="cs-btn lleno" href="${base}/#contacto">${t("cuéntanos tu proyecto", "tell us about your project")}</a></footer>
</main>
<script>(()=>{if(navigator.doNotTrack==='1')return;let o;try{if(document.referrer){const h=new URL(document.referrer).hostname;if(h!==location.hostname)o=h.replace(/^www\\./,'');}}catch(e){}const b=JSON.stringify({e:'vista',ruta:location.pathname,idioma:'${en ? "en" : "es"}',equipo:matchMedia('(pointer: coarse)').matches?'celular':'escritorio',origen:o});try{navigator.sendBeacon('/api/medir',new Blob([b],{type:'application/json'}))}catch(e){}})();</script>
</body></html>`;
}
