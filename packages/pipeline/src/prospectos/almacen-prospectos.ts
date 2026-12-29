// Dónde vive la lista de clientes nuevos (sistema/66). En tu máquina: proyectos/_prospectos/lista/lista.json.
// En línea: la misma ruta en la nube privada. Nunca en el repo: son datos de negocios reales.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { carpeta } from "../almacen.ts";
import { leerSuelto, nubeActiva, subirSuelto } from "../nube.ts";
import { esSector, ESTADOS_PROSPECTO, FIRMA_INICIAL, PLANTILLAS_MUESTRA, type EstadoProspecto, type ListaProspectos, type PlantillaMuestra, type Prospecto } from "./tipos.ts";
import type { Lugar } from "./buscar-lugares.ts";
import { colorValido, esColorDeMarca } from "./paleta.ts";
import { plantillaDe } from "./muestra.ts";
import { VERSION_MENSAJE } from "./puntaje.ts";
import { esPlan, PLANES } from "../oferta.ts";

export const CARPETA_PROSPECTOS = "_prospectos";
const REL = `${CARPETA_PROSPECTOS}/lista/lista.json`;
const local = () => join(carpeta(), REL);

const vacia = (): ListaProspectos => ({ actualizado: new Date().toISOString(), firma: FIRMA_INICIAL, prospectos: {} });

/** El texto tal como está guardado (o undefined si no hay lista todavía). */
async function leerTexto(): Promise<string | undefined> {
  if (nubeActiva()) {
    const b = await leerSuelto(REL);
    return b ? Buffer.from(b).toString("utf8") : undefined;
  }
  return existsSync(local()) ? readFileSync(local(), "utf8") : undefined;
}

const desdeTexto = (texto?: string): ListaProspectos => {
  if (!texto) return vacia();
  const l = JSON.parse(texto) as ListaProspectos;
  // La firma guardada de antes del cambio de nombre decía «ANONYMO» (sistema/129): sale siempre como Unmake.
  const firma = (l.firma || FIRMA_INICIAL).replace(/anonymo/gi, "Unmake");
  return { ...vacia(), ...l, firma, prospectos: l.prospectos ?? {} };
};

export async function leerProspectos(): Promise<ListaProspectos> {
  return desdeTexto(await leerTexto());
}

async function guardar(l: ListaProspectos) {
  l.actualizado = new Date().toISOString();
  const json = JSON.stringify(l, null, 1);
  if (nubeActiva()) return subirSuelto(REL, new TextEncoder().encode(json), "application/json");
  mkdirSync(join(carpeta(), CARPETA_PROSPECTOS, "lista"), { recursive: true });
  writeFileSync(`${local()}.tmp`, json);
  renameSync(`${local()}.tmp`, local());
}

/** Lee lo último guardado, cambia y guarda: así Jay, Luna y las muestras no se pisan entre clics.
 *  Antes de guardar vuelve a leer: si alguien guardó en el medio, repite el cambio sobre lo nuevo (sistema/78). */
// Cola dentro del mismo servidor (sistema/169): dos cambios a la vez en la misma instancia van uno detrás del otro.
let colaProspectos: Promise<unknown> = Promise.resolve();

/**
 * Cambia la lista de prospectos sin pisar lo que otro guardó al mismo tiempo.
 * Lee, aplica `fn`, y antes de guardar comprueba que nadie haya cambiado el archivo; si cambió, reintenta con espera creciente.
 * Si tras todos los intentos sigue chocando, falla con un mensaje claro en vez de sobrescribir a ciegas.
 */
export function cambiarProspectos<T>(fn: (l: ListaProspectos) => T | Promise<T>, intentos = 6): Promise<{ lista: ListaProspectos; valor: T }> {
  const turno = colaProspectos.then(() => cambiarConReintentos(fn, intentos));
  colaProspectos = turno.catch(() => undefined);
  return turno;
}

async function cambiarConReintentos<T>(fn: (l: ListaProspectos) => T | Promise<T>, intentos: number) {
  for (let i = 0; i < intentos; i++) {
    const antes = await leerTexto();
    const l = desdeTexto(antes);
    const valor = await fn(l);
    if ((await leerTexto()) !== antes) {
      await new Promise((r) => setTimeout(r, 60 * 2 ** i + Math.random() * 120));
      continue;
    }
    await guardar(l);
    return { lista: l, valor };
  }
  throw new Error("Alguien guardó al mismo tiempo. Intenta de nuevo en unos segundos.");
}

/** Suma lo que trajo Google. Si ya estaba, actualiza estrellas, reseñas y contacto sin tocar su estado ni notas. */
export function sumarLugares(l: ListaProspectos, lugares: Lugar[], rubro: string, ciudad: string, por: string) {
  const ahora = new Date().toISOString();
  let nuevos = 0;
  for (const x of lugares) {
    const ya = l.prospectos[x.id];
    if (ya) {
      const webCambio = (ya.web ?? "") !== (x.web ?? "");
      Object.assign(ya, { nombre: x.nombre, direccion: x.direccion, estrellas: x.estrellas, resenas: x.resenas, web: x.web, telefono: x.telefono, mapa: x.mapa, horario: x.horario ?? ya.horario });
      if (webCambio) ya.revision = undefined;
      continue;
    }
    l.prospectos[x.id] = { ...x, rubro, ciudad, estado: "nuevo", agregado: ahora, actualizado: ahora, por, historial: [{ cuando: ahora, que: `Imán lo encontró buscando «${rubro}» en ${ciudad}`, por }] };
    nuevos++;
  }
  return nuevos;
}

/** Los que tienen web y todavía no se revisaron. */
export const porRevisar = (l: ListaProspectos) => Object.values(l.prospectos).filter((p) => p.web && !p.revision);

export interface CambioProspecto { estado?: EstadoProspecto; notas?: string; mensaje?: string | null; proyecto?: string; plantilla?: PlantillaMuestra; seguimiento?: boolean; plan?: string; precio?: number | null; quitarFotos?: boolean; alias?: string; color?: string | null; color2?: string | null; aprobar?: boolean; cobro?: boolean; pago?: boolean; quitarComprobante?: boolean; quiereAMano?: boolean }

/** Un precio a mano: dólares enteros, dentro de lo razonable para no mandar un cero de más. */
export const PRECIO_MIN = 100;
export const PRECIO_MAX = 5000;
export const precioValido = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= PRECIO_MIN && n <= PRECIO_MAX;

export function aplicarCambio(p: Prospecto, c: CambioProspecto, por: string) {
  const ahora = new Date().toISOString();
  const anotar = (que: string) => (p.historial ??= []).push({ cuando: ahora, que, por });
  const antes = { ...p };
  if (c.estado && c.estado !== p.estado) anotar(`Pasó a «${ESTADOS_PROSPECTO[c.estado]}»`);
  if (c.proyecto && c.proyecto !== p.proyecto) anotar("Se convirtió en pedido");
  if (c.estado) p.estado = c.estado;
  if (c.notas !== undefined) p.notas = c.notas.slice(0, 2000) || undefined;
  if (c.mensaje !== undefined) p.mensaje = c.mensaje ? c.mensaje.slice(0, 2000) : undefined;
  if (c.proyecto) p.proyecto = c.proyecto;
  // El plan que eligió al conversar (sistema/256): solo los que se venden hoy.
  if (c.plan !== undefined && c.plan !== p.plan) {
    if (!esPlan(c.plan) || !PLANES[c.plan].disponible) throw new Error("Ese plan no se puede contratar.");
    p.plan = c.plan;
    anotar(`Eligió el plan ${PLANES[c.plan].nombre}`);
  }
  if (c.precio !== undefined && (c.precio ?? undefined) !== p.precio) {
    if (c.precio !== null && !precioValido(c.precio)) throw new Error(`El precio va entre ${PRECIO_MIN} y ${PRECIO_MAX} dólares, sin centavos.`);
    p.precio = c.precio ?? undefined;
    anotar(c.precio === null ? "Su propuesta volvió al precio de la oferta" : `Su propuesta pasó a USD ${c.precio}`);
  }
  if (c.alias !== undefined && (c.alias.trim() || undefined) !== p.alias) {
    p.alias = c.alias.replace(/\s+/g, " ").trim().slice(0, 60) || undefined;
    anotar(p.alias ? `En su muestra ahora se llama «${p.alias}»` : "Su muestra volvió al nombre corto que sale solo");
  }
  if (c.color !== undefined && (c.color ?? undefined)?.toUpperCase() !== p.color) {
    if (c.color !== null && !esColorDeMarca(c.color)) throw new Error("Ese color no sirve de marca: elige uno con color (ni blanco, ni negro, ni gris).");
    p.color = c.color?.toUpperCase() ?? undefined;
    // Lo que pone Jay a mano manda desde ahora sobre lo que eligió el negocio (sistema/94).
    delete p.colorCliente;
    anotar(p.color ? `El color de su muestra pasó a ${p.color}` : "Su muestra volvió al color que sale solo");
  }
  // Su color de acento (sistema/216): cualquier color, también gris; null vuelve al que sale solo.
  if (c.color2 !== undefined && (c.color2 ?? undefined)?.toUpperCase() !== p.color2) {
    if (c.color2 !== null && !colorValido(c.color2)) throw new Error("Ese color de acento no es válido.");
    p.color2 = c.color2?.toUpperCase() ?? undefined;
    anotar(p.color2 ? `El color de acento de su muestra pasó a ${p.color2}` : "Su muestra volvió al color de acento que sale solo");
  }
  if (c.quitarFotos && p.fotos) { p.fotos = undefined; delete p.fotosEstudio; anotar("Se quitaron las fotos de su muestra"); }
  if (c.seguimiento && !p.seguimiento) { p.seguimiento = ahora; anotar("Se le mandó el seguimiento"); }
  if (c.plantilla && c.plantilla !== p.plantilla) { p.plantilla = c.plantilla; anotar(`Su muestra pasó a «${PLANTILLAS_MUESTRA[c.plantilla].nombre}»`); }
  // La revisión de la muestra (sistema/136): si después cambia lo que ve el negocio, vuelve a revisión.
  const cambiaMuestra = (c.plantilla && c.plantilla !== antes.plantilla) || p.color !== antes.color || p.color2 !== antes.color2 || p.alias !== antes.alias || p.mensaje !== antes.mensaje || p.fotos !== antes.fotos;
  if (c.aprobar === true && p.estado === "nuevo") { p.aprobada = { cuando: ahora, por }; anotar("Su muestra quedó aprobada para mandar"); }
  else if (c.aprobar === false && p.aprobada) { delete p.aprobada; anotar("Su muestra volvió a revisión"); }
  else if (cambiaMuestra && p.aprobada && p.estado === "nuevo") { delete p.aprobada; anotar("Su muestra cambió: vuelve a revisión"); }
  // Dijo que sí por WhatsApp (sistema/146): cuenta igual que tocar «La quiero» en su muestra.
  if (c.quiereAMano && !p.muestra?.quiere) { (p.muestra ??= { vistas: 0 }).quiere = ahora; anotar("Dijo que sí por WhatsApp"); }
  // El cobro directo (sistema/144): primero se le escribe para el pago; después se confirma que pagó.
  if (c.cobro === true && !p.cobro) { p.cobro = { cuando: ahora, por }; anotar("Se le escribió para el pago"); }
  else if (c.cobro === false && p.cobro && !p.pago) { delete p.cobro; anotar("Se deshizo: aún no se le escribe para el pago"); }
  if (c.quitarComprobante && p.comprobante && !p.pago) { delete p.comprobante; anotar("El comprobante no coincidió con lo recibido"); }
  if (c.pago === true && !p.pago) { p.pago = { cuando: ahora, por }; p.cobro ??= { cuando: ahora, por }; anotar("Pagó"); }
  // Al escribirle se anota con qué versión del mensaje salió (sistema/145).
  if (p.estado === "contactado" && antes.estado === "nuevo" && !p.versionMensaje && !p.mensaje) p.versionMensaje = VERSION_MENSAJE;
  // Al escribirle se guarda su plantilla (sistema/136): el enlace que recibió no cambia de cara si después cambia el reparto.
  if (p.estado !== "nuevo" && antes.estado === "nuevo" && !p.plantilla) p.plantilla = plantillaDe(antes);
  p.actualizado = new Date().toISOString();
  p.por = por;
}

/** Un negocio de prueba (sistema/142): con el WhatsApp de Jay o Luna, para recorrer todo como si fuera un cliente. */
export function negocioDePrueba(d: { nombre: string; rubro: string; telefono: string; ciudad?: string }, por: string, ahora = new Date()): Prospecto {
  const nombre = d.nombre.replace(/\s+/g, " ").trim().slice(0, 60);
  const rubro = d.rubro.replace(/\s+/g, " ").trim().toLowerCase().slice(0, 40);
  const telefono = d.telefono.replace(/[^\d+ ]/g, "").trim().slice(0, 20);
  if (nombre.length < 3) throw new Error("Ponle un nombre al negocio de prueba.");
  if (!esSector(rubro)) throw new Error("Elige su sector de la lista.");
  if (telefono.replace(/\D/g, "").length < 9) throw new Error("Pon tu WhatsApp (el de Jay o Luna): ahí te llega todo lo que haría el cliente.");
  const iso = ahora.toISOString();
  return {
    id: `prueba-${ahora.getTime().toString(36)}`, nombre, rubro, ciudad: (d.ciudad ?? "Cuenca").trim() || "Cuenca", direccion: "Calle de prueba 1-23",
    resenas: 48, estrellas: 4.8, telefono, estado: "nuevo", agregado: iso, actualizado: iso, por, prueba: true,
    horario: ["Monday: 9:00 AM – 6:00 PM", "Tuesday: 9:00 AM – 6:00 PM", "Wednesday: 9:00 AM – 6:00 PM", "Thursday: 9:00 AM – 6:00 PM", "Friday: 9:00 AM – 6:00 PM", "Saturday: 9:00 AM – 1:00 PM", "Sunday: Closed"],
    historial: [{ cuando: iso, que: "Negocio de prueba creado", por }],
  };
}

/** Un negocio que llega solo por el enlace «Empieza tu web» (sistema/248). Sin reseñas ni dirección inventadas: lo que
 *  no dijo, lo completa él en su guía. El horario es el de ejemplo hasta que lo confirme. */
export function negocioPropio(d: { nombre: string; rubro: string; telefono: string; ciudad: string }, ahora = new Date()): Prospecto {
  const nombre = d.nombre.replace(/\s+/g, " ").trim().slice(0, 60);
  const rubro = d.rubro.replace(/\s+/g, " ").trim().toLowerCase().slice(0, 40);
  const telefono = d.telefono.replace(/[^\d+ ]/g, "").trim().slice(0, 20);
  const ciudad = d.ciudad.replace(/\s+/g, " ").trim().slice(0, 40);
  if (nombre.length < 3) throw new Error("Pon el nombre de tu negocio.");
  if (!esSector(rubro)) throw new Error("Elige a qué te dedicas.");
  if (telefono.replace(/\D/g, "").length < 9) throw new Error("Pon el WhatsApp de tu negocio, con todos sus números.");
  if (ciudad.length < 3) throw new Error("Pon tu ciudad.");
  const iso = ahora.toISOString();
  return {
    id: `solo-${ahora.getTime().toString(36)}${Math.random().toString(36).slice(2, 5)}`, nombre, rubro, ciudad, direccion: "",
    resenas: 0, telefono, estado: "nuevo", agregado: iso, actualizado: iso, por: "cliente", propio: true,
    horario: ["Monday: 9:00 AM – 6:00 PM", "Tuesday: 9:00 AM – 6:00 PM", "Wednesday: 9:00 AM – 6:00 PM", "Thursday: 9:00 AM – 6:00 PM", "Friday: 9:00 AM – 6:00 PM", "Saturday: 9:00 AM – 1:00 PM", "Sunday: Closed"],
    historial: [{ cuando: iso, que: "Llegó solo por el enlace «Empieza tu web»", por: "cliente" }],
  };
}
/** Cuántos llegaron solos hoy: el enlace se frena si alguien lo usa para llenar la lista. */
export const propiosDeHoy = (l: ListaProspectos, ahora = new Date()) => Object.values(l.prospectos).filter((p) => p.propio && p.agregado.slice(0, 10) === ahora.toISOString().slice(0, 10)).length;
/** Los negocios con web cuyo WhatsApp termina igual que el número dado (los últimos nueve dígitos). */
export function porTelefono(l: ListaProspectos, telefono: string): Prospecto[] {
  const fin = telefono.replace(/\D/g, "").slice(-9);
  return fin.length < 9 ? [] : Object.values(l.prospectos).filter((p) => p.proyecto && p.estado !== "descartado" && (p.telefono ?? "").replace(/\D/g, "").slice(-9) === fin);
}
