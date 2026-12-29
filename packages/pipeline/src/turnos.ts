// Los turnos pedidos desde la web (sistema/151), cuando el negocio eligió bloquearlos: una hora pedida ya no se le
// ofrece a nadie más hasta que el negocio la libera. Viven sueltos en la nube (_turnos/<id>/turnos.json), uno por web.
// A la web pública solo le llegan las horas ocupadas, nunca quién las pidió.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { carpeta } from "./almacen.ts";
import { leerSuelto, nubeActiva, subirSuelto } from "./nube.ts";
import { claveDe, diasConTurnos, estadiaNoSePuede, libresDelEquipo, nochesDe, type ModuloTurnos, type HoraOcupada } from "./prospectos/modulos.ts";

export interface TurnoPedido {
  id: string; dia: string; hora: string; minutos: number; servicio: string; nombre?: string; /** Su WhatsApp, si lo dejó (sistema/255): solo lo ve el negocio. */ telefono?: string; /** Mesa (sistema/246): cuántos son. */ personas?: number; /** Con quién (sistema/250). */ con?: string; /** Por noches (sistema/251): cuántas; `dia` es la llegada. */ noches?: number; creado: string; libre?: string;
  /** La llave con la que quien reservó puede cancelar desde la misma web (sistema/247). Nunca sale del servidor salvo a él. */
  llave?: string;
  /** Lo canceló quien lo reservó (no el negocio). */
  cancelo?: boolean;
}
/** Alguien que espera un lugar en una clase llena (sistema/247). Su número solo lo ve el negocio. */
export interface EnEspera { id: string; dia: string; hora: string; servicio: string; nombre: string; telefono: string; creado: string }
export interface ListaTurnos { pedidos: TurnoPedido[]; espera?: EnEspera[]; actualizado: string }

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
  // Una estadía sigue vigente hasta su última noche, aunque la llegada ya haya pasado.
  const ultima = (p: TurnoPedido) => (p.noches ? n(nochesDe(p.dia, p.noches).at(-1)!) : n(p.dia));
  return paraPanel(l.pedidos.filter((p) => !p.libre && ultima(p) >= desde).sort((a, b) => n(a.dia) - n(b.dia) || minutosDe(a.hora) - minutosDe(b.hora)));
}

/** Las horas ocupadas por día, en minutos [desde, hasta): lo único que ve la web pública. */
export const ocupadosDe = (l: ListaTurnos, ahora = new Date()) =>
  vigentes(l, ahora).reduce<Record<string, HoraOcupada[]>>((o, p) => {
    // Por noches: una entrada por cada noche, con su habitación.
    if (p.noches) { for (const noche of nochesDe(p.dia, p.noches)) (o[noche] ??= []).push([0, 1440, p.servicio]); return o; }
    (o[p.dia] ??= []).push(p.con ? [minutosDe(p.hora), minutosDe(p.hora) + p.minutos, p.servicio, p.personas, p.con] : p.personas ? [minutosDe(p.hora), minutosDe(p.hora) + p.minutos, p.servicio, p.personas] : [minutosDe(p.hora), minutosDe(p.hora) + p.minutos, p.servicio]); return o; }, {});

const numDia = (d: string) => { const [a, m, x] = d.split("-").map(Number); return a! * 10000 + m! * 100 + x!; };
const hoyNum = (ahora: Date) => { const h = new Date(ahora.toLocaleString("en-US", { timeZone: "America/Guayaquil" })); return h.getFullYear() * 10000 + (h.getMonth() + 1) * 100 + h.getDate(); };
/** Lo que el negocio ve en su panel: nunca lleva la llave de cancelar. */
export const paraPanel = (l: TurnoPedido[]) => l.map(({ llave: _l, ...p }) => p);
/** Los que cancelaron ellos mismos algo que todavía no pasó: el negocio se entera en su panel. */
export const cancelados = (l: ListaTurnos, ahora = new Date()) => paraPanel(l.pedidos.filter((p) => p.cancelo && numDia(p.dia) >= hoyNum(ahora)).sort((a, b) => (b.libre ?? "").localeCompare(a.libre ?? "")).slice(0, 10));
/** La lista de espera que sigue en pie, con «hay lugar» si esa clase ya tiene un cupo libre. */
export function esperaDe(l: ListaTurnos, t: ModuloTurnos | undefined, horario: [string, string][], ahora = new Date()) {
  const vivos = (l.espera ?? []).filter((e) => numDia(e.dia) >= hoyNum(ahora)).sort((a, b) => numDia(a.dia) - numDia(b.dia) || minutosDe(a.hora) - minutosDe(b.hora) || a.creado.localeCompare(b.creado));
  const oc = ocupadosDe(l, ahora);
  return vivos.map((e) => {
    const s = t?.servicios.find((x) => x.nombre === e.servicio);
    const dia = s && t ? diasConTurnos(horario, t, s.minutos, ahora, oc, s).find((d) => d.clave === e.dia) : undefined;
    return { ...e, hayLugar: !!dia?.horas.includes(e.hora) };
  });
}
/** El mensaje que el negocio le manda, a mano, a quien esperaba. */
export const mensajeEspera = (negocio: string, e: Pick<EnEspera, "nombre" | "servicio" | "hora">, dia: string) => `Hola ${e.nombre}, te escribimos de ${negocio}: se liberó un lugar en ${e.servicio}, ${dia} a las ${e.hora}. ¿Lo quieres? Te lo separo.`;

/** Pide un turno. Tiene que ser una hora que la web ofrece de verdad y que nadie tomó. */
export function pedirTurno(id: string, t: ModuloTurnos, horario: [string, string][], pedido: { dia: string; hora: string; servicio: string; nombre?: string; telefono?: string; personas?: number; con?: string; noches?: number }, ahora = new Date()): Promise<TurnoPedido> {
  return enFila(id, async () => {
    const tel = String(pedido.telefono ?? "").replace(/[^\d+]/g, "").slice(0, 16);
    const conTel = tel.replace(/\D/g, "").length >= 7 ? { telefono: tel } : {};
    const s = t.servicios.find((x) => x.nombre === pedido.servicio);
    if (!s) throw new Error("Ese servicio no está en la lista.");
    const l = await leerTurnos(id);
    // Por noches (sistema/251): llegada, cuántas noches y cuántos son. Cada noche tiene que tener esa habitación libre.
    if (t.tipo === "estadia") {
      const noches = Math.round(Number(pedido.noches)), cuantos = Math.round(Number(pedido.personas));
      const no = estadiaNoSePuede(t, s, pedido.dia, noches, cuantos, ocupadosDe(l, ahora), ahora);
      if (no) throw new Error(no);
      const nuevo: TurnoPedido = { id: Math.random().toString(36).slice(2, 10), dia: claveDe(pedido.dia), hora: "15:00", minutos: 0, servicio: s.nombre, nombre: String(pedido.nombre ?? "").trim().slice(0, 40) || undefined, ...conTel, personas: cuantos, noches, creado: ahora.toISOString(), llave: randomBytes(9).toString("base64url") };
      const corte = ahora.getTime() - 60 * 86_400_000;
      l.pedidos = [...l.pedidos.filter((p) => Date.parse(p.creado) > corte || !p.libre), nuevo];
      await guardar(id, l);
      return nuevo;
    }
    const personas = t.tipo === "mesa" ? Math.round(Number(pedido.personas)) : undefined;
    if (personas !== undefined && !(personas >= 1 && personas <= (t.personas ?? 8))) throw new Error(`Las reservas son de hasta ${t.personas ?? 8} personas. Para más, escríbenos.`);
    // Con equipo (sistema/250): si pidió a alguien, tiene que estar libre; si no, le toca el primero libre.
    const equipo = (!t.tipo || t.tipo === "cita") && (t.equipo?.length ?? 0) > 1 ? t.equipo! : undefined;
    const pide = equipo ? String(pedido.con ?? "").trim() : "";
    if (pide && !equipo!.includes(pide)) throw new Error("Esa persona no está en la lista.");
    const oc = ocupadosDe(l, ahora);
    const dia = diasConTurnos(horario, t, s.minutos, ahora, oc, s, personas ?? 2, pide).find((d) => d.clave === pedido.dia);
    if (pide && !dia?.horas.includes(pedido.hora)) throw new Error(`${pide} ya no tiene libre esa hora. Elige otra hora o a otra persona.`);
    const m0 = minutosDe(pedido.hora);
    const con = equipo && dia?.horas.includes(pedido.hora) ? pide || libresDelEquipo(equipo, (oc[pedido.dia] ?? []).filter(([x, y]) => m0 < y && m0 + s.minutos > x).map((o) => o[4]))[0] : undefined;
    if (!dia?.horas.includes(pedido.hora)) throw new Error(t.tipo === "clase" ? "Esa clase ya se llenó. Elige otra." : t.tipo === "mesa" && t.mesas?.length ? `A esa hora ya no queda una mesa para ${personas}. Elige otra hora.` : "Esa hora ya no está libre. Elige otra.");
    const nuevo: TurnoPedido = { id: Math.random().toString(36).slice(2, 10), dia: pedido.dia, hora: pedido.hora, minutos: s.minutos, servicio: s.nombre, nombre: String(pedido.nombre ?? "").trim().slice(0, 40) || undefined, ...conTel, ...(personas ? { personas } : {}), ...(con ? { con } : {}), creado: ahora.toISOString(), llave: randomBytes(9).toString("base64url") };
    // Se guarda lo que sigue en pie y lo de los últimos 60 días: la lista no crece sin fin.
    const corte = ahora.getTime() - 60 * 86_400_000;
    l.pedidos = [...l.pedidos.filter((p) => Date.parse(p.creado) > corte), nuevo];
    if (l.espera) l.espera = l.espera.filter((e) => Date.parse(e.creado) > corte);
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

/** Quien reservó cancela desde la misma web (sistema/247), con la llave que le quedó al reservar. El lugar vuelve a
 *  ofrecerse y el negocio lo ve en su panel. Lo que ya pasó no se cancela. */
export function cancelarTurno(id: string, turno: string, llave: string, ahora = new Date()) {
  return enFila(id, async () => {
    const l = await leerTurnos(id);
    const p = l.pedidos.find((x) => x.id === turno);
    if (!p || !p.llave || !llave || p.llave !== llave) throw new Error("No encontramos esa reserva. Escríbenos por WhatsApp y la cancelamos.");
    if (p.libre) return p;
    if (numDia(p.dia) < hoyNum(ahora)) throw new Error("Esa reserva ya pasó.");
    p.libre = ahora.toISOString(); p.cancelo = true;
    await guardar(id, l);
    return p;
  });
}

/** Anota a alguien en la lista de espera de una clase llena (sistema/247). Solo vale si esa clase existe ese día y está llena. */
export function anotarEspera(id: string, t: ModuloTurnos, horario: [string, string][], pedido: { dia: string; hora: string; servicio: string; nombre?: string; telefono?: string }, ahora = new Date()) {
  return enFila(id, async () => {
    const s = t.servicios.find((x) => x.nombre === pedido.servicio);
    if (t.tipo !== "clase" || !s) throw new Error("Esa clase no está en la lista.");
    const nombre = String(pedido.nombre ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
    const telefono = String(pedido.telefono ?? "").replace(/[^\d+]/g, "");
    if (!nombre) throw new Error("Pon tu nombre para avisarte.");
    if (!/^\+?\d{9,13}$/.test(telefono)) throw new Error("Pon tu WhatsApp, solo números (099 123 4567).");
    const l = await leerTurnos(id);
    const dia = diasConTurnos(horario, t, s.minutos, ahora, ocupadosDe(l, ahora), s).find((d) => d.clave === pedido.dia);
    if (dia?.horas.includes(pedido.hora)) throw new Error("Esa clase todavía tiene lugar: resérvalo.");
    if (!dia?.llenas?.includes(pedido.hora)) throw new Error("Esa clase no está en la lista.");
    const suyos = (l.espera ?? []).filter((e) => e.dia === pedido.dia && e.hora === pedido.hora && e.servicio === s.nombre);
    const ya = suyos.find((e) => e.telefono === telefono);
    if (ya) return ya;
    if (suyos.length >= 15) throw new Error("La lista de espera de esa clase ya está completa. Escríbenos por WhatsApp.");
    const nuevo: EnEspera = { id: Math.random().toString(36).slice(2, 10), dia: pedido.dia, hora: pedido.hora, servicio: s.nombre, nombre, telefono, creado: ahora.toISOString() };
    l.espera = [...(l.espera ?? []), nuevo];
    await guardar(id, l);
    return nuevo;
  });
}

/** Saca a alguien de la lista de espera (ya le avisaron, ya no viene). */
export function quitarEspera(id: string, quien: string) {
  return enFila(id, async () => {
    const l = await leerTurnos(id);
    l.espera = (l.espera ?? []).filter((e) => e.id !== quien);
    await guardar(id, l);
    return l;
  });
}

const DIAS_P = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"], MESES_P = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const diaTexto = (clave: string) => { const [a, m, d] = clave.split("-").map(Number); return `${DIAS_P[new Date(a!, m! - 1, d!).getDay()]} ${d} ${MESES_P[m! - 1]}`; };
const waDe = (telefono: string) => { const n = telefono.replace(/\D/g, ""); return n.startsWith("0") ? `593${n.slice(1)}` : n; };
export interface ReservasPanel { turnos: (Omit<TurnoPedido, "llave"> & { wa?: string })[]; cancelados: Omit<TurnoPedido, "llave">[]; espera: (EnEspera & { hayLugar: boolean; wa: string })[] }
/** Todo lo que el negocio ve de sus reservas en su panel (sistema/247): lo reservado, quién canceló solo y quién espera. */
export function reservasPanel(l: ListaTurnos, t: ModuloTurnos | undefined, horario: [string, string][], negocio: string, ahora = new Date()): ReservasPanel {
  return {
    // Con su WhatsApp (sistema/255), el negocio le escribe con un toque.
    turnos: vigentes(l, ahora).map((x) => (x.telefono ? { ...x, wa: `https://wa.me/${waDe(x.telefono)}?text=${encodeURIComponent(`Hola${x.nombre ? ` ${x.nombre}` : ""}, te escribimos de ${negocio} por tu reserva de ${x.servicio}.`)}` } : x)), cancelados: cancelados(l, ahora),
    espera: esperaDe(l, t, horario, ahora).map((e) => ({ ...e, wa: `https://wa.me/${waDe(e.telefono)}?text=${encodeURIComponent(mensajeEspera(negocio, e, diaTexto(e.dia)))}` })),
  };
}
