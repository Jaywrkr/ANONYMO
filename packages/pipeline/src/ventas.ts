// Las ventas de Unmake (sistema/234): vender cualquier servicio de la oferta, no solo una web.
// Una venta nace como propuesta (cliente + servicios + precio), el cliente la acepta desde su enlace o Jay/Luna la
// marcan aceptada, y ahí se arman sus pasos (quién hace qué y para cuándo) y su cobro (anticipo y saldo, por transferencia).
// Es la columna del estudio como empresa: de aquí salen la semana de cada uno, el trabajo de Luna y el dinero del mes.
// La lista vive en la nube privada (o en proyectos/_ventas en tu máquina). Nunca en el repo.
import { createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { carpeta } from "./almacen.ts";
import { fechaValida, hoyEcuador, montoValido } from "./cobros.ts";
import { IVA } from "./mensualidad.ts";
import { leerSuelto, nubeActiva, subirSuelto } from "./nube.ts";
import { pedidoPanel, SERVICIOS_OFERTA, servicioOferta, type IdServicioOferta, type ServicioOferta } from "./oferta.ts";

export type Socio = "jay" | "luna";
export type EstadoVenta = "propuesta" | "aceptada" | "entregada" | "perdida";
export const NOMBRE_ESTADO_VENTA: Record<EstadoVenta, string> = { propuesta: "Propuesta enviada", aceptada: "En trabajo", entregada: "Entregada", perdida: "No se dio" };

export interface LineaVenta { servicio: IdServicioOferta; nombre: string; /** Precio en USD sin IVA, ya ajustado por Jay o Luna. */ precio: number; cobro: ServicioOferta["cobro"]; cantidad: number }
export interface PasoVenta {
  id: string;
  servicio: IdServicioOferta;
  texto: string;
  quien: Socio;
  /** Para cuándo: AAAA-MM-DD. */
  fecha?: string;
  hecho?: string;
  por?: Socio;
}
export interface CobroVenta { monto: number; fecha: string; nota?: string; por: Socio; cuando: string }
export interface Venta {
  id: string;
  /** La llave de su enlace público: /v/<token>. */
  token: string;
  cliente: string;
  /** La ficha del cliente en el estudio, si tiene. */
  ficha?: string;
  /** Su WhatsApp, para escribirle. */
  celular?: string;
  lineas: LineaVenta[];
  /** Lo que se acordó, en palabras: aparece en la propuesta. */
  nota: string;
  estado: EstadoVenta;
  creada: string;
  por: Socio;
  /** Quién lleva la relación con el cliente en esta venta. */
  responsable: Socio;
  aceptada?: string;
  aceptadaPor?: "cliente" | Socio;
  entregada?: string;
  perdida?: { cuando: string; motivo: string };
  pasos: PasoVenta[];
  cobros: CobroVenta[];
  historial: { cuando: string; que: string; por?: string }[];
  /**
   * La pidió el propio cliente desde su panel (sistema/245): qué pidió, de qué web y lo que escribió. `cotizar`: no tiene
   * precio todavía. `respondido`: cuándo Jay o Luna le escribieron con la propuesta.
   */
  pedido?: { item: string; proyecto: string; cuando: string; nota?: string; cotizar?: true; respondido?: string };
}
export interface ListaVentas { actualizado: string; ventas: Record<string, Venta> }

// ── Dónde vive ────────────────────────────────────────────────────────────────────────────────────────
const REL = "_ventas/lista/lista.json";
const local = () => join(carpeta(), REL);
const vacia = (): ListaVentas => ({ actualizado: new Date().toISOString(), ventas: {} });
async function leerTexto(): Promise<string | undefined> {
  if (nubeActiva()) { const b = await leerSuelto(REL); return b ? Buffer.from(b).toString("utf8") : undefined; }
  return existsSync(local()) ? readFileSync(local(), "utf8") : undefined;
}
const desdeTexto = (t?: string): ListaVentas => { if (!t) return vacia(); try { const l = JSON.parse(t) as ListaVentas; return { ...vacia(), ...l, ventas: l.ventas ?? {} }; } catch { return vacia(); } };
export async function leerVentas(): Promise<ListaVentas> { return desdeTexto(await leerTexto()); }
async function guardar(l: ListaVentas) {
  l.actualizado = new Date().toISOString();
  const json = JSON.stringify(l, null, 1);
  if (nubeActiva()) return subirSuelto(REL, new TextEncoder().encode(json), "application/json");
  mkdirSync(join(carpeta(), "_ventas", "lista"), { recursive: true });
  writeFileSync(`${local()}.tmp`, json);
  renameSync(`${local()}.tmp`, local());
}
let cola: Promise<unknown> = Promise.resolve();
/** Cambia la lista sin pisar lo que otro guardó al mismo tiempo (igual que los prospectos). */
export function cambiarVentas<T>(fn: (l: ListaVentas) => T | Promise<T>, intentos = 6): Promise<{ lista: ListaVentas; valor: T }> {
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

// ── Los pasos de cada servicio: quién hace qué y a los cuántos días hábiles de aceptada ───────────────
type PlantillaPaso = [texto: string, quien: Socio, dia: number];
export const PASOS_SERVICIO: Record<IdServicioOferta, PlantillaPaso[]> = {
  estrategia: [["Conversar media hora con el cliente", "luna", 1], ["Revisar sus redes y su ficha de Google", "luna", 1], ["Armar su estrategia en el estudio", "jay", 2], ["Corregirla con lo que dijo el cliente", "luna", 3], ["Armar su banco de 18 piezas", "jay", 4], ["Reunión de 45 minutos para entregarla", "luna", 5]],
  web: [["Pedirle servicios, precios, horario y fotos", "luna", 1], ["Crear su web desde su muestra", "jay", 2], ["Revisarla en celular y computadora", "jay", 5], ["Publicarla", "jay", 7], ["Enseñarle su panel", "luna", 7]],
  marca: [["Reunión: tres marcas que le gustan y tres que no", "luna", 1], ["Tres caminos de logo", "jay", 4], ["Primera ronda de cambios", "jay", 6], ["Las seis aplicaciones", "jay", 8], ["La guía de marca en PDF", "jay", 9], ["Entregar los archivos", "luna", 10]],
  contenido: [["Pedirle las fotos del mes", "luna", 1], ["Armar las 12 piezas", "jay", 3], ["Revisar los textos", "luna", 4], ["Entregar las piezas y el calendario", "luna", 5]],
  fotos: [["Acordar fecha, hora y lugar", "luna", 1], ["Lista de tomas", "luna", 2], ["Permisos firmados de quien aparece", "luna", 2], ["La sesión", "luna", 3], ["Editar las 25 fotos", "luna", 5], ["Entregar los archivos", "luna", 5]],
  video: [["Qué quiere contar, en dos líneas", "luna", 1], ["Recibir el material grabado", "luna", 1], ["Editar el video", "jay", 3], ["Revisarlo con el cliente", "luna", 4], ["Entregar las dos versiones y la portada", "luna", 4]],
  evento: [["Reunión: qué se celebra, cuántos van y cuánto hay", "luna", 1], ["Lugar y fecha confirmados", "luna", 3], ["Lista de proveedores con precios", "luna", 5], ["Invitación diseñada", "jay", 6], ["Guion del día: hora por hora", "luna", 8], ["El evento", "luna", 10], ["Fotos y cierre con el cliente", "luna", 12]],
  medida: [["Reunión para entender qué quiere lograr", "jay", 1], ["Propuesta con alcance, etapas y precio", "jay", 3]],
};

/** Suma días hábiles (de lunes a viernes) a una fecha AAAA-MM-DD. */
export function sumarHabiles(desde: string, dias: number): string {
  const d = new Date(`${desde}T12:00:00Z`);
  let faltan = Math.max(0, Math.round(dias));
  while (faltan > 0) { d.setUTCDate(d.getUTCDate() + 1); const s = d.getUTCDay(); if (s !== 0 && s !== 6) faltan--; }
  return d.toISOString().slice(0, 10);
}

// ── Crear y cambiar ──────────────────────────────────────────────────────────────────────────────────
const txt = (x: unknown, max: number) => (typeof x === "string" ? x.replace(/\s+/g, " ").trim().slice(0, max) : "");
const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "venta";
const anotar = (v: Venta, que: string, por?: string, cuando = new Date()) => { v.historial.push({ cuando: cuando.toISOString(), que, ...(por ? { por } : {}) }); };

export interface DatosVenta { cliente: string; ficha?: string; celular?: string; nota?: string; /** Servicio → precio acordado (sin IVA) y cantidad. Sin precio, el de la oferta. */ servicios: { id: string; precio?: number; cantidad?: number }[]; responsable?: Socio }

export function crearVenta(l: ListaVentas, d: DatosVenta, por: Socio, ahora = new Date()): Venta {
  const cliente = txt(d.cliente, 80);
  if (!cliente) throw new Error("Falta para quién es: elige o escribe el cliente.");
  const lineas: LineaVenta[] = [];
  for (const x of d.servicios) {
    const s = servicioOferta(x.id);
    if (!s || lineas.some((y) => y.servicio === s.id)) continue;
    const precio = x.precio !== undefined && Number.isFinite(x.precio) ? Math.round(x.precio * 100) / 100 : s.precio;
    if (precio === undefined || precio < 0) throw new Error(`«${s.nombre}» se cotiza: ponle el precio acordado.`);
    lineas.push({ servicio: s.id, nombre: s.nombre, precio, cobro: s.cobro === "a medida" ? "único" : s.cobro, cantidad: s.cobro === "por pieza" ? Math.min(50, Math.max(1, Math.round(x.cantidad ?? 1))) : 1 });
  }
  if (!lineas.length) throw new Error("Elige al menos un servicio.");
  let id = `${slug(cliente)}-${hoyEcuador(ahora).slice(2).replace(/-/g, "")}`;
  for (let n = 2; l.ventas[id]; n++) id = `${id.replace(/-v\d+$/, "")}-v${n}`;
  // Quien lleva la venta: quien lleva el servicio más caro, salvo que se diga otra cosa.
  const principal = [...lineas].sort((a, b) => b.precio * b.cantidad - a.precio * a.cantidad)[0]!;
  const v: Venta = {
    id, token: randomBytes(9).toString("base64url"), cliente,
    ...(d.ficha && /^[a-z0-9_-]{1,60}$/.test(d.ficha) ? { ficha: d.ficha } : {}),
    ...(txt(d.celular, 20) ? { celular: txt(d.celular, 20) } : {}),
    lineas, nota: typeof d.nota === "string" ? d.nota.trim().slice(0, 800) : "", estado: "propuesta", creada: ahora.toISOString(), por,
    responsable: d.responsable ?? servicioOferta(principal.servicio)?.responsable ?? por,
    pasos: [], cobros: [], historial: [],
  };
  anotar(v, `Propuesta creada: ${lineas.map((x) => x.nombre).join(", ")}`, por, ahora);
  l.ventas[id] = v;
  return v;
}

/**
 * El cliente pide algo de «Lo hacemos por ti» desde su panel (sistema/245). Entra como una propuesta sin enviar: Jay o
 * Luna la revisan y se la mandan ellos. Si ya pidió lo mismo y sigue abierta, devuelve esa (no se duplica).
 */
export function pedirDesdePanel(l: ListaVentas, d: { item: string; proyecto: string; cliente: string; ficha?: string; celular?: string; nota?: string }, ahora = new Date()): { venta: Venta; nueva: boolean } {
  const x = pedidoPanel(d.item);
  if (!x) throw new Error("Eso no está en la lista.");
  const ya = Object.values(l.ventas).find((v) => v.pedido?.proyecto === d.proyecto && v.pedido.item === x.id && v.estado === "propuesta");
  if (ya) return { venta: ya, nueva: false };
  const s = servicioOferta(x.servicio)!;
  const propio = x.precio !== undefined || x.servicio === "medida";
  const precioFinal = propio ? x.precio : s.precio;
  const nota = typeof d.nota === "string" ? d.nota.replace(/\s+/g, " ").trim().slice(0, 500) : "";
  const v = crearVenta(l, { cliente: d.cliente, ficha: d.ficha, celular: d.celular, nota, servicios: [{ id: x.servicio, precio: precioFinal ?? 0 }] }, s.responsable, ahora);
  // La línea lleva el nombre de lo que pidió, no el del servicio con el que entra.
  v.lineas[0]!.nombre = x.nombre;
  if (x.cobro && x.cobro !== "a medida") v.lineas[0]!.cobro = x.cobro;
  v.pedido = { item: x.id, proyecto: d.proyecto, cuando: ahora.toISOString(), ...(nota ? { nota } : {}), ...(precioFinal === undefined ? { cotizar: true as const } : {}) };
  v.historial = [{ cuando: ahora.toISOString(), que: `Lo pidió desde su panel: ${x.nombre}`, por: "cliente" }];
  return { venta: v, nueva: true };
}

/** Lo que pidió una web desde su panel, lo más nuevo primero. */
export const pedidosDe = (l: ListaVentas, proyecto: string) => Object.values(l.ventas).filter((v) => v.pedido?.proyecto === proyecto).sort((a, b) => b.creada.localeCompare(a.creada));

/** Jay o Luna le ponen precio a lo que se cotiza (o lo corrigen), mientras es propuesta. */
export function ponerPrecio(v: Venta, precioNuevo: number, por: Socio): Venta {
  if (v.estado !== "propuesta") throw new Error("El precio se cambia antes de que acepte.");
  if (v.lineas.length !== 1) throw new Error("Esta venta tiene varios servicios: créala de nuevo con sus precios.");
  if (!(precioNuevo > 0 && precioNuevo <= 20_000)) throw new Error("Escribe el precio en dólares, sin IVA.");
  v.lineas[0]!.precio = Math.round(precioNuevo * 100) / 100;
  if (v.pedido) delete v.pedido.cotizar;
  anotar(v, `Precio: USD ${v.lineas[0]!.precio} + IVA`, por);
  return v;
}

/** «Ya le escribí»: el pedido deja de salir como pendiente de responder. */
export function marcarRespondido(v: Venta, por: Socio, ahora = new Date()): Venta {
  if (!v.pedido) throw new Error("Esta venta no vino de un pedido.");
  if (v.pedido.cotizar) throw new Error("Primero ponle precio.");
  v.pedido.respondido = ahora.toISOString();
  anotar(v, "Se le escribió con la propuesta", por, ahora);
  return v;
}

export interface TotalesVenta { unaVez: number; alMes: number; /** Lo que entra a la cuenta: con IVA. */ unaVezConIva: number; alMesConIva: number; anticipo: number; cobrado: number; falta: number; pagada: boolean; anticipoListo: boolean }
const redondo = (n: number) => Math.round(n * 100) / 100;
/** Los números de una venta. El anticipo es la mitad de lo de una vez más el primer mes de lo mensual. */
export function totalesVenta(v: Pick<Venta, "lineas" | "cobros">): TotalesVenta {
  const unaVez = redondo(v.lineas.filter((x) => x.cobro !== "al mes").reduce((n, x) => n + x.precio * x.cantidad, 0));
  const alMes = redondo(v.lineas.filter((x) => x.cobro === "al mes").reduce((n, x) => n + x.precio, 0));
  const unaVezConIva = redondo(unaVez * (1 + IVA)), alMesConIva = redondo(alMes * (1 + IVA));
  const total = redondo(unaVezConIva + alMesConIva);
  const anticipo = redondo(unaVezConIva / 2 + alMesConIva);
  const cobrado = redondo(v.cobros.reduce((n, c) => n + c.monto, 0));
  return { unaVez, alMes, unaVezConIva, alMesConIva, anticipo, cobrado, falta: Math.max(0, redondo(total - cobrado)), pagada: cobrado + 0.005 >= total, anticipoListo: cobrado + 0.005 >= anticipo };
}

/**
 * Lo que una venta debe hoy (sistema/239). De lo de una vez: la mitad al aceptar y todo al entregar. De lo mensual: un
 * mes al aceptar y otro por cada mes que corre (el mismo día), hasta que se entrega o se cierra.
 */
export function debeVenta(v: Pick<Venta, "lineas" | "cobros" | "estado" | "aceptada" | "entregada" | "creada">, hoy = hoyEcuador()): { meses: number; debido: number; debe: number; proximo?: string } {
  if (v.estado === "propuesta" || v.estado === "perdida") return { meses: 0, debido: 0, debe: 0 };
  const t = totalesVenta(v);
  const desde = hoyEcuador(new Date(v.aceptada ?? v.creada));
  const hasta = v.estado === "entregada" ? hoyEcuador(new Date(v.entregada ?? v.aceptada ?? v.creada)) : hoy;
  let meses = 0, proximo: string | undefined;
  if (t.alMes > 0) {
    const [a, m, d] = desde.split("-").map(Number) as [number, number, number];
    for (let k = 0; k < 600; k++) {
      const am = a * 12 + (m - 1) + k, ya = Math.floor(am / 12), mm = am % 12;
      const f = `${ya}-${String(mm + 1).padStart(2, "0")}-${String(Math.min(d, new Date(Date.UTC(ya, mm + 1, 0)).getUTCDate())).padStart(2, "0")}`;
      if (f > hasta) { if (v.estado === "aceptada") proximo = f; break; }
      meses++;
    }
  }
  const debido = redondo((v.estado === "entregada" ? t.unaVezConIva : t.unaVezConIva / 2) + t.alMesConIva * meses);
  return { meses, debido, debe: Math.max(0, redondo(debido - t.cobrado)), ...(proximo ? { proximo } : {}) };
}

/** La venta se acepta: se arman sus pasos con fecha, contando días hábiles desde hoy. */
export function aceptarVenta(v: Venta, quien: "cliente" | Socio, ahora = new Date()): Venta {
  if (v.estado === "aceptada" || v.estado === "entregada") return v;
  const hoy = hoyEcuador(ahora);
  v.estado = "aceptada"; v.aceptada = ahora.toISOString(); v.aceptadaPor = quien; delete v.perdida;
  if (!v.pasos.length) v.pasos = v.lineas.flatMap((x) => PASOS_SERVICIO[x.servicio].map(([texto, q, dia], i) => ({ id: `${x.servicio}-${i + 1}`, servicio: x.servicio, texto, quien: q, fecha: sumarHabiles(hoy, dia) })));
  anotar(v, quien === "cliente" ? "El cliente aceptó la propuesta" : "Se marcó como aceptada", quien === "cliente" ? undefined : quien, ahora);
  return v;
}

export function marcarPaso(v: Venta, paso: string, hecho: boolean, por: Socio, ahora = new Date()): Venta {
  const p = v.pasos.find((x) => x.id === paso);
  if (!p) throw new Error("Ese paso ya no está.");
  if (hecho) { p.hecho = p.hecho ?? ahora.toISOString(); p.por = por; } else { delete p.hecho; delete p.por; }
  return v;
}
/** Cambia de quién es un paso, su fecha o su texto; o agrega uno propio. */
export function editarPaso(v: Venta, paso: string | undefined, c: { texto?: string; quien?: string; fecha?: string; servicio?: string }, por: Socio): Venta {
  const quien = c.quien === "jay" || c.quien === "luna" ? c.quien : undefined;
  const fecha = c.fecha === "" ? "" : fechaValida(c.fecha) ? c.fecha : undefined;
  if (!paso) {
    const texto = txt(c.texto, 140);
    if (!texto) throw new Error("Escribe qué hay que hacer.");
    const servicio = v.lineas.find((x) => x.servicio === c.servicio)?.servicio ?? v.lineas[0]!.servicio;
    v.pasos.push({ id: `propio-${Date.now().toString(36)}`, servicio, texto, quien: quien ?? por, ...(fecha ? { fecha } : {}) });
    return v;
  }
  const p = v.pasos.find((x) => x.id === paso);
  if (!p) throw new Error("Ese paso ya no está.");
  if (c.texto !== undefined && txt(c.texto, 140)) p.texto = txt(c.texto, 140);
  if (quien) p.quien = quien;
  if (fecha !== undefined) { if (fecha) p.fecha = fecha; else delete p.fecha; }
  return v;
}
export function quitarPaso(v: Venta, paso: string): Venta { v.pasos = v.pasos.filter((x) => x.id !== paso); return v; }

/** Un pago que llegó a la cuenta (con IVA), confirmado por Jay o Luna. */
export function registrarCobroVenta(v: Venta, c: { monto: number; fecha?: string; nota?: string }, por: Socio, ahora = new Date()): Venta {
  if (!montoValido(c.monto)) throw new Error("Pon el monto que llegó a la cuenta.");
  if (v.estado === "perdida") throw new Error("Esta venta no se dio: vuelve a abrirla antes de anotar un pago.");
  // `cuando` identifica el pago (para poder quitarlo): dos en el mismo instante no comparten sello.
  let sello = ahora.getTime();
  while (v.cobros.some((x) => x.cuando === new Date(sello).toISOString())) sello++;
  v.cobros.push({ monto: redondo(c.monto), fecha: fechaValida(c.fecha) ? c.fecha : hoyEcuador(ahora), ...(txt(c.nota, 120) ? { nota: txt(c.nota, 120) } : {}), por, cuando: new Date(sello).toISOString() });
  anotar(v, `Pago de USD ${redondo(c.monto).toFixed(2)}`, por, ahora);
  // Un pago es una aceptación: si todavía era propuesta, pasa a trabajo.
  if (v.estado === "propuesta") aceptarVenta(v, por, ahora);
  return v;
}
export function quitarCobroVenta(v: Venta, cuando: string, por: Socio): Venta {
  const n = v.cobros.length;
  v.cobros = v.cobros.filter((c) => c.cuando !== cuando);
  if (v.cobros.length < n) anotar(v, "Se quitó un pago anotado por error", por);
  return v;
}
export function marcarEntregada(v: Venta, por: Socio, ahora = new Date()): Venta {
  if (v.estado !== "aceptada") throw new Error("Solo se entrega una venta que está en trabajo.");
  v.estado = "entregada"; v.entregada = ahora.toISOString();
  anotar(v, "Entregada al cliente", por, ahora);
  return v;
}
export function marcarPerdida(v: Venta, motivo: string, por: Socio, ahora = new Date()): Venta {
  v.estado = "perdida"; v.perdida = { cuando: ahora.toISOString(), motivo: txt(motivo, 160) };
  anotar(v, `No se dio${txt(motivo, 160) ? `: ${txt(motivo, 160)}` : ""}`, por, ahora);
  return v;
}
export function reabrirVenta(v: Venta, por: Socio): Venta {
  if (v.estado === "perdida") { v.estado = v.aceptada ? "aceptada" : "propuesta"; delete v.perdida; anotar(v, "Se volvió a abrir", por); }
  else if (v.estado === "entregada") { v.estado = "aceptada"; delete v.entregada; anotar(v, "Volvió a trabajo", por); }
  return v;
}

/** Una venta que todavía se cotiza (sistema/245) no tiene propuesta que mostrar: su enlace no abre hasta que tenga precio. */
export const ventaPorToken = (l: ListaVentas, token: string) => (/^[A-Za-z0-9_-]{8,24}$/.test(token) ? Object.values(l.ventas).find((v) => v.token === token && !v.pedido?.cotizar) : undefined);
/** Para comparar tokens sin filtrar tiempos. */
export const huellaToken = (t: string) => createHash("sha256").update(t).digest("hex").slice(0, 12);

/** Cuánto lleva: pasos hechos de cuántos, y el que sigue. */
export function avanceVenta(v: Pick<Venta, "pasos">) {
  const hechos = v.pasos.filter((p) => p.hecho).length;
  const sigue = [...v.pasos].filter((p) => !p.hecho).sort((a, b) => (a.fecha ?? "9").localeCompare(b.fecha ?? "9"))[0];
  return { hechos, total: v.pasos.length, sigue };
}

const usd = (n: number) => `USD ${n.toLocaleString("es-EC", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
/** El mensaje para mandarle la propuesta por WhatsApp. Lo envían Jay o Luna a mano. */
export function mensajeVenta(v: Venta, enlace: string, firma: string): string {
  const t = totalesVenta(v);
  const que = v.lineas.map((x) => x.nombre.toLowerCase()).join(", ").replace(/, ([^,]*)$/, " y $1");
  // Si lo pidió él desde su panel (sistema/245), no «quedamos» en nada: se le responde su pedido.
  return `Hola. ${v.pedido ? "Recibimos tu pedido. Aquí" : "Como quedamos, aquí"} está la propuesta de ${que} para ${v.cliente}: qué incluye, en cuánto tiempo y el precio${t.alMes ? " (lo de cada mes va aparte)" : ""}.\n\n${enlace}\n\nSi está bien, se acepta ahí mismo y empezamos.\n\n${firma}`;
}
/** La propuesta en texto, por si hay que pegarla en un correo. */
export function textoVenta(v: Venta): string {
  const t = totalesVenta(v);
  return [
    `Propuesta para ${v.cliente}`, "",
    ...v.lineas.flatMap((x) => { const s = servicioOferta(x.servicio); return [`${x.nombre}${x.cantidad > 1 ? ` × ${x.cantidad}` : ""} · ${usd(x.precio * x.cantidad)} + IVA${x.cobro === "al mes" ? " al mes" : ""}`, ...(s?.entrega ?? []).map((e) => `· ${e}`), ...(s?.dias ? [`Listo en ${s.dias} días hábiles.`] : []), ""]; }),
    ...(v.nota ? [v.nota, ""] : []),
    ...(t.unaVez ? [`Total: ${usd(t.unaVez)} + IVA = ${usd(t.unaVezConIva)}`] : []),
    ...(t.alMes ? [`Cada mes: ${usd(t.alMes)} + IVA = ${usd(t.alMesConIva)}`] : []),
    `Para empezar: ${usd(t.anticipo)} por transferencia. El resto, al entregar.`,
  ].join("\n");
}
export { SERVICIOS_OFERTA as SERVICIOS_PARA_VENDER };
