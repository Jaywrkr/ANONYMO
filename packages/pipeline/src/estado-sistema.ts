// El estado del sistema (sistema/78): errores recientes, cuánto se usó Google hoy y el último respaldo.
// Lo lee la página «Estado del sistema». Vive en la nube privada (_estado/lista/estado.json), nunca en el repo.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { carpeta } from "./almacen.ts";
import { leerSuelto, nubeActiva, subirSuelto } from "./nube.ts";

export interface ErrorSistema { cuando: string; donde: string; que: string }
export interface EstadoSistema {
  errores: ErrorSistema[];
  /** Consultas a Google Maps del día (hora de Cuenca). */
  google: { dia: string; consultas: number };
  respaldo?: { cuando: string; ranura: string; archivos: number; faltaron: string[]; comprobada?: boolean; malos?: string[] };
}

const REL = "_estado/lista/estado.json";
const local = (rel: string) => join(carpeta(), rel);
export const diaCuenca = (d = new Date()) => d.toLocaleDateString("en-CA", { timeZone: "America/Guayaquil" });

async function leerTexto(rel: string): Promise<string | undefined> {
  if (nubeActiva()) {
    const b = await leerSuelto(rel);
    return b ? Buffer.from(b).toString("utf8") : undefined;
  }
  return existsSync(local(rel)) ? readFileSync(local(rel), "utf8") : undefined;
}

async function escribirTexto(rel: string, texto: string) {
  if (nubeActiva()) return subirSuelto(rel, new TextEncoder().encode(texto), "application/json");
  mkdirSync(dirname(local(rel)), { recursive: true });
  writeFileSync(`${local(rel)}.tmp`, texto);
  renameSync(`${local(rel)}.tmp`, local(rel));
}

export async function leerEstado(): Promise<EstadoSistema> {
  const t = await leerTexto(REL);
  const e = t ? (JSON.parse(t) as Partial<EstadoSistema>) : {};
  return { errores: e.errores ?? [], google: e.google ?? { dia: diaCuenca(), consultas: 0 }, respaldo: e.respaldo };
}

async function cambiarEstado(fn: (e: EstadoSistema) => void) {
  const e = await leerEstado();
  fn(e);
  await escribirTexto(REL, JSON.stringify(e, null, 1));
  return e;
}

/** Anota un error para la página de estado. Nunca lanza: anotar un error no debe causar otro. Guarda los 30 últimos. */
export async function anotarError(donde: string, que: string) {
  try {
    await cambiarEstado((e) => { e.errores = [{ cuando: new Date().toISOString(), donde, que: que.slice(0, 300) }, ...e.errores].slice(0, 30); });
  } catch { /* sin nube no hay dónde anotarlo */ }
}

/** Suma consultas a Google del día; al cambiar de día empieza en cero. */
export async function contarGoogle(n: number) {
  if (n <= 0) return;
  try {
    await cambiarEstado((e) => { const hoy = diaCuenca(); e.google = { dia: hoy, consultas: (e.google.dia === hoy ? e.google.consultas : 0) + n }; });
  } catch { /* el conteo es orientativo */ }
}

/** Lo que se respalda cada día: las listas que no son proyectos y que no se pueden rehacer. */
export const ARCHIVOS_RESPALDO: [string, string][] = [
  ["_prospectos/lista/lista.json", "prospectos.json"],
  ["_clientes/lista/fichas.json", "fichas.json"],
  ["_guiones/lista/guiones.json", "guiones.json"],
  ["_avisos/lista/celulares.json", "celulares.json"],
  // Desde sistema/170 también los dominios propios de los clientes y el plan de contenido (tampoco se pueden rehacer).
  ["_dominios/indice/dominios.json", "dominios.json"],
  ["_contenido/lista/meses.json", "contenido-meses.json"],
  ["_contenido/lista/piezas-faro.json", "piezas-faro.json"],
];

/** Cuántos registros tiene una lista (para comparar la copia con el original sin mirar su contenido). */
function contar(t: string): number {
  const j = JSON.parse(t) as unknown;
  if (Array.isArray(j)) return j.length;
  if (j && typeof j === "object") {
    const o = j as Record<string, unknown>;
    for (const k of ["prospectos", "fichas", "guiones", "celulares", "meses", "piezas"]) {
      const v = o[k];
      if (Array.isArray(v)) return v.length;
      if (v && typeof v === "object") return Object.keys(v).length;
    }
    return Object.keys(o).length;
  }
  return 0;
}

/** 14 ranuras que rotan por día: siempre hay copia de las últimas dos semanas y nunca hace falta borrar nada. */
export const ranuraRespaldo = (d = new Date()) => `dia-${String(Math.floor(Date.parse(`${diaCuenca(d)}T12:00:00Z`) / 86_400_000) % 14).padStart(2, "0")}`;

/** Copia las listas a _respaldos/<ranura>/. Devuelve qué copió y qué no existía todavía. */
export async function respaldar(d = new Date()) {
  const ranura = ranuraRespaldo(d);
  let archivos = 0;
  const faltaron: string[] = [];
  const malos: string[] = [];
  for (const [rel, nombre] of ARCHIVOS_RESPALDO) {
    const t = await leerTexto(rel);
    if (t === undefined) { faltaron.push(nombre); continue; }
    await escribirTexto(`_respaldos/${ranura}/${nombre}`, t);
    archivos++;
    // Comprobada (sistema/170): se vuelve a leer la copia y tiene que ser igual al original y leerse bien.
    const vuelta = await leerTexto(`_respaldos/${ranura}/${nombre}`);
    let bien = vuelta === t;
    try { if (bien) contar(t); } catch { bien = false; }
    if (!bien) malos.push(nombre);
  }
  const respaldo = { cuando: d.toISOString(), ranura, archivos, faltaron, comprobada: malos.length === 0, malos };
  await cambiarEstado((e) => { e.respaldo = respaldo; });
  return respaldo;
}

export interface PruebaRestauracion { ranura: string; archivos: { nombre: string; ok: boolean; registros: number; original: number; motivo?: string }[] }

/**
 * Prueba de restaurar (sistema/170) sin tocar nada real: lee cada archivo de la copia, lo escribe en una carpeta aparte
 * (_restaurado/<ranura>/), lo vuelve a leer y cuenta sus registros. Los compara con la lista de hoy para ver que la copia
 * tiene lo que debería (puede tener menos si hoy se agregaron cosas).
 */
export async function probarRestauracion(ranura = ranuraRespaldo()): Promise<PruebaRestauracion> {
  if (!/^dia-\d{2}$/.test(ranura)) throw new Error("Ranura no válida.");
  const archivos: PruebaRestauracion["archivos"] = [];
  for (const [rel, nombre] of ARCHIVOS_RESPALDO) {
    const copia = await leerTexto(`_respaldos/${ranura}/${nombre}`);
    const hoy = await leerTexto(rel);
    const original = hoy ? (() => { try { return contar(hoy); } catch { return 0; } })() : 0;
    if (copia === undefined) { archivos.push({ nombre, ok: hoy === undefined, registros: 0, original, motivo: hoy === undefined ? "No existe todavía." : "No está en la copia." }); continue; }
    try {
      const registros = contar(copia);
      await escribirTexto(`_restaurado/${ranura}/${nombre}`, copia);
      const vuelta = await leerTexto(`_restaurado/${ranura}/${nombre}`);
      archivos.push({ nombre, ok: vuelta === copia, registros, original, ...(vuelta === copia ? {} : { motivo: "La copia restaurada no quedó igual." }) });
    } catch {
      archivos.push({ nombre, ok: false, registros: 0, original, motivo: "La copia no se puede leer." });
    }
  }
  return { ranura, archivos };
}

/**
 * Restaurar de verdad (solo a mano, en una emergencia: scripts/restaurar-respaldo.ts --de-verdad). Antes de pisar nada,
 * guarda lo que hay hoy en _respaldos/antes-de-restaurar-<fecha>/ para poder volver atrás.
 */
export async function restaurarRespaldo(ranura: string, nombres?: string[]) {
  if (!/^dia-\d{2}$/.test(ranura)) throw new Error("Ranura no válida.");
  const sello = new Date().toISOString().replace(/[:.]/g, "-");
  const hecho: string[] = [];
  for (const [rel, nombre] of ARCHIVOS_RESPALDO) {
    if (nombres && !nombres.includes(nombre)) continue;
    const copia = await leerTexto(`_respaldos/${ranura}/${nombre}`);
    if (copia === undefined) continue;
    contar(copia); // si la copia está dañada, falla antes de tocar nada
    const hoy = await leerTexto(rel);
    if (hoy !== undefined) await escribirTexto(`_respaldos/antes-de-restaurar-${sello}/${nombre}`, hoy);
    await escribirTexto(rel, copia);
    hecho.push(nombre);
  }
  return { ranura, hecho, antes: `_respaldos/antes-de-restaurar-${sello}/` };
}
