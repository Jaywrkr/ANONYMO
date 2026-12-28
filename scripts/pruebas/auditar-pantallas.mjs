// Auditoría de la interfaz (sistema/116): captura todas las pantallas del estudio en escritorio y celular
// y mide lo que se puede medir: alto de la página, tamaños de letra, botones visibles, desbordes de lado.
// Uso: node scripts/pruebas/auditar-pantallas.mjs [carpeta]   (con nube.sh levantado y algo de datos)
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";
const B = "http://127.0.0.1:3100";
const dir = process.argv[2] ?? "/tmp/auditoria"; mkdirSync(dir, { recursive: true });
const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const ctx = await nav.newContext({ viewport: { width: 1360, height: 900 } });
const p = await ctx.newPage();
await p.goto(`${B}/entrar`); await p.check('input[name="quien"][value="jay"]', { force: true }); await p.fill('input[name="clave"]', "prueba-clave-jay"); await p.click("text=Entrar al estudio"); await p.waitForURL(/estudio$/);
const fijas = ["/estudio", "/estudio?vista=completa", "/estudio/nuevo", "/estudio/clientes", "/estudio/clientes/nuevos", "/estudio/clientes/tanda", "/estudio/clientes/tablero", "/estudio/clientes/plantillas", "/estudio/contenido", "/estudio/video", "/estudio/video/marcas", "/estudio/biblioteca", "/estudio/oficina", "/estudio/estado", "/estudio/gasto", "/estudio/criterio", "/estudio/banco", "/estudio/conexiones", "/estudio/analitica", "/estudio/papelera", "/estudio/semana", "/estudio/semana?de=todos", "/estudio/ventas", "/estudio/ventas?ver=entregada", "/estudio/ventas/nueva", "/estudio/produccion", "/estudio/dinero", "/estudio/oferta", "/estudio/casos", "/estudio/configuracion", "/estudio/clientes/hoy", "/estudio/clientes/cobros"];
const enlaces = async (url, re) => { await p.goto(B + url); return [...new Set((await p.locator("a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href")))).filter((h) => re.test(h ?? "")))]; };
const dinamicas = [];
const proy = (await enlaces("/estudio?vista=completa", /^\/estudio\/[a-z0-9-]+$/)).filter((h) => !fijas.some((f) => f.split("?")[0] === h) && !/\/(nuevo|clientes|contenido|video|biblioteca|oficina|estado|gasto|criterio|banco|conexiones|analitica|papelera)$/.test(h))[0];
if (proy) dinamicas.push(proy, ...["atlas", "avisos", "calidad", "direcciones", "guardados", "propuesta", "revisar", "web"].map((t) => `${proy}/${t}`));
const cli = (await enlaces("/estudio/clientes", /^\/estudio\/cliente\/[^/?]+$/))[0]; if (cli) dinamicas.push(cli);
const mes = (await enlaces("/estudio/contenido", /^\/estudio\/contenido\/[^/?]+$/))[0]; if (mes) dinamicas.push(mes);
const vid = (await enlaces("/estudio/video", /^\/estudio\/video\/(?!marcas)[^/?]+$/))[0]; if (vid) dinamicas.push(vid);
// Las pantallas de la empresa (sistema/241): una venta en trabajo, una propuesta, las hojas de producción y lo que ve el cliente.
const vts = await enlaces("/estudio/ventas", /^\/estudio\/ventas\/(?!nueva)[^/?]+$/); dinamicas.push(...vts.slice(0, 3));
const hojas = await enlaces("/estudio/produccion", /^\/estudio\/produccion\/[^/?]+\/[a-z]+$/); dinamicas.push(...hojas);
for (const v of vts) { await p.goto(B + v); const pub = await p.locator("[data-ver-propuesta]").getAttribute("href", { timeout: 1500 }).catch(() => null); if (pub) { dinamicas.push(pub.split("?")[0]); break; } }
const filas = [];
const medir = async (pg) => pg.evaluate(() => {
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const main = document.querySelector("main") ?? document.body;
  const tam = [...main.querySelectorAll("h1,h2,h3,p,a,button,span,li,label")].filter(vis).map((e) => parseFloat(getComputedStyle(e).fontSize));
  const botones = [...main.querySelectorAll("button,a[class*='rounded']")].filter(vis);
  const toque = [...main.querySelectorAll("a,button,input:not([type=hidden]),select,summary")].filter(vis).filter((e) => { const r = e.getBoundingClientRect(); const st = getComputedStyle(e); if (st.opacity === "0" || e.closest("[aria-hidden=true]") || e.classList.contains("sr-only") || e.type === "radio" || e.type === "checkbox") return false; if (e.tagName === "A" && st.display === "inline" && !e.className.includes("min-h")) return false; return r.height < 36 || r.width < 28; });
  const chicas = [...main.querySelectorAll("p,span,a,button,li,label,td,th")].filter(vis).filter((e) => e.childElementCount === 0 && (e.textContent ?? "").trim().length > 1 && parseFloat(getComputedStyle(e).fontSize) < 12);
  const sueltos = [...main.querySelectorAll("a")].filter(vis).filter((e) => getComputedStyle(e).textDecorationLine.includes("underline") && getComputedStyle(e).display === "inline").length;
  const extra = { toque: toque.length, toqueEj: toque.slice(0, 4).map((e) => (e.getAttribute("aria-label") || e.textContent || e.tagName).trim().slice(0, 24)).join(" · "), chicas: chicas.length, chicasEj: chicas.slice(0, 3).map((e) => (e.textContent ?? "").trim().slice(0, 20)).join(" · "), nativos: [...main.querySelectorAll("select")].filter(vis).length, sueltos };
  return { ...extra, alto: document.documentElement.scrollHeight, ancho: document.documentElement.scrollWidth, tamanos: [...new Set(tam.map(Math.round))].sort((a, b) => a - b).join(","), botones: botones.length, palabras: (main.innerText.match(/\S+/g) ?? []).length, h1: [...main.querySelectorAll("h1")].map((h) => getComputedStyle(h).fontSize).join(" ") };
});
const cel = await nav.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, storageState: await ctx.storageState() });
for (const ruta of [...fijas, ...dinamicas]) {
  const nombre = ruta.replace(/^\/estudio\/?/, "").replace(/[/?=]/g, "_") || "inicio";
  try {
    await p.goto(B + ruta, { waitUntil: "networkidle", timeout: 30000 }).catch(() => {});
    const e = await medir(p); await p.screenshot({ path: join(dir, `e-${nombre}.png`), fullPage: true });
    await cel.goto(B + ruta, { waitUntil: "networkidle", timeout: 30000 }).catch(() => {});
    const c = await medir(cel); await cel.screenshot({ path: join(dir, `c-${nombre}.png`), fullPage: true });
    filas.push({ ruta, escritorio: e, celular: c });
    console.log(`${ruta}\n  escritorio alto ${e.alto} · ${e.palabras} palabras · ${e.botones} botones · h1 ${e.h1} · letras ${e.tamanos}\n  celular alto ${c.alto} · ancho ${c.ancho} · ${c.palabras} palabras · ${c.botones} botones`);
  } catch (x) { console.log(ruta, "falló", x.message); }
}
// Lo que hay que mirar (sistema/241): desbordes, toques chicos en el celular, letra muy chica y selectores nativos.
console.log("\n── Para revisar ──");
for (const x of filas) { const c = x.celular, e = x.escritorio; const m = [c.ancho > 391 ? `se desborda (${c.ancho})` : "", c.toque ? `${c.toque} toques chicos (${c.toqueEj})` : "", c.chicas ? `${c.chicas} letras <12 (${c.chicasEj})` : "", c.nativos ? `${c.nativos} selectores nativos` : "", c.alto > 6000 ? `muy larga en celular (${c.alto})` : "", e.sueltos > 6 ? `${e.sueltos} enlaces sueltos` : ""].filter(Boolean); if (m.length) console.log(`${x.ruta}: ${m.join("; ")}`); }
writeFileSync(join(dir, "medidas.json"), JSON.stringify(filas, null, 1));
await nav.close();
