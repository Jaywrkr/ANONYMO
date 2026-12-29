// Los módulos de la web Unmake (sistema/150): Turnos, Catálogo con pedido y Cotizador. Sirven para casi cualquier
// negocio y todo termina en su WhatsApp, con el mensaje ya armado. Sin nada del servidor: también corre en el navegador.
import { franjas, hoySegun, diaCuenca } from "./horario.ts";

/** Qué se reserva (sistema/246): una cita (lo de siempre), una mesa (con cuántas personas) o un cupo en una clase. */
export type TipoReserva = "cita" | "mesa" | "clase" | "estadia";
/** Lo que se puede reservar. `cupos`: cuántos caben a la misma hora (mesas del local, lugares de la clase); sin esto, uno.
 *  `horas`: si tiene horario fijo (una clase), sus días y horas, [día 0 = lunes … 6 = domingo, «18:30»]; sin esto, sale del horario del negocio. */
export interface ServicioTurno {
  nombre: string; minutos: number; cupos?: number; horas?: [number, string][];
  /** Reserva por noches (sistema/251): para cuántas personas es esta habitación, y su precio por noche (0 = no se dice). */
  capacidad?: number;
  precio?: number;
  /** Una clase suelta, de una sola fecha (sistema/247): [«2027-1-9», «10:00»]. Se suma a las de cada semana. */
  sueltas?: [string, string][];
}
export interface ModuloTurnos {
  /** Sin esto, es una cita. */
  tipo?: TipoReserva;
  /** Mesa: hasta cuántas personas en una reserva. */
  personas?: number;
  /** Mesa (sistema/247): para cuántos es cada mesa ([2, 2, 4, 6]). Con esto, a cada reserva le toca la mesa más chica
   *  en la que entra; sin esto, se cuentan mesas iguales (`cupos` del servicio). */
  mesas?: number[];
  /** Quiénes atienden (sistema/250), solo en turnos con cita: el cliente elige con quién, o «cualquiera». Con esto, una
   *  hora se llena cuando todos están ocupados, y cada reserva queda con su persona. */
  equipo?: string[];
  /** Días que no se atiende (sistema/247): feriados, vacaciones. Como «2027-1-1». Ese día no se ofrece nada. */
  cerrado?: string[];
  /** Lo que se puede reservar y cuánto dura (en minutos). */
  servicios: ServicioTurno[];
  /** Cada cuántos minutos hay un turno (15, 20, 30, 60). */
  cada: number;
  /** Cuántos días hacia adelante se puede pedir (1 a 21). */
  dias: number;
  /** Si una hora pedida ya no se le ofrece a nadie más (sistema/151). Sin esto, el negocio confirma cada uno por WhatsApp. */
  bloquear?: boolean;
  /** Horarios de ejemplo (en la muestra de un estudio de clases, sistema/246): la web lo dice para no inventar nada. */
  ejemplo?: boolean;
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
  turnos: "Elige servicio, día y hora según su horario, y queda anotado en el panel con su nombre. Barberías, consultorios, talleres, gimnasios.",
  catalogo: "Sus productos o platos con precio: arma su pedido y lo manda por WhatsApp con el total. Restaurantes, panaderías, tiendas.",
  cotizador: "Unas preguntas y un precio estimado, que le llega por WhatsApp. Construcción, fotografía, eventos, imprentas.",
};

const precioDe = (s: string) => { const m = s.replace(",", ".").match(/(\d+(?:\.\d{1,2})?)/); return m ? Number(m[1]) : 0; };

/** Un módulo nuevo, armado con lo que ya se sabe del negocio. */
export const NOMBRE_RESERVA: Record<TipoReserva, string> = { cita: "Turnos", mesa: "Reserva de mesa", clase: "Cupos por clase", estadia: "Reserva por noches" };
export const IDEA_RESERVA: Record<TipoReserva, string> = {
  cita: "Elige servicio, día y hora según su horario, y queda anotado en el panel con su nombre. Barberías, consultorios, talleres.",
  mesa: "Elige cuántos son, día y hora, y queda anotado en el panel con su nombre. Con el número de mesas, una hora llena ya no se ofrece. Restaurantes y cafés.",
  clase: "Sus clases con día, hora y cupos: cada quien reserva su lugar y se ve cuántos quedan. Yoga, pilates, gimnasios, talleres.",
  estadia: "Sus habitaciones o cabañas: elige llegada, salida y cuántos son, y queda anotado en el panel con su nombre. Las fechas tomadas ya no se ofrecen. Hoteles, hostales, cabañas.",
};
/** Las palabras de cada tipo, para la web y para su panel. */
export const PALABRAS_RESERVA: Record<TipoReserva, { eyebrow: string; titulo: string; uno: string; pedidos: string }> = {
  cita: { eyebrow: "Turnos", titulo: "Pide tu turno en un minuto.", uno: "turno", pedidos: "Turnos pedidos" },
  mesa: { eyebrow: "Reservas", titulo: "Reserva tu mesa.", uno: "mesa", pedidos: "Mesas reservadas" },
  clase: { eyebrow: "Clases", titulo: "Reserva tu cupo.", uno: "cupo", pedidos: "Cupos reservados" },
  estadia: { eyebrow: "Reservas", titulo: "Reserva tus noches.", uno: "reserva", pedidos: "Noches reservadas" },
};

const HORAS_CLASE = ["07:00", "18:30", "09:00", "19:30"];
/** La forma que mejor le calza a un rubro (sistema/247): el editor la marca como recomendada. Es una sugerencia; elige él. */
export function formaRecomendada(rubro: string): "turnos" | "mesa" | "clase" | "estadia" | "catalogo" | "cotizador" {
  const r = rubro.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (/hotel|hostal|hosped|hoster|caban|aloja|glamping|posada|lodge|airbnb|quinta/.test(r)) return "estadia";
  // sistema/254: quien va a la casa del cliente cotiza; una academia vende cupos por clase (cae abajo, en «academia»).
  if (/a domicilio|plomer|gasfit|electricista|cerrajer|fumig|jardiner|mudanza|limpieza|tecnico/.test(r)) return "cotizador";
  if (/\bcursos?\b|capacitaci|instituto|clases de|idiomas|tutori/.test(r)) return "clase";
  if (/yoga|pilates|gimnas|gym|crossfit|funcional|baile|danza|barre|spinning|box|academia|taller de/.test(r)) return "clase";
  if (/hamburgues|burger|pizz|comida rapida|sanduch|alitas|tacos|panader|pasteler|heladeri|tienda|floris|licor|boutique|ropa|zapat|joyer|regalos|libreri|ferreter|papeler|mascotas|bazar/.test(r)) return "catalogo";
  if (/restaurant|bistr|parrilla|marisquer|gourmet|vinoteca|cafe|bar\b|cevich/.test(r)) return "mesa";
  if (/mecanic|automotr|taller|carpinter|muebl|construc|remodel|arquitect|electric|plomer|pint|cerrajer|imprenta|fotograf|eventos/.test(r)) return "cotizador";
  return "turnos";
}

/** Un módulo de reservas nuevo, del tipo que elija, armado con lo que ya se sabe del negocio (sistema/246). */
export function reservaInicial(tipo: TipoReserva, c: { servicios: string[]; detalles: string[] }): ModuloTurnos {
  if (tipo === "mesa") return { tipo, personas: 8, servicios: [{ nombre: "Mesa", minutos: 90, cupos: 6 }], cada: 30, dias: 14 };
  // Por noches: cada tipo de habitación con cuántas hay y para cuántos es. Los precios los pone el negocio.
  if (tipo === "estadia") return { tipo, servicios: [{ nombre: "Habitación doble", minutos: 1440, cupos: 3, capacidad: 2 }, { nombre: "Habitación familiar", minutos: 1440, capacidad: 4 }], cada: 60, dias: 180 };
  // Cada clase nace con tres días y una hora distinta, para que la semana no se vea calcada: el negocio pone las suyas.
  if (tipo === "clase") return { tipo, servicios: (c.servicios.length ? c.servicios : ["Clase"]).slice(0, 4).map((nombre, i) => ({ nombre, minutos: 60, cupos: 10, horas: (i % 2 ? [1, 3, 5] : [0, 2, 4]).map((d) => [d, HORAS_CLASE[i % HORAS_CLASE.length]!] as [number, string]) })), cada: 60, dias: 7 };
  return moduloInicial("turnos", c);
}

export function moduloInicial<T extends TipoModulo>(tipo: T, c: { servicios: string[]; detalles: string[] }): NonNullable<Modulos[T]> {
  const servicios = c.servicios.length ? c.servicios : ["Consulta"];
  if (tipo === "turnos") return { servicios: servicios.slice(0, 6).map((nombre) => ({ nombre, minutos: 30 })), cada: 30, dias: 7 } as unknown as NonNullable<Modulos[T]>;
  if (tipo === "catalogo") return { titulo: "Pide aquí", items: servicios.slice(0, 8).map((nombre, i) => ({ nombre, precio: precioDe(c.detalles[i] ?? ""), detalle: "" })) } as unknown as NonNullable<Modulos[T]>;
  return { titulo: "¿Cuánto cuesta?", base: 0, margen: 15, preguntas: [{ texto: "¿Qué necesitas?", opciones: servicios.slice(0, 5).map((nombre) => ({ nombre, precio: 0 })) }] } as unknown as NonNullable<Modulos[T]>;
}

/**
 * Las clases, los turnos y el catálogo siguen a los servicios (sistema/255). Nacen de la lista de servicios de la muestra;
 * si el negocio cambia sus servicios y el módulo sigue siendo el de nacimiento (todos sus nombres salían de la lista vieja),
 * se rehace con los nuevos: lo que ya tenía un servicio (duración, cupos, horas, precio) se conserva por su nombre. Un módulo
 * que el negocio ya armó a mano (con nombres propios) no se toca. Mesas y noches no salen de los servicios.
 */
export function seguirServicios(m: Modulos | undefined, antes: string[], ahora: string[], detalles: string[]): Modulos | undefined {
  if (!m) return m;
  const viejos = new Set(antes.map((x) => x.trim().toLowerCase()));
  const deLaLista = (nombres: string[]) => nombres.length > 0 && nombres.every((n) => viejos.has(n.trim().toLowerCase()));
  const out: Modulos = { ...m };
  const t = m.turnos;
  if (t && (!t.tipo || t.tipo === "cita" || t.tipo === "clase") && deLaLista(t.servicios.map((x) => x.nombre))) {
    const nuevo = reservaInicial(t.tipo ?? "cita", { servicios: ahora, detalles });
    const por = new Map(t.servicios.map((x) => [x.nombre.trim().toLowerCase(), x]));
    out.turnos = { ...t, servicios: nuevo.servicios.map((x) => ({ ...x, ...(por.get(x.nombre.trim().toLowerCase()) ?? {}), nombre: x.nombre })) };
  }
  const k = m.catalogo;
  if (k && deLaLista(k.items.map((x) => x.nombre))) {
    const nuevo = moduloInicial("catalogo", { servicios: ahora, detalles });
    const por = new Map(k.items.map((x) => [x.nombre.trim().toLowerCase(), x]));
    out.catalogo = { ...k, items: nuevo.items.map((x) => ({ ...x, ...(por.get(x.nombre.trim().toLowerCase()) ?? {}), nombre: x.nombre })) };
  }
  return out;
}

/** El módulo que le sirve a cada rubro (sistema/151), para mostrárselo en su muestra: la web completa, con lo que
 *  más le sirve. Turnos a quien atiende con cita; Catálogo a quien vende comida; Cotizador a quien hace trabajos a medida.
 *  Los precios del catálogo y del cotizador son de ejemplo y la web lo dice. */
/** Los rubros que dan clases en grupo: su muestra nace con «Cupos por clase» (sistema/246). */
export const RUBROS_DE_CLASES = ["yoga", "gimnasio", "cursos"];
export function moduloDelRubro(grupo: string | undefined): TipoModulo {
  if (grupo === "comida" || grupo === "restaurante" || grupo === "tienda") return "catalogo";
  if (grupo === "taller" || grupo === "domicilio") return "cotizador";
  return "turnos";
}

export function modulosDeMuestra(grupo: string | undefined, c: { servicios: string[]; detalles: string[] }): Modulos {
  // Un restaurante fino no vende por catálogo: su web reserva mesa (Mantel, sistema/192). Si quiere pedidos, se activan a mano.
  if (grupo === "restaurante") return {};
  const tipo = moduloDelRubro(grupo);
  const servicios = c.servicios.length ? c.servicios : ["Consulta"];
  if (tipo === "catalogo") {
    // Precios de ejemplo que suenan a su rubro (sistema/188): un restaurante fino no vende su menú degustación a USD 6,50.
    const PRECIOS = grupo === "restaurante" ? [45, 28, 32, 12, 18, 9] : grupo === "tienda" ? [39, 59, 24, 85, 18, 45] : [6.5, 8.9, 4.5, 2.5, 12, 3.5];
    return { catalogo: { titulo: "Pide aquí", ejemplo: true, items: servicios.slice(0, 6).map((nombre, i) => ({ nombre, precio: precioDe(c.detalles[i] ?? "") || PRECIOS[i % PRECIOS.length]! })) } };
  }
  if (tipo === "cotizador") {
    const PRECIOS = [250, 400, 600, 900, 1200];
    return { cotizador: { titulo: "¿Cuánto cuesta?", base: 0, margen: 20, ejemplo: true, preguntas: [
      { texto: "¿Qué necesitas?", opciones: servicios.slice(0, 5).map((nombre, i) => ({ nombre, precio: PRECIOS[i]! })) },
      { texto: "¿Para cuándo?", opciones: [{ nombre: "Sin apuro", precio: 0 }, { nombre: "Este mes", precio: 50 }, { nombre: "Urgente", precio: 150 }] },
    ] } };
  }
  // Un hotel, un hostal o unas cabañas reservan por noches (sistema/251). Los tipos de habitación son de ejemplo.
  if (grupo === "hospedaje") return { turnos: { ...reservaInicial("estadia", c), ejemplo: true } };
  // Un estudio de yoga o un gimnasio no da citas: llena clases. Los días y las horas son de ejemplo y la web lo dice.
  if (grupo && RUBROS_DE_CLASES.includes(grupo)) return { turnos: { ...reservaInicial("clase", { servicios, detalles: c.detalles }), ejemplo: true } };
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

const HORA = /^([01]?\d|2[0-3]):[0-5]\d$/;
/** Una fecha como la guarda la web («2027-1-9») o como la da un campo de fecha («2027-01-09»). */
const esFecha = (f: unknown) => typeof f === "string" && /^20\d\d-(0?[1-9]|1[0-2])-(0?[1-9]|[12]\d|3[01])$/.test(f);
export const claveDe = (f: string) => f.split("-").map(Number).join("-");
const numDe = (clave: string) => { const [a, m, d] = clave.split("-").map(Number); return a! * 10000 + m! * 100 + d!; };

/** ¿Entra un grupo de `personas` con lo ya reservado? (sistema/247). A cada reserva le toca la mesa más chica en la que
 *  entra, empezando por los grupos grandes. Devuelve cuántas mesas le sirven todavía a ese grupo. */
export function mesasLibresPara(mesas: number[], yaSentados: number[], personas: number): number {
  const libres = [...mesas].sort((a, b) => a - b);
  for (const g of [...yaSentados].sort((a, b) => b - a)) {
    const i = libres.findIndex((m) => m >= g);
    // Un grupo que ya no entra en ninguna (cambiaron las mesas después) ocupa igual la más grande que quede.
    libres.splice(i >= 0 ? i : libres.length - 1, 1);
    if (!libres.length) return 0;
  }
  return libres.filter((m) => m >= personas).length;
}

// ——— Reserva por noches (sistema/251) ———
const DIA_C = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"], MES_C = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
/** «2027-1-9» → «sáb 9 ene». */
export const fechaCorta = (clave: string) => { const [a, m, d] = clave.split("-").map(Number); return `${DIA_C[new Date(a!, m! - 1, d!).getDay()]} ${d} ${MES_C[m! - 1]}`; };
/** Las noches de una estadía, como claves: llegar el 9 y quedarse 2 noches = el 9 y el 10. */
export function nochesDe(llegada: string, noches: number): string[] {
  const [a, m, d] = llegada.split("-").map(Number);
  return Array.from({ length: noches }, (_, i) => { const f = new Date(a!, m! - 1, d! + i); return `${f.getFullYear()}-${f.getMonth() + 1}-${f.getDate()}`; });
}
/** Cuántas noches hay entre dos fechas («2027-1-9» → «2027-1-11» = 2). Negativo o cero si están al revés. */
export function nochesEntre(llegada: string, salida: string): number {
  const f = (c: string) => { const [a, m, d] = c.split("-").map(Number); return Date.UTC(a!, m! - 1, d!); };
  return Math.round((f(salida) - f(llegada)) / 86_400_000);
}
export const hoyClave = (ahora = new Date()) => { const h = new Date(ahora.toLocaleString("en-US", { timeZone: "America/Guayaquil" })); return `${h.getFullYear()}-${h.getMonth() + 1}-${h.getDate()}`; };
export const TOPE_NOCHES = 30;
/** ¿Se puede esa estadía? Devuelve por qué no, o nada si se puede. `ocupados`: una entrada por noche tomada, con su habitación. */
export function estadiaNoSePuede(t: Pick<ModuloTurnos, "dias" | "cerrado">, s: Pick<ServicioTurno, "nombre" | "cupos" | "capacidad">, llegada: string, noches: number, personas: number, ocupados: Record<string, HoraOcupada[]> = {}, ahora = new Date()): string | undefined {
  if (!esFecha(llegada) || !Number.isInteger(noches) || noches < 1) return "Elige tu llegada y tu salida.";
  if (noches > TOPE_NOCHES) return `Por aquí se reservan hasta ${TOPE_NOCHES} noches. Para más, escríbenos.`;
  const desde = nochesEntre(hoyClave(ahora), llegada);
  if (desde < 0) return "Esa fecha de llegada ya pasó.";
  if (desde + noches > t.dias) return `Por aquí se reserva hasta con ${t.dias} días de anticipación. Para más adelante, escríbenos.`;
  if (!(personas >= 1 && personas <= (s.capacidad ?? 2))) return `${s.nombre} es para hasta ${s.capacidad ?? 2} ${(s.capacidad ?? 2) === 1 ? "persona" : "personas"}.`;
  for (const n of nochesDe(llegada, noches)) {
    if (t.cerrado?.includes(n)) return `El ${fechaCorta(n)} no recibimos huéspedes. Prueba otras fechas.`;
    if ((ocupados[n] ?? []).filter((o) => o[2] === s.nombre).length >= Math.max(1, s.cupos ?? 1)) return `${s.nombre} ya no está libre la noche del ${fechaCorta(n)}. Prueba otras fechas u otra habitación.`;
  }
  return undefined;
}

/** Quiénes del equipo siguen libres a una hora (sistema/250). `tomados`: con quién es cada reserva que se cruza (una vieja,
 *  sin persona, le quita el lugar a alguien igual). `con`: si piden a una persona, solo ella cuenta. */
export function libresDelEquipo(equipo: string[], tomados: (string | undefined)[], con = ""): string[] {
  const libres = equipo.filter((p) => !tomados.includes(p));
  const sinNombre = tomados.filter((p) => !p || !equipo.includes(p)).length;
  const quedan = libres.slice(0, Math.max(0, libres.length - sinNombre));
  return con ? quedan.filter((p) => p === con) : quedan;
}

/** Revisa y limpia los módulos que llegan del editor. Lo vacío no se guarda. */
export function limpiarModulos(m: unknown): Modulos {
  const x = (m ?? {}) as Record<string, Record<string, unknown> | undefined>;
  const out: Modulos = {};
  if (x.turnos) {
    const tipo: TipoReserva = x.turnos.tipo === "mesa" || x.turnos.tipo === "clase" || x.turnos.tipo === "estadia" ? x.turnos.tipo : "cita";
    const servicios = lista(x.turnos.servicios, 12, "Servicios del turno", (s, i): ServicioTurno => {
      const horas = Array.isArray(s.horas) ? (s.horas as unknown[]).slice(0, 28).map((h) => {
        const [d, hh] = Array.isArray(h) ? h : [];
        if (!Number.isInteger(d) || (d as number) < 0 || (d as number) > 6 || typeof hh !== "string" || !/^([01]?\d|2[0-3]):[0-5]\d$/.test(hh)) throw new Error(`Horario de ${String(s.nombre ?? i + 1)}: cada clase lleva su día y su hora (18:30).`);
        return [d as number, hh.padStart(5, "0")] as [number, string];
      }) : [];
      const sueltas = (Array.isArray(s.sueltas) ? (s.sueltas as unknown[]).slice(0, 20) : []).map((h) => {
        const [f, hh] = Array.isArray(h) ? h : [];
        if (!esFecha(f) || typeof hh !== "string" || !HORA.test(hh)) throw new Error(`Clase suelta de ${String(s.nombre ?? i + 1)}: lleva su fecha y su hora.`);
        return [claveDe(f as string), hh.padStart(5, "0")] as [string, string];
      }).filter(([f], j, l) => l.findIndex((x) => x[0] === f && x[1] === l[j]![1]) === j).sort((a, b) => numDe(a[0]) - numDe(b[0]) || a[1].localeCompare(b[1]));
      // Sin repetidas y en orden: lunes primero, la más temprana primero.
      const unicas = [...new Map(horas.map((h) => [`${h[0]} ${h[1]}`, h])).values()].sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1]));
      return {
        nombre: texto(s.nombre, 50, `Servicio ${i + 1}`), minutos: tipo === "estadia" ? 1440 : numero(s.minutos, 5, 480, `Minutos del servicio ${i + 1}`),
        ...(tipo === "estadia" ? { capacidad: Math.round(numero(s.capacidad ?? 2, 1, 30, `Para cuántos es ${String(s.nombre ?? i + 1)}`)), ...(Number(s.precio) > 0 ? { precio: numero(s.precio, 0, 100000, `Precio por noche de ${String(s.nombre ?? i + 1)}`) } : {}) } : {}),
        ...(s.cupos !== undefined && Number(s.cupos) > 1 ? { cupos: Math.round(numero(s.cupos, 1, 200, `Cupos de ${String(s.nombre ?? i + 1)}`)) } : {}),
        ...(tipo === "clase" && unicas.length ? { horas: unicas } : {}),
        ...(tipo === "clase" && sueltas.length ? { sueltas } : {}),
      };
    }).filter((s) => s.nombre);
    if (!servicios.length) throw new Error("Turnos: pon al menos un servicio.");
    if (tipo === "clase" && servicios.some((s) => !s.horas?.length && !s.sueltas?.length)) throw new Error("Cada clase necesita al menos un día con su hora.");
    const mesas = tipo === "mesa" && Array.isArray(x.turnos.mesas) ? (x.turnos.mesas as unknown[]).slice(0, 80).map((m) => Math.round(numero(m, 1, 40, "Para cuántos es cada mesa"))).sort((a, b) => a - b) : [];
    const equipo = tipo === "cita" && Array.isArray(x.turnos.equipo) ? [...new Set((x.turnos.equipo as unknown[]).slice(0, 12).map((n) => String(n ?? "").replace(/\s+/g, " ").trim().slice(0, 30)).filter(Boolean))] : [];
    const cerrado = (Array.isArray(x.turnos.cerrado) ? (x.turnos.cerrado as unknown[]).slice(0, 40) : []).map((f) => { if (!esFecha(f)) throw new Error("Días cerrados: cada uno es una fecha."); return claveDe(f as string); });
    const cerrados = [...new Set(cerrado)].sort((a, b) => numDe(a) - numDe(b));
    const cada = numero(x.turnos.cada, 5, 240, "Cada cuántos minutos");
    out.turnos = {
      ...(tipo !== "cita" ? { tipo } : {}),
      // Con las mesas una por una, nadie reserva para más gente de la que cabe en la más grande.
      ...(tipo === "mesa" ? { personas: Math.min(Math.round(numero(x.turnos.personas ?? 8, 1, 40, "Personas por reserva")), mesas.length ? Math.max(...mesas) : 40) } : {}),
      ...(mesas.length ? { mesas } : {}),
      ...(equipo.length > 1 ? { equipo } : {}),
      ...(cerrados.length ? { cerrado: cerrados } : {}),
      // Con las mesas una por una, «cuántas hay» sale de la lista: así lo viejo que lee `cupos` sigue diciendo la verdad.
      servicios: tipo === "mesa" ? servicios.slice(0, 1).map((s) => (mesas.length ? { ...s, cupos: mesas.length } : s)) : servicios, cada, dias: Math.round(numero(x.turnos.dias, 1, tipo === "estadia" ? 365 : 21, "Días hacia adelante")), // Desde sistema/255 la reserva se guarda y se cuenta siempre, salvo que el negocio lo apague a propósito.
      bloquear: x.turnos.bloquear !== false,
      ...((tipo === "clase" || tipo === "estadia") && x.turnos.ejemplo === true ? { ejemplo: true } : {}),
    };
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
/** Lo ya reservado en un día: [desde, hasta) en minutos y, desde sistema/246, de qué servicio. */
export type HoraOcupada = [number, number, string?, number?, string?];
/**
 * `de` (sistema/246): el servicio que se pide, cuando tiene cupos o un horario fijo. Con cupos, una hora se deja de
 * ofrecer cuando se llena; en una clase solo cuenta lo reservado de esa misma clase, y las horas son las suyas.
 * `quedan` dice cuántos lugares hay en cada hora (solo cuando hay más de un cupo).
 */
export function diasConTurnos(horario: [string, string][], t: Pick<ModuloTurnos, "cada" | "dias" | "tipo" | "mesas" | "cerrado" | "equipo">, minutos: number, ahora = new Date(), ocupados: Record<string, HoraOcupada[]> = {}, de?: Pick<ServicioTurno, "nombre" | "cupos" | "horas" | "sueltas">, personas = 2, /** Con quién (sistema/250); vacío = cualquiera. */ con = "") {
  // Por noches no hay horas que ofrecer: su disponibilidad va por `estadiaLibre`.
  if (t.tipo === "estadia") return [];
  const local = new Date(ahora.toLocaleString("en-US", { timeZone: "America/Guayaquil" }));
  const ya = local.getHours() * 60 + local.getMinutes() + 30;
  const cupos = Math.max(1, de?.cupos ?? 1), soloSuyos = t.tipo === "clase";
  const porMesa = t.tipo === "mesa" && !!t.mesas?.length;
  const equipo = (!t.tipo || t.tipo === "cita") && (t.equipo?.length ?? 0) > 1 ? t.equipo! : undefined;
  const out: { clave: string; etiqueta: string; horas: string[]; quedan?: number[]; /** Clases de ese día que ya se llenaron (sistema/247): para la lista de espera. */ llenas?: string[] }[] = [];
  for (let d = 0; d < t.dias; d++) {
    const dia = new Date(ahora.getTime() + d * 86_400_000);
    const loc = new Date(dia.toLocaleString("en-US", { timeZone: "America/Guayaquil" }));
    const horas: string[] = [], quedan: number[] = [], llenas: string[] = [];
    const clave = `${loc.getFullYear()}-${loc.getMonth() + 1}-${loc.getDate()}`;
    if (t.cerrado?.includes(clave)) continue;
    // Con turnos bloqueados, una hora que se cruza con lo ya pedido no se ofrece cuando se llenan sus cupos.
    const cruzan = (m: number) => (ocupados[clave] ?? []).filter(([x, y, n]) => m < y && m + minutos > x && (!soloSuyos || n === de?.nombre));
    const libresEn = (m: number) => (porMesa ? mesasLibresPara(t.mesas!, cruzan(m).map((o) => o[3] ?? 2), personas) : equipo ? libresDelEquipo(equipo, cruzan(m).map((o) => o[4]), con).length : cupos - cruzan(m).length);
    const ofrecer = (m: number) => { if (d === 0 && m < ya) return; const libres = libresEn(m); if (libres > 0) { horas.push(hhmm(m)); quedan.push(libres); } else if (soloSuyos) llenas.push(hhmm(m)); };
    const min = (h: string) => { const [a, b] = h.split(":").map(Number); return a! * 60 + b!; };
    if (de?.horas?.length || de?.sueltas?.length) {
      // Horario fijo (una clase): sus horas de ese día de la semana y las sueltas de esa fecha, abra o no el negocio a esa hora.
      const hoy = diaCuenca(dia);
      const suyas = [...(de.horas ?? []).filter(([x]) => x === hoy).map(([, h]) => min(h)), ...(de.sueltas ?? []).filter(([f]) => f === clave).map(([, h]) => min(h))];
      for (const m of [...new Set(suyas)].sort((a, b) => a - b)) ofrecer(m);
    } else for (const [a, b] of franjas(hoySegun(horario, dia))) {
      for (let m = Math.ceil(a / t.cada) * t.cada; m + minutos <= b; m += t.cada) ofrecer(m);
    }
    if (!horas.length && !llenas.length) continue;
    const etiqueta = d === 0 ? "Hoy" : d === 1 ? "Mañana" : `${DIA_CORTO[diaCuenca(dia)]} ${loc.getDate()} ${MES[loc.getMonth()]}`;
    out.push({ clave, etiqueta, horas, ...(cupos > 1 || porMesa || equipo ? { quedan } : {}), ...(llenas.length ? { llenas } : {}) });
  }
  return out;
}

export const mensajeTurno = (negocio: string, servicio: string, dia: string, hora: string, nombre: string, extra?: { tipo?: TipoReserva; personas?: number; con?: string; noches?: number; salida?: string }) => {
  if (extra?.tipo === "estadia") return `Hola ${negocio}, quiero reservar: ${servicio}, del ${dia.toLowerCase()} al ${(extra.salida ?? "").toLowerCase()} (${extra.noches === 1 ? "1 noche" : `${extra.noches ?? 1} noches`}), para ${extra.personas === 1 ? "1 persona" : `${extra.personas ?? 2} personas`}.${nombre.trim() ? ` Soy ${nombre.trim()}.` : ""} ¿Me la confirman?`;
  const soy = nombre.trim() ? ` Soy ${nombre.trim()}.` : "", cuando = `${dia.toLowerCase()} a las ${hora}`;
  if (extra?.tipo === "mesa") return `Hola ${negocio}, quiero reservar una mesa para ${extra.personas === 1 ? "1 persona" : `${extra.personas ?? 2} personas`}, ${cuando}.${soy} ¿Me la confirman?`;
  if (extra?.tipo === "clase") return `Hola ${negocio}, quiero un cupo en ${servicio}, ${cuando}.${soy} ¿Me lo confirman?`;
  return `Hola ${negocio}, quiero un turno: ${servicio}${extra?.con ? ` con ${extra.con}` : ""}, ${cuando}.${soy} ¿Me lo confirman?`;
};
/** Los días de la semana, como los guarda una clase: 0 = lunes. */
export const DIAS_SEMANA = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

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
