// Los módulos de la web Unmake (sistema/150): Turnos, Catálogo con pedido y Cotizador. Sirven para casi cualquier
// negocio y todo termina en su WhatsApp, con el mensaje ya armado. Sin nada del servidor: también corre en el navegador.
import { franjas, hoySegun, diaCuenca } from "./horario.ts";

export interface ModuloTurnos {
  /** Lo que se puede reservar y cuánto dura (en minutos). */
  servicios: { nombre: string; minutos: number }[];
  /** Cada cuántos minutos hay un turno (15, 20, 30, 60). */
  cada: number;
  /** Cuántos días hacia adelante se puede pedir (1 a 21). */
  dias: number;
  /** Si una hora pedida ya no se le ofrece a nadie más (sistema/151). Sin esto, el negocio confirma cada uno por WhatsApp. */
  bloquear?: boolean;
}
export interface ModuloCatalogo {
  titulo: string;
  /** Precio en dólares; 0 = «consultar». grupo agrupa en la lista («Entradas», «Bebidas»). */
  items: { nombre: string; precio: number; detalle?: string; grupo?: string }[];
  /** Precios de ejemplo (en la muestra, sistema/151): la web lo dice para no inventar nada. */
  ejemplo?: boolean;
}
export interface ModuloCotizador {
  titulo: string;
  /** Cada pregunta con sus opciones y lo que suma cada una, en dólares. */
  preguntas: { texto: string; opciones: { nombre: string; precio: number }[] }[];
  /** Lo mínimo de cualquier trabajo. */
  base: number;
  /** Cuánto puede variar el precio final, en %: el cotizador da un rango, nunca un precio cerrado. */
  margen: number;
  /** Precios de ejemplo (en la muestra, sistema/151). */
  ejemplo?: boolean;
}
export interface Modulos { turnos?: ModuloTurnos; catalogo?: ModuloCatalogo; cotizador?: ModuloCotizador }
export type TipoModulo = keyof Modulos;
export const TIPOS_MODULO: TipoModulo[] = ["turnos", "catalogo", "cotizador"];
export const NOMBRE_MODULO: Record<TipoModulo, string> = { turnos: "Turnos", catalogo: "Catálogo con pedido", cotizador: "Cotizador" };
export const IDEA_MODULO: Record<TipoModulo, string> = {
  turnos: "Elige servicio, día y hora según su horario, y le llega por WhatsApp. Barberías, consultorios, talleres, gimnasios.",
  catalogo: "Sus productos o platos con precio: arma su pedido y lo manda por WhatsApp con el total. Restaurantes, panaderías, tiendas.",
  cotizador: "Unas preguntas y un precio estimado, que le llega por WhatsApp. Construcción, fotografía, eventos, imprentas.",
};

const precioDe = (s: string) => { const m = s.replace(",", ".").match(/(\d+(?:\.\d{1,2})?)/); return m ? Number(m[1]) : 0; };

/** Un módulo nuevo, armado con lo que ya se sabe del negocio. */
export function moduloInicial<T extends TipoModulo>(tipo: T, c: { servicios: string[]; detalles: string[] }): NonNullable<Modulos[T]> {
  const servicios = c.servicios.length ? c.servicios : ["Consulta"];
  if (tipo === "turnos") return { servicios: servicios.slice(0, 6).map((nombre) => ({ nombre, minutos: 30 })), cada: 30, dias: 7 } as unknown as NonNullable<Modulos[T]>;
  if (tipo === "catalogo") return { titulo: "Pide aquí", items: servicios.slice(0, 8).map((nombre, i) => ({ nombre, precio: precioDe(c.detalles[i] ?? ""), detalle: "" })) } as unknown as NonNullable<Modulos[T]>;
  return { titulo: "¿Cuánto cuesta?", base: 0, margen: 15, preguntas: [{ texto: "¿Qué necesitas?", opciones: servicios.slice(0, 5).map((nombre) => ({ nombre, precio: 0 })) }] } as unknown as NonNullable<Modulos[T]>;
}

/** El módulo que le sirve a cada rubro (sistema/151), para mostrárselo en su muestra: la web completa, con lo que
 *  más le sirve. Turnos a quien atiende con cita; Catálogo a quien vende comida; Cotizador a quien hace trabajos a medida.
 *  Los precios del catálogo y del cotizador son de ejemplo y la web lo dice. */
export function moduloDelRubro(grupo: string | undefined): TipoModulo {
  if (grupo === "comida" || grupo === "restaurante") return "catalogo";
  if (grupo === "taller") return "cotizador";
  return "turnos";
}

export function modulosDeMuestra(grupo: string | undefined, c: { servicios: string[]; detalles: string[] }): Modulos {
  // Un restaurante fino no vende por catálogo: su web reserva mesa (Mantel, sistema/192). Si quiere pedidos, se activan a mano.
  if (grupo === "restaurante") return {};
  const tipo = moduloDelRubro(grupo);
  const servicios = c.servicios.length ? c.servicios : ["Consulta"];
  if (tipo === "catalogo") {
    // Precios de ejemplo que suenan a su rubro (sistema/188): un restaurante fino no vende su menú degustación a USD 6,50.
    const PRECIOS = grupo === "restaurante" ? [45, 28, 32, 12, 18, 9] : [6.5, 8.9, 4.5, 2.5, 12, 3.5];
    return { catalogo: { titulo: "Pide aquí", ejemplo: true, items: servicios.slice(0, 6).map((nombre, i) => ({ nombre, precio: precioDe(c.detalles[i] ?? "") || PRECIOS[i % PRECIOS.length]! })) } };
  }
  if (tipo === "cotizador") {
    const PRECIOS = [250, 400, 600, 900, 1200];
    return { cotizador: { titulo: "¿Cuánto cuesta?", base: 0, margen: 20, ejemplo: true, preguntas: [
      { texto: "¿Qué necesitas?", opciones: servicios.slice(0, 5).map((nombre, i) => ({ nombre, precio: PRECIOS[i]! })) },
      { texto: "¿Para cuándo?", opciones: [{ nombre: "Sin apuro", precio: 0 }, { nombre: "Este mes", precio: 50 }, { nombre: "Urgente", precio: 150 }] },
    ] } };
  }
  return { turnos: moduloInicial("turnos", { servicios, detalles: c.detalles }) };
}

const texto = (x: unknown, max: number, que: string) => {
  const t = String(x ?? "").replace(/\s+/g, " ").trim();
  if (t.length > max) throw new Error(`${que}: máximo ${max} letras.`);
  return t;
};
const numero = (x: unknown, min: number, max: number, que: string) => {
  const n = Number(x);
  if (!Number.isFinite(n) || n < min || n > max) throw new Error(`${que}: entre ${min} y ${max}.`);
  return Math.round(n * 100) / 100;
};
const lista = <T,>(x: unknown, max: number, que: string, f: (y: Record<string, unknown>, i: number) => T) => {
  if (!Array.isArray(x)) throw new Error(`${que}: falta la lista.`);
  if (x.length > max) throw new Error(`${que}: hasta ${max}.`);
  return x.map((y, i) => f((y ?? {}) as Record<string, unknown>, i));
};

/** Revisa y limpia los módulos que llegan del editor. Lo vacío no se guarda. */
export function limpiarModulos(m: unknown): Modulos {
  const x = (m ?? {}) as Record<string, Record<string, unknown> | undefined>;
  const out: Modulos = {};
  if (x.turnos) {
    const servicios = lista(x.turnos.servicios, 12, "Servicios del turno", (s, i) => ({ nombre: texto(s.nombre, 50, `Servicio ${i + 1}`), minutos: numero(s.minutos, 5, 480, `Minutos del servicio ${i + 1}`) })).filter((s) => s.nombre);
    if (!servicios.length) throw new Error("Turnos: pon al menos un servicio.");
    const cada = numero(x.turnos.cada, 5, 240, "Cada cuántos minutos");
    out.turnos = { servicios, cada, dias: Math.round(numero(x.turnos.dias, 1, 21, "Días hacia adelante")), ...(x.turnos.bloquear === true ? { bloquear: true } : {}) };
  }
  if (x.catalogo) {
    const items = lista(x.catalogo.items, 60, "Productos", (s, i) => ({ nombre: texto(s.nombre, 60, `Producto ${i + 1}`), precio: numero(s.precio ?? 0, 0, 100000, `Precio de ${String(s.nombre ?? i + 1)}`), detalle: texto(s.detalle, 120, `Detalle ${i + 1}`) || undefined, grupo: texto(s.grupo, 40, `Grupo ${i + 1}`) || undefined })).filter((s) => s.nombre);
    if (!items.length) throw new Error("Catálogo: pon al menos un producto.");
    out.catalogo = { titulo: texto(x.catalogo.titulo, 50, "Título del catálogo") || "Pide aquí", items, ...(x.catalogo.ejemplo === true ? { ejemplo: true } : {}) };
  }
  if (x.cotizador) {
    const preguntas = lista(x.cotizador.preguntas, 6, "Preguntas del cotizador", (p, i) => ({
      texto: texto(p.texto, 100, `Pregunta ${i + 1}`),
      opciones: lista(p.opciones, 8, `Opciones de la pregunta ${i + 1}`, (o, j) => ({ nombre: texto(o.nombre, 60, `Opción ${j + 1}`), precio: numero(o.precio ?? 0, 0, 1000000, `Precio de la opción ${j + 1}`) })).filter((o) => o.nombre),
    })).filter((p) => p.texto && p.opciones.length);
    if (!preguntas.length) throw new Error("Cotizador: pon al menos una pregunta con opciones.");
    out.cotizador = { titulo: texto(x.cotizador.titulo, 50, "Título del cotizador") || "¿Cuánto cuesta?", preguntas, base: numero(x.cotizador.base ?? 0, 0, 1000000, "Precio base"), margen: Math.round(numero(x.cotizador.margen ?? 15, 0, 60, "Margen")), ...(x.cotizador.ejemplo === true ? { ejemplo: true } : {}) };
  }
  return out;
}

// ——— Turnos ———

const DIA_CORTO = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"];
const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const hhmm = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;

/** Los días que abre (desde hoy, en Cuenca) y sus horas libres para un servicio. Hoy no ofrece horas que ya pasaron
 *  (con media hora de margen); un turno no se ofrece si el servicio no alcanza a terminar antes de cerrar. */
export function diasConTurnos(horario: [string, string][], t: Pick<ModuloTurnos, "cada" | "dias">, minutos: number, ahora = new Date(), ocupados: Record<string, [number, number][]> = {}) {
  const local = new Date(ahora.toLocaleString("en-US", { timeZone: "America/Guayaquil" }));
  const ya = local.getHours() * 60 + local.getMinutes() + 30;
  const out: { clave: string; etiqueta: string; horas: string[] }[] = [];
  for (let d = 0; d < t.dias; d++) {
    const dia = new Date(ahora.getTime() + d * 86_400_000);
    const loc = new Date(dia.toLocaleString("en-US", { timeZone: "America/Guayaquil" }));
    const horas: string[] = [];
    const clave = `${loc.getFullYear()}-${loc.getMonth() + 1}-${loc.getDate()}`;
    // Con turnos bloqueados, una hora que se cruza con uno ya pedido no se ofrece.
    const tomado = (m: number) => (ocupados[clave] ?? []).some(([x, y]) => m < y && m + minutos > x);
    for (const [a, b] of franjas(hoySegun(horario, dia))) {
      for (let m = Math.ceil(a / t.cada) * t.cada; m + minutos <= b; m += t.cada) if ((d > 0 || m >= ya) && !tomado(m)) horas.push(hhmm(m));
    }
    if (!horas.length) continue;
    const etiqueta = d === 0 ? "Hoy" : d === 1 ? "Mañana" : `${DIA_CORTO[diaCuenca(dia)]} ${loc.getDate()} ${MES[loc.getMonth()]}`;
    out.push({ clave, etiqueta, horas });
  }
  return out;
}

export const mensajeTurno = (negocio: string, servicio: string, dia: string, hora: string, nombre: string) =>
  `Hola ${negocio}, quiero un turno: ${servicio}, ${dia.toLowerCase()} a las ${hora}.${nombre.trim() ? ` Soy ${nombre.trim()}.` : ""} ¿Me lo confirman?`;

// ——— Catálogo ———

export const dolares = (n: number) => `USD ${n.toLocaleString("es-EC", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

/** El pedido con su total. Lo que no tiene precio va como «a consultar» y no suma. */
export function mensajePedido(negocio: string, items: ModuloCatalogo["items"], cantidades: Record<number, number>, nombre: string) {
  const lineas = Object.entries(cantidades).filter(([, n]) => n > 0).map(([i, n]) => {
    const it = items[Number(i)]!;
    return `• ${n} × ${it.nombre}${it.precio ? ` (${dolares(it.precio * n)})` : " (a consultar)"}`;
  });
  const total = Object.entries(cantidades).reduce((s, [i, n]) => s + (items[Number(i)]?.precio ?? 0) * n, 0);
  return { total, texto: `Hola ${negocio}, quiero hacer un pedido:\n${lineas.join("\n")}\nTotal: ${dolares(total)}${nombre.trim() ? `\nSoy ${nombre.trim()}.` : ""}` };
}

// ——— Cotizador ———

/** El rango estimado: base + lo elegido, más y menos el margen, redondeado a 5. */
export function estimarCotizacion(c: ModuloCotizador, elegidas: number[]) {
  const suma = c.base + c.preguntas.reduce((s, p, i) => s + (p.opciones[elegidas[i] ?? -1]?.precio ?? 0), 0);
  const r5 = (n: number) => Math.max(0, Math.round(n / 5) * 5);
  return { desde: r5(suma * (1 - c.margen / 100)), hasta: r5(suma * (1 + c.margen / 100)), suma };
}

export function mensajeCotizacion(negocio: string, c: ModuloCotizador, elegidas: number[], nombre: string) {
  const { desde, hasta } = estimarCotizacion(c, elegidas);
  const lineas = c.preguntas.map((p, i) => `• ${p.texto} ${p.opciones[elegidas[i] ?? -1]?.nombre ?? "—"}`);
  return `Hola ${negocio}, quiero una cotización:\n${lineas.join("\n")}\nEn su web me sale entre ${dolares(desde)} y ${dolares(hasta)}.${nombre.trim() ? `\nSoy ${nombre.trim()}.` : ""}`;
}
