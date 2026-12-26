// La hoja de producción (sistema/237): lo que Luna necesita para una sesión de fotos o un video, en un solo lugar.
// Vive dentro de la venta: cuándo y dónde es, la lista de tomas, lo que el cliente debe tener listo, el equipo que se
// lleva y el enlace de entrega. Poner la fecha mueve los pasos que dependen de ella (la sesión, la edición, la entrega).
import { fechaValida, hoyEcuador } from "./cobros.ts";
import { servicioOferta, type IdServicioOferta } from "./oferta.ts";
import { PASOS_SERVICIO, sumarHabiles, type ListaVentas, type Socio, type Venta } from "./ventas.ts";

export type ListaProduccion = "tomas" | "cliente" | "equipo";
export const NOMBRE_LISTA: Record<ListaProduccion, string> = { tomas: "Lista de tomas", cliente: "Lo que el cliente tiene listo", equipo: "Lo que llevamos" };
export interface ItemProduccion { id: string; texto: string; listo?: boolean }
export interface Produccion {
  /** El día de la sesión o de la grabación: AAAA-MM-DD. */
  fecha?: string;
  /** HH:MM, hora de Ecuador. */
  hora?: string;
  lugar?: string;
  /** Con quién se coordina ese día: nombre y celular. */
  contacto?: string;
  notas?: string;
  /** El enlace a los archivos entregados (Drive, WeTransfer…). Lo ve el cliente en su propuesta. */
  entrega?: string;
  tomas: ItemProduccion[];
  cliente: ItemProduccion[];
  equipo: ItemProduccion[];
  /** Solo eventos (sistema/238): quién pone qué, cuánto cobra y si ya confirmó. */
  proveedores?: Proveedor[];
  /** Solo eventos: el día, hora por hora. */
  guion?: MomentoGuion[];
  /** Solo eventos: lo que el cliente tiene para proveedores, en USD. */
  presupuesto?: number;
  invitados?: number;
}
export interface Proveedor { id: string; que: string; nombre?: string; celular?: string; /** Lo que cobra, en USD. */ costo?: number; confirmado?: boolean; pagado?: boolean }
export interface MomentoGuion { id: string; hora: string; que: string }

/** Los servicios que se producen en un día y un lugar, y cuál de sus pasos es ese día. */
export const PASO_CLAVE: Partial<Record<IdServicioOferta, number>> = { fotos: 4, video: 2, evento: 6 };
export const tieneProduccion = (s: IdServicioOferta) => s in PASO_CLAVE;
export const NOMBRE_DIA: Partial<Record<IdServicioOferta, string>> = { fotos: "la sesión", video: "la grabación", evento: "el evento" };
/** En un evento las listas se llaman distinto, y no hay lista de tomas. */
export const nombreLista = (s: IdServicioOferta, l: ListaProduccion) => (s === "evento" ? ({ tomas: "", cliente: "Lo que decide el cliente", equipo: "Lista de producción" } as const)[l] : NOMBRE_LISTA[l]);

const BASE: Partial<Record<IdServicioOferta, Record<ListaProduccion, string[]>>> = {
  fotos: {
    tomas: ["La fachada y la entrada", "El espacio completo, sin gente", "El equipo trabajando", "Retrato de quien atiende", "El servicio o producto principal", "Detalles: manos, herramientas, materiales", "Un cliente siendo atendido (con permiso)", "Verticales para historias"],
    cliente: ["El local limpio y ordenado", "Las personas que van a salir, avisadas", "Ropa o uniforme sin marcas ajenas", "Los productos o equipos que se van a mostrar", "Permiso firmado de quien aparece"],
    equipo: ["Cámara y dos lentes", "Baterías cargadas y tarjetas vacías", "Luz continua o flash", "Fondo y pinzas", "Trípode"],
  },
  video: {
    tomas: ["El gancho: los tres primeros segundos", "Plano general del lugar", "El proceso, paso a paso", "Un detalle en cámara lenta", "Quien atiende, hablando a cámara", "El cierre: nombre y cómo llegar"],
    cliente: ["Qué quiere contar, en dos líneas", "El lugar listo y con buena luz", "Quien va a hablar, con lo que va a decir", "Permiso firmado de quien aparece"],
    equipo: ["Cámara o celular con espacio libre", "Micrófono de solapa", "Estabilizador", "Luz", "Baterías cargadas"],
  },
  evento: {
    tomas: [],
    cliente: ["Qué se celebra y qué debe sentir quien va", "Cuántas personas van", "El presupuesto para proveedores", "La lista de invitados", "Quién habla y cuánto"],
    equipo: ["Lugar confirmado por escrito", "Permisos del lugar o del municipio", "Sonido y micrófonos probados", "Luces", "Comida y bebida", "Invitación diseñada y enviada", "Decoración y montaje", "Fotos y video del evento", "Plan si llueve", "Quién recibe a la gente"],
  },
};
const PROVEEDORES_BASE = ["Lugar", "Sonido y luces", "Comida y bebida", "Decoración", "Fotos y video"];
const GUION_BASE: [string, string][] = [["16:00", "Montaje"], ["18:00", "Prueba de sonido"], ["19:00", "Llegan los invitados"], ["19:30", "Palabras de bienvenida"], ["21:30", "Cierre"], ["22:00", "Desmontaje"]];
const items = (textos: string[], pre: string): ItemProduccion[] => textos.map((texto, i) => ({ id: `${pre}${i + 1}`, texto }));
export function produccionBase(s: IdServicioOferta): Produccion {
  const b = BASE[s] ?? { tomas: [], cliente: [], equipo: [] };
  return { tomas: items(b.tomas, "t"), cliente: items(b.cliente, "c"), equipo: items(b.equipo, "e"), ...(s === "evento" ? { proveedores: PROVEEDORES_BASE.map((que, i) => ({ id: `p${i + 1}`, que })), guion: GUION_BASE.map(([hora, que], i) => ({ id: `g${i + 1}`, hora, que })) } : {}) };
}
type ConProduccion = Venta & { produccion?: Partial<Record<IdServicioOferta, Produccion>> };
/** La hoja de un servicio de una venta. Si nadie la tocó todavía, la de base (sin guardar). */
export function produccionDe(v: Venta, s: IdServicioOferta): Produccion {
  const p = (v as ConProduccion).produccion?.[s];
  return p ? { ...produccionBase(s), ...p } : produccionBase(s);
}
function abrir(v: Venta, s: IdServicioOferta): Produccion {
  if (!v.lineas.some((x) => x.servicio === s) || !tieneProduccion(s)) throw new Error("Esta venta no tiene ese servicio.");
  const c = v as ConProduccion;
  c.produccion ??= {};
  return (c.produccion[s] ??= produccionBase(s));
}
const txt = (x: unknown, max: number) => (typeof x === "string" ? x.replace(/[ \t]+/g, " ").trim().slice(0, max) : "");

export interface DatosProduccion { fecha?: string; hora?: string; lugar?: string; contacto?: string; notas?: string; entrega?: string; presupuesto?: string; invitados?: string }
const numero = (x: string, max: number) => { const n = Number(x.replace(",", ".").trim()); if (!Number.isFinite(n) || n < 0 || n > max) throw new Error("Ese número no se entiende."); return Math.round(n * 100) / 100; };
/** Guarda cuándo, dónde y con quién. Al cambiar la fecha, mueve el paso de ese día y los que vienen después. */
export function guardarProduccion(v: Venta, s: IdServicioOferta, d: DatosProduccion, por: Socio, ahora = new Date()): Produccion {
  const p = abrir(v, s);
  if (d.fecha !== undefined) {
    if (d.fecha && !fechaValida(d.fecha)) throw new Error("Esa fecha no se entiende.");
    const antes = p.fecha;
    if (d.fecha) p.fecha = d.fecha; else delete p.fecha;
    if (p.fecha && p.fecha !== antes) {
      const clave = PASO_CLAVE[s]!, plantilla = PASOS_SERVICIO[s], diaClave = plantilla[clave - 1]![2];
      for (const paso of v.pasos) {
        const m = paso.id.match(new RegExp(`^${s}-(\\d+)$`));
        if (!m || paso.hecho) continue;
        const n = Number(m[1]);
        if (n === clave) paso.fecha = p.fecha;
        else if (n > clave) paso.fecha = sumarHabiles(p.fecha, Math.max(1, plantilla[n - 1]![2] - diaClave));
      }
      v.historial.push({ cuando: ahora.toISOString(), que: `${servicioOferta(s)?.nombre}: ${NOMBRE_DIA[s]} queda para el ${p.fecha}`, por });
    }
  }
  if (d.hora !== undefined) { if (d.hora && !/^([01]\d|2[0-3]):[0-5]\d$/.test(d.hora)) throw new Error("La hora va así: 09:30."); if (d.hora) p.hora = d.hora; else delete p.hora; }
  for (const k of ["lugar", "contacto"] as const) if (d[k] !== undefined) { const x = txt(d[k], 160); if (x) p[k] = x; else delete p[k]; }
  if (d.notas !== undefined) { const x = typeof d.notas === "string" ? d.notas.trim().slice(0, 1500) : ""; if (x) p.notas = x; else delete p.notas; }
  if (d.presupuesto !== undefined) { if (d.presupuesto.trim()) p.presupuesto = numero(d.presupuesto, 1_000_000); else delete p.presupuesto; }
  if (d.invitados !== undefined) { if (d.invitados.trim()) p.invitados = Math.round(numero(d.invitados, 100_000)); else delete p.invitados; }
  if (d.entrega !== undefined) {
    const x = txt(d.entrega, 400);
    if (x && !/^https:\/\/[^\s]+\.[^\s]+$/.test(x)) throw new Error("El enlace de entrega debe empezar con https://");
    if (x) p.entrega = x; else delete p.entrega;
  }
  return p;
}

export type CambioItem = { accion: "agregar"; texto: string } | { accion: "marcar"; id: string; listo: boolean } | { accion: "quitar"; id: string };
export function cambiarItem(v: Venta, s: IdServicioOferta, lista: ListaProduccion, c: CambioItem): ItemProduccion[] {
  const p = abrir(v, s);
  if (!(lista in NOMBRE_LISTA)) throw new Error("Esa lista no existe.");
  const l = p[lista];
  if (c.accion === "agregar") {
    const texto = txt(c.texto, 140);
    if (texto.length < 2) throw new Error("Escribe qué agregar.");
    if (l.length >= 60) throw new Error("La lista ya es muy larga.");
    l.push({ id: `x${Date.now().toString(36)}${l.length}`, texto });
  } else if (c.accion === "marcar") {
    const it = l.find((x) => x.id === c.id);
    if (!it) throw new Error("Eso ya no está en la lista.");
    if (c.listo) it.listo = true; else delete it.listo;
  } else p[lista] = l.filter((x) => x.id !== c.id);
  return p[lista];
}

/** Lo que falta para poder salir a producir, en palabras. */
export function faltaProduccion(p: Produccion, s: IdServicioOferta): string[] {
  const f: string[] = [];
  if (!p.fecha) f.push("la fecha");
  if (p.fecha && !p.hora) f.push("la hora");
  if (!p.lugar) f.push("el lugar");
  const cliente = p.cliente.filter((x) => !x.listo).length;
  if (cliente) f.push(`${cliente} ${cliente === 1 ? "cosa" : "cosas"} del cliente`);
  if (s === "evento") {
    const sin = (p.proveedores ?? []).filter((x) => !x.confirmado).length;
    if (sin) f.push(`${sin} ${sin === 1 ? "proveedor por confirmar" : "proveedores por confirmar"}`);
  }
  return f;
}

export interface FilaAgenda { venta: string; cliente: string; servicio: IdServicioOferta; nombre: string; fecha?: string; hora?: string; lugar?: string; tomas: number; tomasHechas: number; falta: string[]; entregada: boolean; pasada: boolean }
/** Todas las producciones de las ventas en trabajo: primero las que no tienen fecha, luego por día. */
export function agendaProduccion(l: ListaVentas, hoy = hoyEcuador()): FilaAgenda[] {
  const filas: FilaAgenda[] = [];
  for (const v of Object.values(l.ventas)) {
    if (v.estado !== "aceptada") continue;
    for (const x of v.lineas) {
      if (!tieneProduccion(x.servicio)) continue;
      const p = produccionDe(v, x.servicio);
      filas.push({ venta: v.id, cliente: v.cliente, servicio: x.servicio, nombre: x.nombre, fecha: p.fecha, hora: p.hora, lugar: p.lugar, tomas: p.tomas.length, tomasHechas: p.tomas.filter((t) => t.listo).length, falta: faltaProduccion(p, x.servicio), entregada: !!p.entrega, pasada: !!p.fecha && p.fecha < hoy });
    }
  }
  return filas.sort((a, b) => (a.fecha ?? "0").localeCompare(b.fecha ?? "0") || (a.hora ?? "").localeCompare(b.hora ?? ""));
}

// ── Eventos (sistema/238): proveedores, guion del día y la cuenta ──────────────────────────────────────────
export type CambioProveedor = { accion: "agregar"; que: string } | { accion: "editar"; id: string; que?: string; nombre?: string; celular?: string; costo?: string; confirmado?: boolean; pagado?: boolean } | { accion: "quitar"; id: string };
export function cambiarProveedor(v: Venta, c: CambioProveedor): Proveedor[] {
  const p = abrir(v, "evento");
  const l = (p.proveedores ??= []);
  if (c.accion === "agregar") {
    const que = txt(c.que, 80);
    if (que.length < 2) throw new Error("Escribe qué pone ese proveedor.");
    if (l.length >= 40) throw new Error("Ya son muchos proveedores.");
    l.push({ id: `p${Date.now().toString(36)}${l.length}`, que });
  } else if (c.accion === "editar") {
    const x = l.find((y) => y.id === c.id);
    if (!x) throw new Error("Ese proveedor ya no está.");
    if (c.que !== undefined && txt(c.que, 80)) x.que = txt(c.que, 80);
    for (const k of ["nombre", "celular"] as const) if (c[k] !== undefined) { const t = txt(c[k], 80); if (t) x[k] = t; else delete x[k]; }
    if (c.costo !== undefined) { if (c.costo.trim()) x.costo = numero(c.costo, 1_000_000); else delete x.costo; }
    for (const k of ["confirmado", "pagado"] as const) if (c[k] !== undefined) { if (c[k]) x[k] = true; else delete x[k]; }
  } else p.proveedores = l.filter((y) => y.id !== c.id);
  return p.proveedores!;
}
export type CambioGuionEvento = { accion: "agregar"; hora: string; que: string } | { accion: "quitar"; id: string };
export function cambiarGuionEvento(v: Venta, c: CambioGuionEvento): MomentoGuion[] {
  const p = abrir(v, "evento");
  const l = (p.guion ??= []);
  if (c.accion === "agregar") {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(c.hora)) throw new Error("La hora va así: 19:30.");
    const que = txt(c.que, 140);
    if (que.length < 2) throw new Error("Escribe qué pasa a esa hora.");
    if (l.length >= 60) throw new Error("El guion ya es muy largo.");
    l.push({ id: `g${Date.now().toString(36)}${l.length}`, hora: c.hora, que });
    l.sort((a, b) => a.hora.localeCompare(b.hora));
  } else p.guion = l.filter((y) => y.id !== c.id);
  return p.guion!;
}
/** La cuenta de proveedores: cuánto suman, cuánto está pagado y si alcanza el presupuesto del cliente. */
export function cuentaEvento(p: Produccion) {
  const l = p.proveedores ?? [];
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const costo = r2(l.reduce((s, x) => s + (x.costo ?? 0), 0)), pagado = r2(l.filter((x) => x.pagado).reduce((s, x) => s + (x.costo ?? 0), 0));
  return { costo, pagado, porPagar: r2(costo - pagado), confirmados: l.filter((x) => x.confirmado).length, total: l.length, sinPrecio: l.filter((x) => x.costo === undefined).length, ...(p.presupuesto !== undefined ? { sobra: r2(p.presupuesto - costo) } : {}) };
}
