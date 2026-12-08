// El Jurado de las plantillas (sistema/195): la misma revisión de calidad que las entregas, sobre la página de ejemplo de cada
// plantilla. Toma cuadros de arriba abajo en escritorio y celular, se los pasa al juez y guarda la nota con sus arreglos.
// Cada plantilla es una llamada (un juez con ~10 imágenes): se califica de a una para no pasar el tiempo de una función.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import type { Browser } from "playwright";
import { carpeta } from "./almacen.ts";
import { calificarPagina, juezReal, type Juez } from "./banco.ts";
import { navegadorCapturas } from "./capturas-banco.ts";
import { ORDEN_PLANTILLAS, PLANTILLAS_MUESTRA, plantillaRetirada, type PlantillaMuestra } from "./prospectos/tipos.ts";
import type { Tono } from "./prospectos/paleta.ts";

/** Con qué negocio de ejemplo se ve cada plantilla: su tono y el grupo de fotos y textos de su rubro. */
export const EJEMPLO_JURADO: Record<PlantillaMuestra, { tono: Tono; fotos: string; rubro: string }> = {
  sonrisa: { tono: "salud", fotos: "odontologia", rubro: "odontología" },
  rocio: { tono: "belleza", fotos: "spa", rubro: "spa facial" },
  pausa: { tono: "belleza", fotos: "yoga", rubro: "estudio de pilates y yoga" },
  ocaso: { tono: "salud", fotos: "psicologia", rubro: "psicología" },
  esmalte: { tono: "salud", fotos: "odontologia", rubro: "ortodoncia" },
  piedra: { tono: "belleza", fotos: "spa", rubro: "spa" },
  arcilla: { tono: "belleza", fotos: "yoga", rubro: "estudio de yoga" },
  bruma: { tono: "salud", fotos: "dermatologia", rubro: "dermatología estética" },
  refugio: { tono: "salud", fotos: "psicologia", rubro: "psicología" },
  brotes: { tono: "salud", fotos: "pediatria", rubro: "pediatría" },
  mantel: { tono: "otro", fotos: "restaurante", rubro: "restaurante" },
  brasa: { tono: "otro", fotos: "comida", rubro: "comida rápida" },
  atelier: { tono: "belleza", fotos: "belleza", rubro: "salón de belleza" },
  navaja: { tono: "belleza", fotos: "barberia", rubro: "barbería" },
  pulso: { tono: "otro", fotos: "gimnasio", rubro: "gimnasio" },
  toga: { tono: "legal", fotos: "legal", rubro: "estudio de abogados" },
  taller: { tono: "otro", fotos: "taller", rubro: "taller de metalmecánica" },
  nitido: { tono: "salud", fotos: "medicina", rubro: "consultorio médico" },
  grafico: { tono: "otro", fotos: "comida", rubro: "comida" },
  sereno: { tono: "salud", fotos: "psicologia", rubro: "psicología" },
  mosaico: { tono: "belleza", fotos: "belleza", rubro: "belleza" },
  revista: { tono: "legal", fotos: "legal", rubro: "abogados" },
  noche: { tono: "belleza", fotos: "barberia", rubro: "barbería" },
};

/** Las que se califican: las que se reparten (las retiradas no van a clientes). */
export const PLANTILLAS_JURADO = ORDEN_PLANTILLAS.filter((x) => !plantillaRetirada(x));

export interface NotaPlantilla { nota: number; resumen: string; arreglos: string[]; fecha: string; usd?: number; /** Las tres notas que se promediaron (sistema/221). */ notas?: number[] }

/** Veces que el juez mira las mismas capturas: su nota varía casi un punto entre rondas, el promedio de tres es más estable. */
export const VECES_JURADO = 3;

const ruta = () => join(carpeta(), "_plantillas", "jurado.json");
export function leerJuradoPlantillas(): Partial<Record<PlantillaMuestra, NotaPlantilla>> {
  try { if (existsSync(ruta())) return JSON.parse(readFileSync(ruta(), "utf8")); } catch {}
  return {};
}
function guardar(pl: PlantillaMuestra, n: NotaPlantilla) {
  const todo = { ...leerJuradoPlantillas(), [pl]: n };
  mkdirSync(join(carpeta(), "_plantillas"), { recursive: true });
  const tmp = `${ruta()}.${randomUUID()}.tmp`;
  writeFileSync(tmp, JSON.stringify(todo, null, 1));
  renameSync(tmp, ruta());
}

export const urlEjemplo = (base: string, pl: PlantillaMuestra) => { const e = EJEMPLO_JURADO[pl]; return `${base.replace(/\/$/, "")}/m/ejemplo/${e.tono}/${pl}?fotos=${e.fotos}`; };

/** Cuadros de la página de arriba abajo, con las animaciones de entrada ya hechas (si no, el juez ve secciones vacías). */
export async function cuadrosDe(nav: Browser, url: string, ancho: number, cuantos: number): Promise<{ ancho: number; bytes: Buffer }[]> {
  const alto = ancho > 1000 ? 900 : 844;
  // Con movimiento (sistema/203): con «reducir movimiento» el juez veía secciones a medio armar y anotaba «sin movimiento».
  // La caída del navegador no era por peso sino por la ruta sin Chromium completo (sistema/200).
  const ctx = await nav.newContext({ viewport: { width: ancho, height: alto }, isMobile: ancho < 1000, deviceScaleFactor: 1, locale: "es-EC" });
  // Mapas, videos y medición de terceros no suman a la nota y son lo que más pesa al navegador del servidor (sistema/200).
  await ctx.route(/google\.[a-z.]+\/maps|maps\.google|maps\.googleapis|youtube|vimeo|vercel-insights|_vercel\/(insights|speed)/, (r) => r.abort());
  const p = await ctx.newPage();
  try {
    await p.goto(url, { waitUntil: "domcontentloaded", timeout: 45_000 });
    await p.waitForTimeout(3000);
    const total = await p.evaluate(() => document.documentElement.scrollHeight);
    // Recorrer la página una vez hace que aparezca todo lo que entra al bajar.
    for (let y = 0; y < total; y += Math.round(alto * 0.8)) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(120); }
    // Las fotos llegan al bajar: se esperan antes de tomar los cuadros (sin trabar si una no carga).
    await p.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
    // Las fotos son de carga diferida (sistema/203): sin esto el juez veía huecos donde la foto aún no llegaba.
    await p.evaluate(async () => {
      const imgs = [...document.images];
      imgs.forEach((i) => { i.loading = "eager"; });
      await Promise.race([Promise.all(imgs.map((i) => (i.complete ? null : new Promise((r) => { i.addEventListener("load", r, { once: true }); i.addEventListener("error", r, { once: true }); })))), new Promise((r) => setTimeout(r, 10_000))]);
    }).catch(() => {});
    const out: { ancho: number; bytes: Buffer }[] = [];
    for (let i = 0; i < cuantos; i++) {
      const y = Math.round((Math.max(0, total - alto) * i) / Math.max(1, cuantos - 1));
      await p.evaluate((v) => scrollTo(0, v), y);
      // 1,4 s (sistema/224): con 0,5 s el juez fotografiaba secciones a medio aparecer (borrosas o a medio revelar) y lo anotaba como falla.
      await p.waitForTimeout(1400);
      out.push({ ancho, bytes: await p.screenshot({ type: "jpeg", quality: 70 }) });
    }
    return out;
  } finally { await ctx.close(); }
}

const caido = (e: unknown) => /has been closed|Target closed|disconnected|crash/i.test(String((e as Error)?.message ?? e));
async function conNavegador<T>(abrir: (() => Promise<Browser>) | undefined, fn: (nav: Browser) => Promise<T>): Promise<T> {
  for (let intento = 1; ; intento++) {
    const nav = await (abrir ?? navegadorCapturas)();
    try { return await fn(nav); }
    catch (e) { if (intento >= 2 || !caido(e)) throw intento >= 2 && caido(e) ? new Error("El navegador del servidor se cayó dos veces con esta página. Prueba otra vez en un rato.") : e; }
    finally { await nav.close().catch(() => {}); }
  }
}

/** Califica una plantilla con el Jurado y guarda la nota. `base`: la dirección del estudio (de ahí salen las páginas de ejemplo). */
export async function calificarPlantilla(pl: PlantillaMuestra, base: string, o: { navegador?: () => Promise<Browser>; juez?: Juez } = {}): Promise<NotaPlantilla> {
  if (!EJEMPLO_JURADO[pl]) throw new Error("Esa plantilla no existe.");
  // En Vercel el navegador corre en un solo proceso y una página pesada lo tumba (sistema/196): un navegador por tamaño
  // y, si se cae, se intenta una vez más con uno nuevo.
  const url = urlEjemplo(base, pl);
  const capturas = [...await conNavegador(o.navegador, (nav) => cuadrosDe(nav, url, 1440, 6)), ...await conNavegador(o.navegador, (nav) => cuadrosDe(nav, url, 390, 4))];
  const e = EJEMPLO_JURADO[pl];
  const pedido = { capturas, descripcion: `Plantilla «${PLANTILLAS_MUESTRA[pl].nombre}» para ${e.rubro}. ${PLANTILLAS_MUESTRA[pl].idea}`.trim() };
  // Tres miradas a las mismas capturas, a la vez (sistema/221): nota promedio; el resumen y los arreglos, los de la mirada más cercana al promedio.
  const rs = await Promise.all(Array.from({ length: VECES_JURADO }, () => calificarPagina(pedido, o.juez ?? juezReal)));
  const notas = rs.map((x) => Math.round(x.nota * 10) / 10);
  const media = notas.reduce((a, b) => a + b, 0) / notas.length;
  const r = rs.reduce((m, x) => (Math.abs(x.nota - media) < Math.abs(m.nota - media) ? x : m));
  const usd = rs.reduce((a, x) => a + (x.usd ?? 0), 0);
  const n: NotaPlantilla = { nota: Math.round(media * 10) / 10, notas, resumen: r.resumen, arreglos: r.arreglos, fecha: new Date().toISOString(), ...(usd ? { usd: Math.round(usd * 1000) / 1000 } : {}) };
  guardar(pl, n);
  return n;
}
