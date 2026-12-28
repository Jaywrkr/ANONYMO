// La web que arma el propio negocio (sistema/243). Parte de la muestra que ya vio: nadie se la arma. Él confirma sus datos
// en un recorrido de siete pasos, elige su plan y paga su primer mes; cuando el pago se confirma, su web sale en vivo.
// Mientras no exista cobro con tarjeta, ese pago es una transferencia que aprueban Jay o Luna: es lo único que hacen.
import { guardarEstadoMiWeb, guardarPlantilla, leerMiWeb, type CambiosPlantilla, type EstadoMiWeb } from "./miweb.ts";
import { conIva } from "./mensualidad.ts";
import { PLANES } from "./oferta.ts";

export type PasoRecorrido = "nombre" | "contacto" | "horario" | "servicios" | "fotos" | "color" | "plan";
/** Los pasos, en el orden en que se hacen. Los opcionales se pueden dejar como están. */
export const PASOS_RECORRIDO: { id: PasoRecorrido; nombre: string; titulo: string; porque: string; opcional?: true }[] = [
  { id: "nombre", nombre: "Nombre", titulo: "¿Cómo se llama tu negocio?", porque: "Es lo primero que lee quien llega, y lo que Google muestra." },
  { id: "contacto", nombre: "Contacto", titulo: "¿A dónde te escriben?", porque: "Los botones de tu web abren este WhatsApp con el mensaje listo." },
  { id: "horario", nombre: "Horario", titulo: "¿Cuándo atiendes?", porque: "Tu web dice sola si estás abierto ahora. Google y la IA lo leen de aquí." },
  { id: "servicios", nombre: "Servicios", titulo: "¿Qué ofreces?", porque: "Lo que la gente busca. Con precio se decide más rápido." },
  { id: "fotos", nombre: "Fotos", titulo: "Tus fotos", porque: "Con fotos tuyas la web se siente tuya. Puedes dejar las de ejemplo y cambiarlas después.", opcional: true },
  { id: "color", nombre: "Color", titulo: "Tu color", porque: "El de tu marca, si tienes uno. Si no, el que más te guste.", opcional: true },
  { id: "plan", nombre: "Publicar", titulo: "Elige tu plan y publícala", porque: "Pagas el primer mes y tu web sale en línea. Sin permanencia: lo cambias o lo dejas cuando quieras." },
];
const ES_PASO = new Set<string>(PASOS_RECORRIDO.map((p) => p.id));

const K_MES = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guayaquil", year: "numeric", month: "2-digit" }).format(d).slice(0, 7);

/** Cómo va su recorrido: qué pasos confirmó, cuál sigue y si ya puede pagar para publicar. */
export function recorridoDe(e: Pick<EstadoMiWeb, "autoservicio" | "comprobante" | "activa">) {
  const hechos = new Set(e.autoservicio?.pasos ?? []);
  // «Publicar» queda hecho cuando sube su comprobante (o cuando ya salió en vivo).
  if (e.comprobante || e.activa) hechos.add("plan");
  const pasos = PASOS_RECORRIDO.map((p) => ({ ...p, listo: hechos.has(p.id) }));
  const antes = pasos.filter((p) => p.id !== "plan");
  const sigue = pasos.find((p) => !p.listo)?.id;
  return { pasos, hechos: pasos.filter((p) => p.listo).length, total: pasos.length, sigue, puedePagar: antes.every((p) => p.listo), esperaPago: !!e.comprobante && !e.activa };
}

function suya(id: string): EstadoMiWeb {
  const e = leerMiWeb(id);
  if (!e?.plantilla || !e.autoservicio) throw new Error("Esta web no se arma con la guía.");
  return e;
}

/**
 * El negocio confirma un paso de su recorrido, con lo que escribió. Si dejó todo como estaba, igual queda confirmado:
 * un horario o unos servicios de ejemplo pasan a ser los suyos porque él dijo que están bien.
 */
export function confirmarPaso(id: string, pasoId: string, cambios: CambiosPlantilla = {}): EstadoMiWeb {
  if (!ES_PASO.has(pasoId) || pasoId === "plan") throw new Error("Ese paso no existe.");
  const antes = suya(id);
  if (antes.activa) throw new Error("Tu web ya está en línea: cámbiala desde «Editar».");
  // Cada paso solo toca lo suyo: nada de plantilla, secciones ni módulos por aquí.
  const permitido: Record<string, (keyof CambiosPlantilla)[]> = { nombre: ["nombre", "bajada"], contacto: ["telefono", "direccion"], horario: ["horario"], servicios: ["servicios"], fotos: ["fotos"], color: ["color"] };
  const c: CambiosPlantilla = {};
  for (const k of permitido[pasoId]!) if (cambios[k] !== undefined) (c as Record<string, unknown>)[k] = cambios[k];
  if (typeof c.color === "string" && !/^#[0-9a-f]{6}$/i.test(c.color)) throw new Error("Ese color no es válido.");
  if (Object.keys(c).length) {
    try { guardarPlantilla(id, c, "cliente"); }
    catch (x) { if (!/nada distinto/.test((x as Error).message)) throw x; }
  }
  const e = suya(id), k = e.plantilla!.contenido;
  if (pasoId === "nombre" && !k.nombre.trim()) throw new Error("Escribe el nombre de tu negocio.");
  if (pasoId === "contacto" && !k.telefono) throw new Error("Escribe tu WhatsApp: es a donde te van a escribir desde tu web.");
  if (pasoId === "horario" && !(k.horario.length && k.horarioReal)) throw new Error("Pon al menos un día con su horario.");
  if (pasoId === "servicios" && !(k.servicios.length && k.propia)) throw new Error("Deja al menos un servicio.");
  const a = e.autoservicio!;
  if (!a.pasos.includes(pasoId)) {
    a.pasos.push(pasoId);
    e.historia.push({ cuando: new Date().toISOString(), quien: "cliente", que: `Confirmó ${PASOS_RECORRIDO.find((p) => p.id === pasoId)!.nombre.toLowerCase()} en su guía` });
  }
  return guardarEstadoMiWeb(id, e);
}

/** Lo que paga para publicar: el primer mes de su plan, con IVA, y a qué mes corresponde. */
export function primerMes(e: Pick<EstadoMiWeb, "plan">, ahora = new Date()) {
  return { mes: K_MES(ahora), monto: conIva(PLANES[e.plan].precio) };
}

/**
 * Jay o Luna confirman que llegó su primer mes: la web sale en vivo en ese momento. Es el único paso que no hace el
 * negocio, y desaparece cuando el cobro sea con tarjeta.
 */
export function publicarAutoservicio(id: string, quien: "jay" | "luna", recibido?: { monto?: number; fecha?: string; nota?: string }, ahora = new Date()): EstadoMiWeb {
  const e = suya(id);
  if (e.activa) throw new Error("Su web ya está en vivo.");
  if (recibido?.monto !== undefined && !(recibido.monto > 0 && recibido.monto <= 20_000)) throw new Error("Escribe el monto que llegó, en dólares.");
  const { mes, monto } = primerMes(e, ahora);
  const cuando = ahora.toISOString();
  const nota = recibido?.nota?.trim().slice(0, 140) || undefined;
  e.activa = true;
  e.publicada = cuando;
  e.pagos = { ...(e.pagos ?? {}), [mes]: { cuando, quien, monto: recibido?.monto ?? monto, ...(recibido?.fecha ? { fecha: recibido.fecha } : {}), ...(nota ? { nota } : {}) } };
  delete e.comprobante;
  // Su asistente sale encendido si su plan lo trae: ya sabe su horario, dirección y servicios.
  if (PLANES[e.plan].asistente) e.asistente.activo = true;
  e.historia.push({ cuando, quien, que: `Confirmó su primer mes y su web salió en vivo (plan ${PLANES[e.plan].nombre})` });
  return guardarEstadoMiWeb(id, e);
}
