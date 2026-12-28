// La semana de Jay y de Luna (sistema/235): todo lo que cada uno tiene que hacer, en un solo lugar.
// Junta dos cosas: las tareas que escriben a mano (con dueño, fecha y cliente) y los pasos pendientes de cada venta
// en trabajo. Las que el estudio crea solo (seguimientos, cobros, entregas) entran en sistema/236 por `extras`.
// La lista de tareas vive en la nube privada (o en proyectos/_tareas en tu máquina). Nunca en el repo.
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { carpeta } from "./almacen.ts";
import { fechaValida, hoyEcuador } from "./cobros.ts";
import { leerSuelto, nubeActiva, subirSuelto } from "./nube.ts";
import { avanceVenta, debeVenta, totalesVenta, type ListaVentas, type Socio } from "./ventas.ts";

export interface Tarea {
  id: string;
  texto: string;
  quien: Socio;
  /** Para cuándo: AAAA-MM-DD. Sin fecha queda en «Sin fecha». */
  fecha?: string;
  cliente?: string;
  hecho?: string;
  hechoPor?: Socio;
  creada: string;
  por: Socio;
}
export interface ListaTareas { actualizado: string; tareas: Record<string, Tarea> }

const REL = "_tareas/lista/lista.json";
const local = () => join(carpeta(), REL);
const vacia = (): ListaTareas => ({ actualizado: new Date().toISOString(), tareas: {} });
async function leerTexto(): Promise<string | undefined> {
  if (nubeActiva()) { const b = await leerSuelto(REL); return b ? Buffer.from(b).toString("utf8") : undefined; }
  return existsSync(local()) ? readFileSync(local(), "utf8") : undefined;
}
const desdeTexto = (t?: string): ListaTareas => { if (!t) return vacia(); try { const l = JSON.parse(t) as ListaTareas; return { ...vacia(), ...l, tareas: l.tareas ?? {} }; } catch { return vacia(); } };
export async function leerTareas(): Promise<ListaTareas> { return desdeTexto(await leerTexto()); }
async function guardar(l: ListaTareas) {
  l.actualizado = new Date().toISOString();
  const json = JSON.stringify(l, null, 1);
  if (nubeActiva()) return subirSuelto(REL, new TextEncoder().encode(json), "application/json");
  mkdirSync(join(carpeta(), "_tareas", "lista"), { recursive: true });
  writeFileSync(`${local()}.tmp`, json);
  renameSync(`${local()}.tmp`, local());
}
let cola: Promise<unknown> = Promise.resolve();
/** Cambia la lista sin pisar lo que el otro guardó al mismo tiempo. */
export function cambiarTareas<T>(fn: (l: ListaTareas) => T | Promise<T>, intentos = 6): Promise<{ lista: ListaTareas; valor: T }> {
  const turno = cola.then(async () => {
    for (let i = 0; i < intentos; i++) {
      const antes = await leerTexto();
      const l = desdeTexto(antes);
      const valor = await fn(l);
      if ((await leerTexto()) !== antes) { await new Promise((r) => setTimeout(r, 60 * 2 ** i + Math.random() * 120)); continue; }
      await guardar(l);
      return { lista: l, valor };
    }
    throw new Error("Alguien guardó al mismo tiempo. Intenta de nuevo en unos segundos.");
  });
  cola = turno.catch(() => undefined);
  return turno;
}

const socio = (x: unknown, otro: Socio): Socio => (x === "jay" || x === "luna" ? x : otro);
/** Las hechas hace más de 60 días se van solas: la lista no crece para siempre. */
function podar(l: ListaTareas, ahora: Date) {
  const tope = new Date(ahora.getTime() - 60 * 86_400_000).toISOString();
  for (const t of Object.values(l.tareas)) if (t.hecho && t.hecho < tope) delete l.tareas[t.id];
}
export function crearTarea(l: ListaTareas, d: { texto: string; quien?: string; fecha?: string; cliente?: string }, por: Socio, ahora = new Date()): Tarea {
  const texto = d.texto.replace(/\s+/g, " ").trim().slice(0, 160);
  if (texto.length < 2) throw new Error("Escribe qué hay que hacer.");
  if (d.fecha && !fechaValida(d.fecha)) throw new Error("Esa fecha no se entiende.");
  podar(l, ahora);
  const t: Tarea = { id: `t-${randomBytes(5).toString("hex")}`, texto, quien: socio(d.quien, por), fecha: d.fecha || undefined, cliente: d.cliente?.trim().slice(0, 80) || undefined, creada: ahora.toISOString(), por };
  l.tareas[t.id] = t;
  return t;
}
const pedir = (l: ListaTareas, id: string) => { const t = l.tareas[id]; if (!t) throw new Error("Esa tarea ya no existe."); return t; };
export function marcarTarea(l: ListaTareas, id: string, hecho: boolean, por: Socio, ahora = new Date()): Tarea {
  const t = pedir(l, id);
  if (hecho) { t.hecho = ahora.toISOString(); t.hechoPor = por; } else { delete t.hecho; delete t.hechoPor; }
  return t;
}
export function editarTarea(l: ListaTareas, id: string, c: { texto?: string; quien?: string; fecha?: string }): Tarea {
  const t = pedir(l, id);
  if (c.texto !== undefined) { const x = c.texto.replace(/\s+/g, " ").trim().slice(0, 160); if (x.length >= 2) t.texto = x; }
  if (c.quien !== undefined) t.quien = socio(c.quien, t.quien);
  if (c.fecha !== undefined) { if (c.fecha && !fechaValida(c.fecha)) throw new Error("Esa fecha no se entiende."); t.fecha = c.fecha || undefined; }
  return t;
}
export function quitarTarea(l: ListaTareas, id: string) { delete l.tareas[id]; }

// ── La semana: todo junto, de donde venga ───────────────────────────────────────────────────────────────
export type OrigenCosa = "propia" | "paso" | "seguir" | "cobro" | "entrega" | "web";
/** Una cosa por hacer, venga de donde venga. `marcable`: se tacha aquí mismo; si no, se resuelve en su pantalla (`href`). */
export interface Cosa { clave: string; origen: OrigenCosa; texto: string; cliente?: string; quien: Socio; fecha?: string; href: string; marcable: boolean; hecho?: string; venta?: string; paso?: string; tarea?: string }

export function cosasPorHacer({ ventas, tareas, extras = [] }: { ventas: ListaVentas; tareas: ListaTareas; extras?: Cosa[] }): Cosa[] {
  const cosas: Cosa[] = [];
  for (const t of Object.values(tareas.tareas)) if (!t.hecho) cosas.push({ clave: `tarea:${t.id}`, origen: "propia", texto: t.texto, cliente: t.cliente, quien: t.quien, fecha: t.fecha, href: "/estudio/semana", marcable: true, tarea: t.id });
  for (const v of Object.values(ventas.ventas)) {
    if (v.estado !== "aceptada") continue;
    for (const p of v.pasos) if (!p.hecho) cosas.push({ clave: `paso:${v.id}:${p.id}`, origen: "paso", texto: p.texto, cliente: v.cliente, quien: p.quien, fecha: p.fecha, href: `/estudio/ventas/${v.id}`, marcable: true, venta: v.id, paso: p.id });
  }
  cosas.push(...extras);
  return cosas.sort((a, b) => (a.fecha ?? "9999").localeCompare(b.fecha ?? "9999") || a.texto.localeCompare(b.texto, "es"));
}

/** Lo que cada uno tachó en un día: así se sabe qué se hizo sin tener que acordarse. */
export function hechasElDia({ ventas, tareas }: { ventas: ListaVentas; tareas: ListaTareas }, dia = hoyEcuador()): Cosa[] {
  const del = (iso?: string) => !!iso && hoyEcuador(new Date(iso)) === dia;
  const cosas: Cosa[] = [];
  for (const t of Object.values(tareas.tareas)) if (del(t.hecho)) cosas.push({ clave: `tarea:${t.id}`, origen: "propia", texto: t.texto, cliente: t.cliente, quien: t.hechoPor ?? t.quien, fecha: t.fecha, href: "/estudio/semana", marcable: true, hecho: t.hecho, tarea: t.id });
  for (const v of Object.values(ventas.ventas)) for (const p of v.pasos) if (del(p.hecho)) cosas.push({ clave: `paso:${v.id}:${p.id}`, origen: "paso", texto: p.texto, cliente: v.cliente, quien: p.por ?? p.quien, fecha: p.fecha, href: `/estudio/ventas/${v.id}`, marcable: true, hecho: p.hecho, venta: v.id, paso: p.id });
  return cosas.sort((a, b) => (b.hecho ?? "").localeCompare(a.hecho ?? ""));
}

/** El domingo de la semana de un día (la semana va de lunes a domingo). */
export function finDeSemana(dia: string): string {
  const d = new Date(`${dia}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7));
  return d.toISOString().slice(0, 10);
}
export interface SemanaPartida { atrasadas: Cosa[]; hoy: Cosa[]; semana: Cosa[]; despues: Cosa[]; sinFecha: Cosa[] }
export function partirSemana(cosas: Cosa[], hoy = hoyEcuador()): SemanaPartida {
  // «Esta semana» son los próximos siete días: un sábado, el lunes no queda escondido en «Después».
  const fin = new Date(Date.parse(`${hoy}T12:00:00Z`) + 7 * 86_400_000).toISOString().slice(0, 10);
  const r: SemanaPartida = { atrasadas: [], hoy: [], semana: [], despues: [], sinFecha: [] };
  for (const c of cosas) (!c.fecha ? r.sinFecha : c.fecha < hoy ? r.atrasadas : c.fecha === hoy ? r.hoy : c.fecha <= fin ? r.semana : r.despues).push(c);
  return r;
}

// ── Las que el estudio pone solo (sistema/236) ────────────────────────────────────────────────────────────
const usd = (n: number) => `USD ${n.toLocaleString("es-EC", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const masDias = (dia: string, n: number) => new Date(Date.parse(`${dia}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
/** Días sin respuesta antes de preguntar por una propuesta. */
export const DIAS_SEGUIR_PROPUESTA = 3;

/**
 * Lo que sale de las ventas sin que nadie lo anote: preguntar por una propuesta que no responde, cobrar el anticipo
 * de lo aceptado, cobrar el saldo de lo entregado y entregar lo que ya tiene todos sus pasos hechos.
 * No se tachan: desaparecen solas cuando se hace lo que piden, en la pantalla de la venta.
 */
export function cosasDeVentas(ventas: ListaVentas, hoy = hoyEcuador()): Cosa[] {
  const cosas: Cosa[] = [];
  for (const v of Object.values(ventas.ventas)) {
    const href = `/estudio/ventas/${v.id}`, base = { cliente: v.cliente, quien: v.responsable, href, marcable: false, venta: v.id };
    const t = totalesVenta(v);
    if (v.estado === "propuesta" && v.pedido && !v.pedido.respondido) {
      // Lo pidió él desde su panel (sistema/245): toca responderle hoy, con el precio si se cotiza.
      cosas.push({ ...base, clave: `pedido:${v.id}`, origen: "seguir", texto: `${v.pedido.cotizar ? "Cotizar y responder" : "Responder"} su pedido: ${v.lineas.map((x) => x.nombre).join(", ")}`, fecha: hoyEcuador(new Date(v.pedido.cuando)) });
    } else if (v.estado === "propuesta") {
      const toca = masDias(hoyEcuador(new Date(v.pedido?.respondido ?? v.creada)), DIAS_SEGUIR_PROPUESTA);
      if (toca <= hoy) cosas.push({ ...base, clave: `seguir:${v.id}`, origen: "seguir", texto: "Preguntarle por su propuesta", fecha: toca });
    } else if (v.estado === "aceptada") {
      const desde = hoyEcuador(new Date(v.aceptada ?? v.creada));
      const d = debeVenta(v, hoy);
      if (!t.anticipoListo) cosas.push({ ...base, clave: `cobro:${v.id}:anticipo`, origen: "cobro", texto: `Cobrar el anticipo · ${usd(Math.round((t.anticipo - t.cobrado) * 100) / 100)}`, fecha: desde });
      else if (t.alMes > 0 && d.debe > 0.009) cosas.push({ ...base, clave: `cobro:${v.id}:mes${d.meses}`, origen: "cobro", texto: `Cobrar la mensualidad · ${usd(d.debe)}`, fecha: hoy });
      const a = avanceVenta(v);
      if (a.total > 0 && a.hechos === a.total) cosas.push({ ...base, clave: `entrega:${v.id}`, origen: "entrega", texto: "Entregar y cerrar: todos los pasos están hechos", fecha: hoy });
    } else if (v.estado === "entregada" && debeVenta(v, hoy).debe > 0.009) {
      cosas.push({ ...base, clave: `cobro:${v.id}:saldo`, origen: "cobro", texto: `Cobrar el saldo · ${usd(debeVenta(v, hoy).debe)}`, fecha: hoyEcuador(new Date(v.entregada ?? v.creada)) });
    }
  }
  return cosas;
}
