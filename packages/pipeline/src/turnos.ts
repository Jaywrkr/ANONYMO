// Los turnos pedidos desde la web (sistema/151), cuando el negocio eligió bloquearlos: una hora pedida ya no se le
// ofrece a nadie más hasta que el negocio la libera. Viven sueltos en la nube (_turnos/<id>/turnos.json), uno por web.
// A la web pública solo le llegan las horas ocupadas, nunca quién las pidió.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { carpeta } from "./almacen.ts";
import { leerSuelto, nubeActiva, subirSuelto } from "./nube.ts";
import { diasConTurnos, type ModuloTurnos, type HoraOcupada } from "./prospectos/modulos.ts";

export interface TurnoPedido { id: string; dia: string; hora: string; minutos: number; servicio: string; nombre?: string; /** Mesa (sistema/246): cuántos son. */ personas?: number; creado: string; libre?: string }
export interface ListaTurnos { pedidos: TurnoPedido[]; actualizado: string }

const rel = (id: string) => `_turnos/${id}/turnos.json`;
const local = (id: string) => join(carpeta(), "_turnos", id, "turnos.json");
const valido = (id: string) => /^[a-z0-9][a-z0-9_-]{2,80}$/.test(id);
const minutosDe = (h: string) => { const [a, b] = h.split(":").map(Number); return a! * 60 + b!; };

export async function leerTurnos(id: string): Promise<ListaTurnos> {
  if (!valido(id)) return { pedidos: [], actualizado: "" };
  try {
    let t: string | undefined;
    if (nubeActiva()) { const b = await leerSuelto(rel(id)); t = b ? Buffer.from(b).toString("utf8") : undefined; }
    else if (existsSync(local(id))) t = readFileSync(local(id), "utf8");
    return t ? (JSON.parse(t) as ListaTurnos) : { pedidos: [], actualizado: "" };
  } catch { return { pedidos: [], actualizado: "" }; }
}

async function guardar(id: string, l: ListaTurnos) {
  l.actualizado = new Date().toISOString();
  const json = JSON.stringify(l);
  if (nubeActiva()) return subirSuelto(rel(id), new TextEncoder().encode(json), "application/json");
  mkdirSync(join(carpeta(), "_turnos", id), { recursive: true });
  writeFileSync(`${local(id)}.tmp`, json);
  renameSync(`${local(id)}.tmp`, local(id));
}

// En un mismo servidor, los cambios de una web van en fila: dos personas pidiendo a la vez no se pisan.
const filas = new Map<string, Promise<unknown>>();
function enFila<T>(id: string, fn: () => Promise<T>): Promise<T> {
  const r = (filas.get(id) ?? Promise.resolve()).catch(() => undefined).then(fn);
  filas.set(id, r);
  void r.finally(() => { if (filas.get(id) === r) filas.delete(id); }).catch(() => undefined);
  return r;
}

/** Lo que sigue en pie: lo no liberado, de hoy en adelante (la fecha va como «2026-12-3», igual que en la web). */
export function vigentes(l: ListaTurnos, ahora = new Date()) {
  const hoy = new Date(ahora.toLocaleString("en-US", { timeZone: "America/Guayaquil" }));
  const n = (d: string) => { const [a, m, x] = d.split("-").map(Number); return a! * 10000 + m! * 100 + x!; };
  const desde = hoy.getFullYear() * 10000 + (hoy.getMonth() + 1) * 100 + hoy.getDate();
  return l.pedidos.filter((p) => !p.libre && n(p.dia) >= desde).sort((a, b) => n(a.dia) - n(b.dia) || minutosDe(a.hora) - minutosDe(b.hora));
}

/** Las horas ocupadas por día, en minutos [desde, hasta): lo único que ve la web pública. */
export const ocupadosDe = (l: ListaTurnos, ahora = new Date()) =>
  vigentes(l, ahora).reduce<Record<string, HoraOcupada[]>>((o, p) => { (o[p.dia] ??= []).push([minutosDe(p.hora), minutosDe(p.hora) + p.minutos, p.servicio]); return o; }, {});

/** Pide un turno. Tiene que ser una hora que la web ofrece de verdad y que nadie tomó. */
export function pedirTurno(id: string, t: ModuloTurnos, horario: [string, string][], pedido: { dia: string; hora: string; servicio: string; nombre?: string; personas?: number }, ahora = new Date()) {
  return enFila(id, async () => {
    const s = t.servicios.find((x) => x.nombre === pedido.servicio);
    if (!s) throw new Error("Ese servicio no está en la lista.");
    const l = await leerTurnos(id);
    const personas = t.tipo === "mesa" ? Math.round(Number(pedido.personas)) : undefined;
    if (personas !== undefined && !(personas >= 1 && personas <= (t.personas ?? 8))) throw new Error(`Las reservas son de hasta ${t.personas ?? 8} personas. Para más, escríbenos.`);
    const dia = diasConTurnos(horario, t, s.minutos, ahora, ocupadosDe(l, ahora), s).find((d) => d.clave === pedido.dia);
    if (!dia?.horas.includes(pedido.hora)) throw new Error(t.tipo === "clase" ? "Esa clase ya se llenó. Elige otra." : "Esa hora ya no está libre. Elige otra.");
    const nuevo: TurnoPedido = { id: Math.random().toString(36).slice(2, 10), dia: pedido.dia, hora: pedido.hora, minutos: s.minutos, servicio: s.nombre, nombre: String(pedido.nombre ?? "").trim().slice(0, 40) || undefined, ...(personas ? { personas } : {}), creado: ahora.toISOString() };
    // Se guarda lo que sigue en pie y lo de los últimos 60 días: la lista no crece sin fin.
    const corte = ahora.getTime() - 60 * 86_400_000;
    l.pedidos = [...l.pedidos.filter((p) => Date.parse(p.creado) > corte), nuevo];
    await guardar(id, l);
    return nuevo;
  });
}

/** Libera un turno (lo canceló, no vino): la hora vuelve a estar disponible. */
export function liberarTurno(id: string, turno: string, ahora = new Date()) {
  return enFila(id, async () => {
    const l = await leerTurnos(id);
    const p = l.pedidos.find((x) => x.id === turno);
    if (!p) throw new Error("Ese turno ya no está.");
    p.libre = ahora.toISOString();
    await guardar(id, l);
    return l;
  });
}
