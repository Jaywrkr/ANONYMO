// «Mi web» (sistema/98): la web del cliente en vivo, con los cambios que hace él mismo desde su portal.
// La web del equipo no se toca: los cambios viven aparte (miweb/estado.json) y se aplican al servirla.
// Así cada cambio se publica al instante, se puede deshacer y una versión nueva del equipo no los borra.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { carpeta, leerProyecto } from "./almacen.ts";
import { aplicarCambios, editablesDe, fotosDe, type CambiosPagina, type PreguntaAsistente } from "./miweb-html.ts";
import { esPlan, ORDEN_PLANES, planCon, PLANES, planVigente, type PlanMensual } from "./oferta.ts";
import { numeroInternacional } from "./prospectos/puntaje.ts";
import { archivosSitio, rutaSitio, versionesSitio } from "./sitio.ts";
import type { ContenidoMuestra } from "./prospectos/muestra.ts";
import { opcionesDe } from "./prospectos/muestra.ts";
import { paletaMuestra } from "./prospectos/paleta.ts";
import { PLANTILLAS_MUESTRA, type PlantillaMuestra } from "./prospectos/tipos.ts";
import { limpiarModulos, seguirServicios, type Modulos } from "./prospectos/modulos.ts";
import { esSeccionNota, limpiarNotas, seccionDeNota } from "./prospectos/notas.ts";
import { seccionFija } from "./prospectos/secciones.ts";
import { limpiarBloques, type Bloque } from "./prospectos/bloques.ts";

/**
 * La web Unmake (sistema/138): la misma plantilla de la muestra que el cliente vio, con sus datos.
 * No la rehace nadie: lo que vio es lo que recibe. Sus datos se cambian aquí y la web se actualiza sola.
 */
export interface WebPlantilla {
  /** El negocio de Imán del que salió. */
  prospecto: string;
  contenido: ContenidoMuestra;
  /** Las fotos, en el orden en que las usa la plantilla. */
  fotos: string[];
  creditos?: { fuente: string; autores: string[]; enlace: string }[];
  /** Un aviso corto arriba de su web, que pone él mismo: «Cerrado por feriado», «Promo de la semana» (sistema/139). */
  aviso?: string;
}

export type QuienMiWeb = "cliente" | "jay" | "luna";
export interface PasoMiWeb { cuando: string; quien: QuienMiWeb; que: string; antes?: Pick<EstadoMiWeb, "paginas"> & { plantilla?: WebPlantilla } }
export interface EstadoMiWeb {
  /** La versión de la web del equipo que está en vivo. */
  base: number;
  /** El nombre del negocio, para el asistente. */
  negocio: string;
  activa: boolean;
  plan: PlanMensual;
  paginas: Record<string, CambiosPagina>;
  asistente: { activo: boolean; preguntas: PreguntaAsistente[]; whatsapp?: string };
  /** Su dominio propio, sin «www» (sistema/141): «clinicasol.com». */
  dominio?: string;
  /** Si es una web Unmake hecha desde su muestra (sistema/138). Sin esto, es una web del equipo en HTML. */
  plantilla?: WebPlantilla;
  historia: PasoMiWeb[];
  /** Lo que ya se hizo del cuidado mensual (sistema/152): «informe:2026-11», «temporada:navidad-2026». */
  cuidado?: Record<string, { cuando: string; quien: QuienMiWeb }>;
  /** La etiqueta de verificación de Google Search Console para su dominio propio (sistema/161): solo el código. */
  googleVerificacion?: string;
  /** Cuándo salió en vivo por primera vez (sistema/159): desde ahí cuentan los meses incluidos y el día de pago. */
  publicada?: string;
  /** Las mensualidades pagadas, por mes que vence: «2027-01» (sistema/159). */
  pagos?: Record<string, { cuando: string; quien: QuienMiWeb; monto: number; fecha?: string; nota?: string }>;
  /** El comprobante de transferencia que subió el cliente y espera aprobación (sistema/159). */
  comprobante?: { cuando: string; archivo: string; meses: string[]; huella?: string };
  /**
   * La armó el propio negocio desde su muestra (sistema/243): no trae meses incluidos y sale en vivo cuando se confirma
   * su primer mes. `pasos` son los del recorrido que ya confirmó.
   */
  autoservicio?: { desde: string; pasos: string[] };
  creado: string;
  actualizado: string;
}

const dir = (id: string) => join(carpeta(), id, "miweb");
const archivo = (id: string) => join(dir(id), "estado.json");
export const REL_MIWEB = "miweb/estado.json";

/**
 * El estado de una web tal como está en su archivo, con el plan en su nombre de hoy (sistema/242): cuidado → presencia,
 * autónomo → atención, pro → negocio. Todo lo que lee un estado.json pasa por aquí, también la web pública, que lo lee
 * directo de la nube (sistema/243): si no, una web vieja llega con un plan que ya no existe.
 */
export function estadoDeTexto(texto: string): EstadoMiWeb {
  const e = JSON.parse(texto) as EstadoMiWeb;
  e.plan = planVigente(e.plan);
  // Desde sistema/255 la reserva guarda y cuenta desde el primer día: una web sin la marca es de antes y cuenta igual.
  const t = e.plantilla?.contenido?.modulos?.turnos;
  if (t && t.bloquear === undefined) t.bloquear = true;
  return e;
}
export function leerMiWeb(id: string): EstadoMiWeb | undefined {
  try { return existsSync(archivo(id)) ? estadoDeTexto(readFileSync(archivo(id), "utf8")) : undefined; } catch { return; }
}
/** Para lo que cambia el estado sin pasar por un cambio del cliente (el cuidado mensual, sistema/152). */
export const guardarEstadoMiWeb = (id: string, e: EstadoMiWeb) => guardar(id, e);
function guardar(id: string, e: EstadoMiWeb) {
  mkdirSync(dir(id), { recursive: true });
  e.actualizado = new Date().toISOString();
  e.historia = e.historia.slice(-40);
  const tmp = `${archivo(id)}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(e));
  renameSync(tmp, archivo(id));
  return e;
}
const paso = (e: EstadoMiWeb, quien: QuienMiWeb, que: string, conAntes = false) =>
  e.historia.push({ cuando: new Date().toISOString(), quien, que, ...(conAntes ? { antes: JSON.parse(JSON.stringify({ paginas: e.paginas, ...(e.plantilla ? { plantilla: e.plantilla } : {}) })) } : {}) });

/** Pone la web en vivo con la versión más nueva del equipo. Solo Jay o Luna: publicar es decisión de ellos. */
export function activarMiWeb(id: string, quien: "jay" | "luna", plan: PlanMensual = "presencia"): EstadoMiWeb {
  const v = versionesSitio(id)[0] ?? (leerMiWeb(id)?.plantilla ? 0 : undefined);
  if (v === undefined) throw new Error("Este proyecto todavía no tiene web: el equipo tiene que construirla primero.");
  const ahora = new Date().toISOString();
  const e = leerMiWeb(id) ?? { base: v, negocio: leerProyecto(id).pedido.cliente, activa: true, plan, paginas: {}, asistente: { activo: false, preguntas: [] }, historia: [], creado: ahora, actualizado: ahora };
  const era = e.activa && e.historia.length;
  e.activa = true;
  e.plan = plan;
  e.publicada ??= ahora;
  paso(e, quien, era ? `Cambió el plan a ${PLANES[plan].nombre}` : e.plantilla ? `Puso su web en vivo (plan ${PLANES[plan].nombre})` : `Puso la web en vivo (versión ${e.base}, plan ${PLANES[plan].nombre})`);
  return guardar(id, e);
}

/** Crea la web Unmake desde la muestra (sistema/138). Queda en borrador: no sale hasta que Jay o Luna la ponen en vivo. */
export function crearWebDePlantilla(id: string, w: WebPlantilla, quien: QuienMiWeb, autoservicio = false): EstadoMiWeb {
  const ya = leerMiWeb(id);
  if (ya?.plantilla) throw new Error("Este proyecto ya tiene su web hecha desde la muestra.");
  if (ya?.activa) throw new Error("Este proyecto ya tiene una web en vivo hecha por el equipo.");
  const ahora = new Date().toISOString();
  // Lo que era de ejemplo en la muestra ya no lo es: la web dice lo que el cliente confirme (se cambia en su panel).
  const contenido: ContenidoMuestra = { ...w.contenido };
  // La web Unmake es para que el cliente la cuide él mismo: por eso nace con un plan que le deja editarla (sistema/139).
  const e: EstadoMiWeb = { base: 0, negocio: contenido.nombre, activa: false, plan: planDeNacimiento(contenido), paginas: {}, asistente: { activo: false, preguntas: [] }, historia: [], creado: ahora, actualizado: ahora, plantilla: { ...w, contenido }, ...(autoservicio ? { autoservicio: { desde: ahora, pasos: [] } } : {}) };
  paso(e, quien, autoservicio ? "Empezó a armar su web desde su muestra" : `Creó su web desde la muestra (plantilla «${contenido.plantilla}»)`);
  return guardar(id, e);
}

/** Anota su dominio propio (sistema/141). El índice que usa el primer filtro lo pone `unirDominio`. */
export function ponerDominio(id: string, dominio: string | undefined, quien: "jay" | "luna"): EstadoMiWeb {
  const e = leerMiWeb(id);
  if (!e) throw new Error("Este proyecto todavía no tiene web.");
  if ((e.dominio ?? "") === (dominio ?? "")) return e;
  e.dominio = dominio;
  paso(e, quien, dominio ? `Su web pasó a su dominio ${dominio}` : "Su web dejó de usar su dominio propio");
  return guardar(id, e);
}

/** Una web que nace con el módulo de su rubro (así la vio en su muestra) nace con el plan que lo trae; si no, con Atención. */
export const planDeNacimiento = (c: { modulos?: Modulos }): PlanMensual => (c.modulos && Object.keys(c.modulos).length ? planCon("modulo") : "atencion");
/**
 * Su contenido como sale en su web según su plan (sistema/242): sin el módulo si su plan no lo trae. No se borra nada:
 * si sube de plan, vuelve tal como lo dejó.
 */
export function contenidoSegunPlan<T extends { modulos?: Modulos }>(c: T, plan: PlanMensual): T {
  if (PLANES[plan].modulo || !c.modulos) return c;
  const { modulos: _sin, ...resto } = c;
  return resto as T;
}

/**
 * Cambia el plan de una web en vivo (sistema/242). Lo hace el propio cliente desde su panel, o Jay y Luna. Se aplica al
 * instante; el precio nuevo corre desde la próxima mensualidad. Bajar de plan no borra nada: lo que el plan no trae deja
 * de verse en su panel y vuelve si sube otra vez.
 */
export function cambiarPlan(id: string, plan: string, quien: QuienMiWeb): EstadoMiWeb {
  const e = leerMiWeb(id);
  if (!e || (!e.activa && !e.autoservicio)) throw new Error("Tu web todavía no está en vivo.");
  if (!esPlan(plan)) throw new Error("Ese plan no existe.");
  if (!PLANES[plan].disponible) throw new Error(`El plan ${PLANES[plan].nombre} todavía no se puede contratar.`);
  if (plan === e.plan) return e;
  const sube = ORDEN_PLANES.indexOf(plan) > ORDEN_PLANES.indexOf(e.plan);
  const antes = PLANES[e.plan].nombre;
  e.plan = plan;
  paso(e, quien, e.activa ? `${sube ? "Subió" : "Bajó"} su plan de ${antes} a ${PLANES[plan].nombre}` : `Eligió el plan ${PLANES[plan].nombre}`);
  return guardar(id, e);
}

export function apagarMiWeb(id: string, quien: "jay" | "luna") {
  const e = leerMiWeb(id);
  if (!e) throw new Error("Esta web no está en vivo.");
  e.activa = false;
  paso(e, quien, "Sacó la web de línea");
  return guardar(id, e);
}

/** Pasa a la versión más nueva del equipo. Los cambios del cliente que ya no encajan se avisan, no se pierden. */
export function usarVersionNueva(id: string, quien: "jay" | "luna") {
  const e = leerMiWeb(id);
  const v = versionesSitio(id)[0];
  if (!e || !v) throw new Error("Esta web no está en vivo.");
  if (v === e.base) return { estado: e, sinEncajar: 0 };
  e.base = v;
  paso(e, quien, `Pasó a la versión ${v} del equipo`);
  guardar(id, e);
  return { estado: e, sinEncajar: revisarMiWeb(id).reduce((n, p) => n + p.sinEncajar.length, 0) };
}

/** Las páginas de la versión en vivo, con lo editable y los cambios que hay. */
export function revisarMiWeb(id: string) {
  const e = leerMiWeb(id);
  if (!e) return [];
  return archivosSitio(id, e.base).filter((a) => a.ruta.endsWith(".html")).map((a) => {
    const html = readFileSync(rutaSitio(id, e.base, a.ruta)!, "utf8");
    const c = e.paginas[a.ruta] ?? {};
    return { pagina: a.ruta, editables: editablesDe(html), fotos: fotosDe(html), cambios: c, sinEncajar: aplicarCambios(html, c).sinEncajar };
  });
}

const MAX_TEXTO = 600;
/** Guarda lo que cambió el cliente en una página. Lo que vuelve a decir lo original deja de ser un cambio. */
export function guardarCambios(id: string, pagina: string, c: CambiosPagina, quien: QuienMiWeb): EstadoMiWeb {
  const e = leerMiWeb(id);
  if (!e?.activa) throw new Error("Esta web no está en vivo.");
  const r = rutaSitio(id, e.base, pagina);
  if (!r || !pagina.endsWith(".html")) throw new Error("No encontramos esa página.");
  const html = readFileSync(r, "utf8");
  const editables = new Map(editablesDe(html).map((x) => [x.clave, x]));
  const fotos = new Set(fotosDe(html).map((f) => f.src));
  const actual = e.paginas[pagina] ?? {};
  const textos = { ...actual.textos };
  const fotosNuevas = { ...actual.fotos };
  let n = 0;
  for (const [k, v] of Object.entries(c.textos ?? {})) {
    const ed = editables.get(k);
    if (!ed) continue;
    const t = String(v).replace(/\r/g, "").trim();
    if (!t) throw new Error(`«${ed.texto.slice(0, 40)}» no puede quedar vacío.`);
    if (t.length > MAX_TEXTO) throw new Error(`Un texto es muy largo: máximo ${MAX_TEXTO} letras.`);
    if (t === ed.texto) { if (textos[k] !== undefined) { delete textos[k]; n++; } continue; }
    if (textos[k] !== t) { textos[k] = t; n++; }
  }
  for (const [src, f] of Object.entries(c.fotos ?? {})) {
    if (!fotos.has(src) || !/^mw-[a-z0-9]+\.(webp|jpe?g|png)$/.test(f.nuevo)) continue;
    if (!existsSync(join(dir(id), "img", f.nuevo))) throw new Error("La foto nueva no se subió bien. Vuelve a elegirla.");
    fotosNuevas[src] = { nuevo: f.nuevo, ...(f.alt?.trim() ? { alt: f.alt.trim().slice(0, 160) } : {}) };
    n++;
  }
  if (!n) return e;
  paso(e, quien, `Cambió ${n} ${n === 1 ? "cosa" : "cosas"} en ${pagina}`, true);
  e.paginas[pagina] = { ...(Object.keys(textos).length ? { textos } : {}), ...(Object.keys(fotosNuevas).length ? { fotos: fotosNuevas } : {}) };
  return guardar(id, e);
}

/** Vuelve atrás el último cambio. */
export function deshacerMiWeb(id: string, quien: QuienMiWeb): EstadoMiWeb {
  const e = leerMiWeb(id);
  const i = e ? e.historia.map((h) => !!h.antes).lastIndexOf(true) : -1;
  if (!e || i < 0) throw new Error("No hay cambios para deshacer.");
  const h = e.historia[i]!;
  e.paginas = h.antes!.paginas;
  if (h.antes!.plantilla) e.plantilla = h.antes!.plantilla;
  delete h.antes;
  paso(e, quien, `Deshizo: ${h.que.charAt(0).toLowerCase()}${h.que.slice(1)}`);
  return guardar(id, e);
}

/** Lo que el cliente cambia de su web Unmake desde su panel (sistema/139). */
export interface CambiosPlantilla {
  nombre?: string;
  bajada?: string;
  /** El titular de la portada; "" vuelve al de su rubro (sistema/205). */
  titular?: string;
  telefono?: string;
  direccion?: string;
  horario?: [string, string][];
  servicios?: { nombre: string; detalle: string }[];
  /** #RRGGBB, o null para volver a los colores de su plantilla. */
  color?: string | null;
  /** Su color de acento (sistema/216): #RRGGBB, o null para que salga solo del principal. */
  color2?: string | null;
  /** Las fotos en orden: las que ya tenía o las que subió (img/mw-…). */
  fotos?: string[];
  aviso?: string;
  /** El orden de sus secciones y las que no se muestran (sistema/147). Solo Jay y Luna. */
  secciones?: { orden: string[]; ocultas: string[] };
  /** Sus preguntas frecuentes, a la vista y para Google y la IA (sistema/147). */
  preguntas?: [string, string][];
  /** Otra de las 16 plantillas (sistema/147). Solo Jay y Luna. */
  plantilla?: PlantillaMuestra;
  /** Turnos, Catálogo y Cotizador (sistema/150). Activarlos o quitarlos, solo Jay y Luna; el cliente cambia lo de adentro (precios, servicios). */
  modulos?: Modulos;
  /** Sus casos de antes y después (sistema/190): pares de fotos que subió (img/mw-…). Hasta 4. */
  antesDespues?: [string, string][];
  /** Sus partes propias (sistema/250). */
  notas?: unknown;
  /** Secciones de listas (sistema/194): id → bloque, o null para volver al de ejemplo. */
  bloques?: Record<string, Bloque | null>;
}

const corto = (x: unknown, max: number, que: string) => {
  const t = String(x ?? "").replace(/\s+/g, " ").trim();
  if (t.length > max) throw new Error(`${que}: máximo ${max} letras.`);
  return t;
};

/** Guarda lo que cambió el cliente en su web Unmake. Se publica al instante y se puede deshacer. */
export function guardarPlantilla(id: string, c: CambiosPlantilla, quien: QuienMiWeb): EstadoMiWeb {
  const e = leerMiWeb(id);
  if (!e?.plantilla) throw new Error("Esta web no está hecha desde su muestra.");
  const w = e.plantilla, k = w.contenido;
  const que: string[] = [];
  const antes = JSON.stringify(w);
  paso(e, quien, "", true);
  if (c.nombre !== undefined) { const n = corto(c.nombre, 60, "El nombre"); if (!n) throw new Error("El nombre no puede quedar vacío."); if (n !== k.nombre) { k.nombre = n; e.negocio = n; que.push("el nombre"); } }
  if (c.bajada !== undefined) { const b = corto(c.bajada, 160, "La frase principal"); if (b && b !== k.bajada) { k.bajada = b; que.push("la frase principal"); } }
  if (c.titular !== undefined) { const t = corto(c.titular, 70, "El titular"); if (t !== (k.titular ?? "")) { k.titular = t || undefined; que.push(t ? "el titular" : "el titular (volvió el de ejemplo)"); } }
  if (c.telefono !== undefined) { const t = corto(c.telefono, 20, "El teléfono"); if (t && !/^[+\d][\d\s-]{6,}$/.test(t)) throw new Error("El teléfono solo lleva números (por ejemplo 099 123 4567)."); if (t !== (k.telefono ?? "")) { k.telefono = t || undefined; que.push("el WhatsApp"); } }
  if (c.direccion !== undefined) { const d = corto(c.direccion, 120, "La dirección"); if (d !== k.direccion) { k.direccion = d; que.push("la dirección"); } }
  if (c.horario !== undefined) {
    if (!Array.isArray(c.horario) || c.horario.length > 7) throw new Error("El horario va en hasta 7 filas.");
    const h = c.horario.map(([d, x]) => [corto(d, 40, "Los días"), corto(x, 40, "Las horas")] as [string, string]).filter(([d, x]) => d && x);
    if (JSON.stringify(h) !== JSON.stringify(k.horario) || !k.horarioReal) { k.horario = h; k.horarioReal = true; que.push("el horario"); }
  }
  if (c.servicios !== undefined) {
    if (!Array.isArray(c.servicios) || c.servicios.length > 8) throw new Error("Hasta 8 servicios.");
    const s = c.servicios.map((x) => ({ nombre: corto(x.nombre, 50, "El servicio"), detalle: corto(x.detalle, 140, "El detalle") })).filter((x) => x.nombre);
    if (!s.length) throw new Error("Deja al menos un servicio.");
    if (JSON.stringify(s.map((x) => x.nombre)) !== JSON.stringify(k.servicios) || JSON.stringify(s.map((x) => x.detalle)) !== JSON.stringify(k.detalles) || !k.propia) {
      const antes = k.servicios;
      k.servicios = s.map((x) => x.nombre); k.detalles = s.map((x) => x.detalle); k.propia = true; que.push("los servicios");
      // Las clases, los turnos y el catálogo que nacieron de la lista la siguen (sistema/255), salvo que en este mismo cambio vengan módulos.
      if (c.modulos === undefined) k.modulos = seguirServicios(k.modulos, antes, k.servicios, k.detalles);
    }
  }
  if (c.color !== undefined && (c.color ?? undefined)?.toUpperCase() !== k.color) {
    k.color = c.color ? c.color.toUpperCase() : undefined;
    k.paleta = paletaMuestra(k.plantilla, k.tono, k.color);
    k.colorOrigen = k.color ? "cliente" : "rubro";
    que.push("el color");
  }
  if (c.color2 !== undefined && (c.color2 ?? undefined)?.toUpperCase() !== k.color2) {
    if (c.color2 !== null && !/^#[0-9a-f]{6}$/i.test(c.color2)) throw new Error("Ese color de acento no es válido.");
    k.color2 = c.color2 ? c.color2.toUpperCase() : undefined;
    que.push(k.color2 ? "el color de acento" : "el color de acento (volvió el que sale solo)");
  }
  if (c.fotos !== undefined) {
    if (!Array.isArray(c.fotos) || c.fotos.length > 12) throw new Error("Hasta 12 fotos.");
    const validas = new Set(w.fotos);
    const f = c.fotos.filter((x) => validas.has(x) || /^\/w\/[a-z0-9_-]+\/img\/mw-[a-f0-9]{16}\.(webp|jpe?g|png)$/.test(x));
    if (JSON.stringify(f) !== JSON.stringify(w.fotos)) { w.fotos = f; que.push("las fotos"); }
  }
  // Lo que solo cambia el estudio (sistema/147): el orden de las secciones y la plantilla. Esconder o mostrar una sección,
  // también el cliente (sistema/191); la portada y el cierre, nadie.
  // Desde sistema/248 el cliente también elige entre los diseños de su rubro y ordena sus partes. Un diseño de otro rubro
  // o retirado, solo el estudio.
  if (c.plantilla !== undefined && c.plantilla !== k.plantilla && quien === "cliente" && !opcionesDe(k.rubro).includes(c.plantilla)) throw new Error("Ese diseño no es de tu rubro. Si lo quieres, escríbenos.");
  if (c.secciones !== undefined && (Array.isArray(c.secciones.ocultas) ? c.secciones.ocultas : []).some((x) => seccionFija(String(x)))) throw new Error("La portada y el cierre siempre se ven.");
  if (c.preguntas !== undefined) {
    if (!Array.isArray(c.preguntas) || c.preguntas.length > 8) throw new Error("Hasta 8 preguntas.");
    const q = c.preguntas.map(([p, r]) => [corto(p, 120, "La pregunta"), corto(r, 400, "La respuesta")] as [string, string]).filter(([p, r]) => p && r);
    if (JSON.stringify(q) !== JSON.stringify(k.preguntas ?? [])) { k.preguntas = q.length ? q : undefined; que.push("las preguntas"); }
  }
  if (c.plantilla !== undefined && c.plantilla !== k.plantilla) {
    if (!(c.plantilla in PLANTILLAS_MUESTRA)) throw new Error("Esa plantilla no existe.");
    k.plantilla = c.plantilla;
    k.paleta = paletaMuestra(k.plantilla, k.tono, k.color);
    // Cada plantilla tiene sus propias secciones: el orden guardado se descarta.
    k.secciones = undefined;
    que.push(`la plantilla (${PLANTILLAS_MUESTRA[c.plantilla].nombre})`);
  }
  // Después de la plantilla: si cambian las dos cosas juntas, el orden nuevo es el de la plantilla nueva.
  if (c.secciones !== undefined) {
    const lista = (x: unknown) => (Array.isArray(x) ? x : []).map(String).filter((v) => /^[a-z0-9-]{2,30}$/.test(v)).slice(0, 30);
    const sec = { orden: lista(c.secciones.orden), ocultas: lista(c.secciones.ocultas) };
    if (JSON.stringify(sec) !== JSON.stringify(k.secciones ?? { orden: [], ocultas: [] })) { k.secciones = sec.orden.length || sec.ocultas.length ? sec : undefined; que.push("el orden de las secciones"); }
  }
  if (c.modulos !== undefined) {
    const m = limpiarModulos(c.modulos);
    const cuales = (x?: Modulos) => Object.keys(x ?? {}).sort().join(",");
    // Desde sistema/242 los módulos los activa el propio cliente, si su plan los trae; desde sistema/250, varios a la vez.
    if (quien === "cliente" && cuales(m) !== cuales(k.modulos)) {
      if (!PLANES[e.plan].modulo) throw new Error(`El módulo de tu negocio viene en el plan ${PLANES[planCon("modulo")].nombre}.`);
      // El plan trae un módulo (sistema/255): el cliente lo cambia por otro, pero no suma más de los que ya tiene. El
      // segundo lo enciende el equipo cuando se contrata como extra.
      const tope = Math.max(1, Object.keys(k.modulos ?? {}).length);
      if (Object.keys(m).length > tope) throw new Error(tope === 1 ? "Tu plan trae un módulo. Puedes cambiarlo por otro; para tener dos, pídelo en «Lo hacemos por ti»." : `Tu web tiene ${tope} módulos. Para sumar otro, pídelo en «Lo hacemos por ti».`);
    }
    if (JSON.stringify(m) !== JSON.stringify(k.modulos ?? {})) { k.modulos = Object.keys(m).length ? m : undefined; que.push("los módulos"); }
  }
  if (c.notas !== undefined) {
    const suyaN = (x: string) => /^\/w\/[a-z0-9_-]+\/img\/mw-[a-f0-9]{16}\.(webp|jpe?g|png)$/.test(x) && x.startsWith(`/w/${id}/`);
    const notas = limpiarNotas(c.notas, suyaN);
    if (JSON.stringify(notas) !== JSON.stringify(k.notas ?? [])) {
      // Una parte que se quitó deja de estar en el orden y en las escondidas.
      const vivas = new Set(notas.map(seccionDeNota));
      const fuera = (ids?: string[]) => (ids ?? []).filter((s) => !esSeccionNota(s) || vivas.has(s));
      if (k.secciones) k.secciones = { orden: fuera(k.secciones.orden), ocultas: fuera(k.secciones.ocultas) };
      k.notas = notas.length ? notas : undefined; que.push("sus partes propias");
    }
  }
  if (c.antesDespues !== undefined) {
    if (!Array.isArray(c.antesDespues) || c.antesDespues.length > 4) throw new Error("Hasta 4 casos de antes y después.");
    const suya = (x: unknown) => typeof x === "string" && /^\/w\/[a-z0-9_-]+\/img\/mw-[a-f0-9]{16}\.(webp|jpe?g|png)$/.test(x) && x.startsWith(`/w/${id}/`);
    const casos = c.antesDespues.filter((p) => Array.isArray(p) && suya(p[0]) && suya(p[1])).map(([a, d]) => [a, d] as [string, string]);
    if (casos.length !== c.antesDespues.filter((p) => Array.isArray(p) && (p[0] || p[1])).length) throw new Error("Cada caso lleva su foto de antes y su foto de después.");
    if (JSON.stringify(casos) !== JSON.stringify(k.antesDespues ?? [])) { k.antesDespues = casos.length ? casos : undefined; que.push(casos.length ? "el antes y después" : "el antes y después (volvió la ilustración)"); }
  }
  if (c.bloques !== undefined) {
    // Cada sección de listas se guarda entera; null la devuelve a la de ejemplo. Lo puede hacer el cliente (sistema/194).
    const limpios = limpiarBloques(c.bloques);
    // «Quién atiende» lleva una foto por persona (sistema/204): solo una subida a su propia web, nunca un enlace de afuera.
    const fotoSuya = (x: string) => !x || (/^\/w\/[a-z0-9_-]+\/img\/mw-[a-f0-9]{16}\.(webp|jpe?g|png)$/.test(x) && x.startsWith(`/w/${id}/`));
    for (const f of limpios.equipo?.filas ?? []) if (!fotoSuya(f[3] ?? "")) throw new Error("La foto de cada persona se sube desde el editor.");
    const nuevos: Record<string, Bloque> = { ...(k.bloques ?? {}) };
    const cambiadas: string[] = [];
    for (const [id, b] of Object.entries(limpios)) {
      if (JSON.stringify(b ?? undefined) === JSON.stringify(nuevos[id])) continue;
      if (b) nuevos[id] = b; else delete nuevos[id];
      cambiadas.push(b?.titulo ?? "una sección (volvió la de ejemplo)");
    }
    if (cambiadas.length) { k.bloques = Object.keys(nuevos).length ? nuevos : undefined; que.push(cambiadas.length === 1 ? `«${cambiadas[0]}»` : `${cambiadas.length} secciones`); }
  }
  if (c.aviso !== undefined) { const a = corto(c.aviso, 90, "El aviso"); if (a !== (w.aviso ?? "")) { w.aviso = a || undefined; que.push(a ? "el aviso" : "el aviso (lo quitó)"); } }
  const h = e.historia.at(-1)!;
  if (!que.length || JSON.stringify(w) === antes) { e.historia.pop(); throw new Error("No hay nada distinto para guardar."); }
  h.que = `Cambió ${que.join(", ")}`;
  return guardar(id, e);
}

const MAX_FOTO = 3 * 1024 * 1024;
/** Guarda una foto que subió el cliente. Devuelve su nombre (mw-…), que es lo que se pone en la web. */
export function guardarFotoMiWeb(id: string, datos: Uint8Array, tipo: string): string {
  const ext = ({ "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" } as Record<string, string>)[tipo];
  if (!ext) throw new Error("La foto tiene que ser JPG, PNG o WebP.");
  if (datos.byteLength > MAX_FOTO) throw new Error("La foto pesa mucho: máximo 3 MB.");
  if (datos.byteLength < 100) throw new Error("La foto llegó vacía. Vuelve a elegirla.");
  const nombre = `mw-${createHash("sha256").update(datos).digest("hex").slice(0, 16)}.${ext}`;
  mkdirSync(join(dir(id), "img"), { recursive: true });
  writeFileSync(join(dir(id), "img", nombre), datos);
  return nombre;
}

/** El asistente de su web: preguntas y respuestas que escribe el cliente. */
export function guardarAsistente(id: string, a: { activo: boolean; preguntas: PreguntaAsistente[]; whatsapp?: string }, quien: QuienMiWeb) {
  const e = leerMiWeb(id);
  if (!e?.activa) throw new Error("Esta web no está en vivo.");
  if (quien === "cliente" && !PLANES[e.plan].asistente) throw new Error(`El asistente viene desde el plan ${PLANES[planCon("asistente")].nombre}.`);
  const preguntas = a.preguntas.map((p) => ({ pregunta: String(p.pregunta ?? "").trim().slice(0, 160), respuesta: String(p.respuesta ?? "").trim().slice(0, 600) })).filter((p) => p.pregunta && p.respuesta).slice(0, 30);
  // En la web Unmake ya sabe sus datos (horario, dirección, servicios): puede encenderse sin respuestas escritas (sistema/140).
  if (a.activo && !preguntas.length && !e.plantilla) throw new Error("Escribe al menos una pregunta con su respuesta para encender el asistente.");
  const wa = numeroInternacional(a.whatsapp);
  e.asistente = { activo: a.activo, preguntas, ...(wa ? { whatsapp: wa } : {}) };
  paso(e, quien, `${a.activo ? "Asistente encendido" : "Asistente apagado"} con ${preguntas.length} ${preguntas.length === 1 ? "respuesta" : "respuestas"}`);
  return guardar(id, e);
}

/** Si el asistente sale en la web: encendido, con respuestas y con un plan que lo incluye. */
export const asistenteVisible = (e: EstadoMiWeb) => e.activa && e.asistente.activo && e.asistente.preguntas.length > 0 && !!PLANES[e.plan].asistente;

/** La misma búsqueda que responderAsistente, en JavaScript simple para la web del cliente (sin librerías). */
export const CODIGO_RESPONDER = `var VACIAS=new Set("a al algo como con cual cuales cuando de del donde el ella en es esta este hay la las lo los me mi mis o para pero por que quien se si sin su sus te tu tus un una uno y ya yo usted ustedes tienen tiene hacen hace puedo puede quiero".split(" "));
function palabras(s){return s.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/[^a-z0-9ñ ]/g," ").split(/\\s+/).filter(function(w){return w.length>1&&!VACIAS.has(w)}).map(function(w){return w.length>4?w.replace(/(es|s)$/,""):w})}
function responder(P,t){var q=new Set(palabras(t));if(!q.size)return;var mejor,puntos=0;P.forEach(function(p){var w=new Set(palabras(p.pregunta)),c=0;q.forEach(function(x){if(w.has(x))c++});var s=c/Math.max(1,Math.min(q.size,w.size));if(c&&s>puntos){puntos=s;mejor=p}});return puntos>=0.75?mejor:undefined}`;

/** El asistente que se suma a la web en vivo: un botón abajo a la derecha y un panel accesible. */
export function scriptAsistente(e: EstadoMiWeb, negocio: string, urlIA?: string) {
  const ia = PLANES[e.plan].asistente === "ia" && urlIA ? urlIA : "";
  const datos = JSON.stringify({ p: e.asistente.preguntas, wa: e.asistente.whatsapp ?? "", n: negocio, ia }).replace(/</g, "\\u003c");
  return `(function(){${CODIGO_RESPONDER}
var D=${datos};if(document.getElementById("mw-asistente"))return;
var css="#mw-asistente{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:2147483000;font:15px/1.45 system-ui,-apple-system,sans-serif;color:#1a1816}#mw-asistente button{font:inherit}#mw-abrir{min-height:48px;padding:0 18px;border:0;border-radius:999px;background:#1a1816;color:#fff;box-shadow:0 10px 30px -10px rgba(0,0,0,.45);cursor:pointer}#mw-panel{position:absolute;right:0;bottom:60px;width:min(360px,calc(100vw - 32px));max-height:min(480px,70vh);display:flex;flex-direction:column;background:#fff;border-radius:18px;box-shadow:0 20px 60px -20px rgba(0,0,0,.45);overflow:hidden}#mw-panel[hidden]{display:none}#mw-msgs{flex:1;overflow:auto;padding:14px;display:grid;gap:8px;align-content:start}.mw-yo{justify-self:end;background:#1a1816;color:#fff;padding:8px 12px;border-radius:14px 14px 4px 14px;max-width:85%}.mw-el{background:#f2efe9;padding:8px 12px;border-radius:14px 14px 14px 4px;max-width:90%;white-space:pre-wrap}.mw-el a{color:inherit;font-weight:600}#mw-form{display:flex;gap:8px;padding:10px;border-top:1px solid #eee}#mw-form input{flex:1;min-height:44px;border:1px solid #ddd;border-radius:12px;padding:0 12px;font:inherit}#mw-form button{min-height:44px;border:0;border-radius:12px;background:#1a1816;color:#fff;padding:0 14px;cursor:pointer}.mw-sug{display:flex;flex-wrap:wrap;gap:6px}.mw-sug button{border:1px solid #ddd;background:#fff;border-radius:999px;padding:6px 10px;cursor:pointer;font-size:13px}";
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
var r=document.createElement("div");r.id="mw-asistente";
r.innerHTML='<div id="mw-panel" role="dialog" aria-label="Preguntas frecuentes" hidden><div id="mw-msgs" aria-live="polite"></div><form id="mw-form"><input id="mw-q" aria-label="Escribe tu pregunta" placeholder="Escribe tu pregunta" autocomplete="off"><button type="submit">Enviar</button></form></div><button id="mw-abrir" type="button" aria-expanded="false" aria-controls="mw-panel">Preguntas</button>';
document.body.appendChild(r);
var panel=r.querySelector("#mw-panel"),abrir=r.querySelector("#mw-abrir"),msgs=r.querySelector("#mw-msgs"),q=r.querySelector("#mw-q");
function di(t,yo,html){var e=document.createElement("div");e.className=yo?"mw-yo":"mw-el";if(html)e.innerHTML=html;else e.textContent=t;msgs.appendChild(e);msgs.scrollTop=msgs.scrollHeight;return e}
function wa(){return D.wa?'<a href="https://wa.me/'+D.wa+'" target="_blank" rel="noopener">Escríbenos por WhatsApp</a>':""}
var inicio=false;function empezar(){if(inicio)return;inicio=true;di("Hola, soy el asistente de "+D.n+". Pregúntame lo que necesites.");var s=document.createElement("div");s.className="mw-sug";D.p.slice(0,4).forEach(function(p){var b=document.createElement("button");b.type="button";b.textContent=p.pregunta;b.onclick=function(){preguntar(p.pregunta)};s.appendChild(b)});msgs.appendChild(s)}
function noSe(){di("",false,"No tengo esa respuesta todavía."+(D.wa?" "+wa()+" y te respondemos.":""))}
var ocupado=false;function preguntar(t){t=String(t||"").trim();if(!t||ocupado)return;di(t,true);if(window.mwMedir)window.mwMedir("pregunta");var m=responder(D.p,t);if(m){di(m.respuesta);return}
if(!D.ia){if(window.mwMedir)window.mwMedir("sin-respuesta",{q:t});noSe();return}
ocupado=true;var esp=di("Escribiendo…");esp.setAttribute("aria-busy","true");fetch(D.ia,{method:"POST",headers:{"content-type":"text/plain"},body:JSON.stringify({q:t})}).then(function(r){return r.json()}).then(function(j){esp.remove();if(j&&j.respuesta){var e=di(j.respuesta);if(D.wa){var w=document.createElement("div");w.innerHTML=wa();e.appendChild(document.createElement("br"));e.appendChild(w.firstChild)}}else noSe()}).catch(function(){esp.remove();noSe()}).finally(function(){ocupado=false})}
abrir.onclick=function(){var ab=panel.hidden;panel.hidden=!ab;abrir.setAttribute("aria-expanded",String(ab));abrir.textContent=ab?"Cerrar":"Preguntas";if(ab){empezar();q.focus()}};
r.querySelector("#mw-form").onsubmit=function(ev){ev.preventDefault();preguntar(q.value);q.value=""};
document.addEventListener("keydown",function(ev){if(ev.key==="Escape"&&!panel.hidden){abrir.click();abrir.focus()}});
})();`;
}

/** Lo que mide la web en vivo (sistema/99): una visita por sesión y los clics a WhatsApp o a llamar. Sin cookies. */
export function scriptMedir(registro: string, pagina: string) {
  return `<script>(function(){var u=${JSON.stringify(registro)};function m(e,x){try{var b=JSON.stringify(Object.assign({e:e},x||{}));if(!(navigator.sendBeacon&&navigator.sendBeacon(u,new Blob([b],{type:"text/plain"}))))fetch(u,{method:"POST",body:b,keepalive:true})}catch(_){}}window.mwMedir=m;var v=true;try{v=!sessionStorage.getItem("mw-v");sessionStorage.setItem("mw-v","1")}catch(_){}var dentro=false;try{dentro=window.top!==window.self}catch(_){dentro=true}if(v&&!dentro)m("visita",{p:${JSON.stringify(pagina)},r:document.referrer});document.addEventListener("click",function(ev){var a=ev.target&&ev.target.closest&&ev.target.closest("a[href]");if(!a)return;var h=a.getAttribute("href")||"";if(/wa\\.me|api\\.whatsapp\\.com|^whatsapp:/i.test(h))m("whatsapp");else if(/^tel:/i.test(h))m("llamada")},true)})();</script>`;
}

/** La página en vivo: la del equipo con los cambios del cliente, lo que mide las visitas y, si está encendido, el asistente. */
export function paginaEnVivo(html: string, e: EstadoMiWeb, pagina: string, rutaAsistente: string, registro?: string) {
  let extra = registro ? scriptMedir(registro, pagina) : "";
  if (asistenteVisible(e)) extra += `<script src="${rutaAsistente}" defer></script>`;
  const salida = aplicarCambios(html, e.paginas[pagina] ?? {}).html;
  if (!extra) return salida;
  return /<\/body>/i.test(salida) ? salida.replace(/<\/body>(?![\s\S]*<\/body>)/i, `${extra}</body>`) : `${salida}${extra}`;
}
