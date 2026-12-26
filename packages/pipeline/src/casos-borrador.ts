// De proyecto a caso (sistema/231): cada trabajo terminado deja un borrador de caso para la web de Unmake.
// Los casos publicados viven en apps/web/lib/casos.ts (y su copia en la portada). Esto arma el borrador con lo que el
// estudio ya sabe del proyecto, Jay o Luna lo corrigen, confirman que el cliente autorizó mostrarlo y sale el texto
// listo para sumarlo a la web en una rama web/NN. Nada se publica solo.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { carpeta, existe, leerProyecto, listar } from "./almacen.ts";
import { claveAnthropic, pedirEstructura } from "./ia.ts";
import { leerMiWeb } from "./miweb.ts";
import { acentoDe, colorValido } from "./prospectos/paleta.ts";
import type { Proyecto } from "./tipos.ts";

export interface BorradorCaso {
  proyecto: string;
  /** La dirección que tendrá: unmake.studio/casos/<slug>. */
  slug: string;
  /** El nombre partido en dos, como en la portada: la segunda mitad va en cursiva. */
  a: string; b: string;
  anio: string;
  servicios: string[];
  sector: string;
  /** Dos o tres frases: qué se pidió, qué se hizo y qué lo hace distinto. Sin promesas ni cifras inventadas. */
  texto: string;
  /** La web del cliente, si está en línea. */
  web?: string;
  /** Los dos colores de su luz en la portada: salen del proyecto. */
  luz: [string, string];
  /** El cliente autorizó mostrar su trabajo. Sin esto no puede quedar listo. */
  permiso: boolean;
  estado: "borrador" | "listo";
  origen: "ia" | "base";
  creado: string; actualizado: string;
  por: "jay" | "luna" | "sistema";
}

export const REL_CASO = "caso.json";
const archivo = (id: string) => join(carpeta(), id, REL_CASO);
const txt = (x: unknown, max: number) => (typeof x === "string" ? x.replace(/\s+/g, " ").trim().slice(0, max) : "");
export const slugCaso = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

/** Parte un nombre en dos mitades legibles: «Clínica Sol» → «Clínica » + «Sol»; «Coresolutions» → «Core» + «solutions». */
export function partirNombre(nombre: string): [string, string] {
  const n = nombre.trim();
  const palabras = n.split(/\s+/);
  if (palabras.length > 1) { const k = Math.ceil(palabras.length / 2); return [`${palabras.slice(0, k).join(" ")} `, palabras.slice(k).join(" ")]; }
  const k = Math.max(1, Math.ceil(n.length / 2));
  return [n.slice(0, k), n.slice(k)];
}

function limpiar(x: Partial<BorradorCaso> & Record<string, unknown>, proyecto: string): BorradorCaso {
  const ahora = new Date().toISOString();
  const luz = Array.isArray(x.luz) && x.luz.length === 2 && x.luz.every((c) => typeof c === "string" && colorValido(c)) ? (x.luz as [string, string]) : (["#F0602A", "#3D5BFF"] as [string, string]);
  const permiso = x.permiso === true;
  return {
    proyecto,
    slug: slugCaso(txt(x.slug, 60)) || slugCaso(proyecto),
    a: typeof x.a === "string" ? x.a.slice(0, 40) : "", b: typeof x.b === "string" ? x.b.slice(0, 40) : "",
    anio: /^\d{4}$/.test(String(x.anio ?? "")) ? String(x.anio) : String(new Date().getFullYear()),
    servicios: (Array.isArray(x.servicios) ? x.servicios : []).map((s) => txt(s, 40)).filter(Boolean).slice(0, 5),
    sector: txt(x.sector, 80),
    texto: txt(x.texto, 600),
    ...(/^https:\/\/[^\s]+$/.test(String(x.web ?? "")) ? { web: String(x.web).slice(0, 200) } : {}),
    luz, permiso,
    estado: x.estado === "listo" && permiso ? "listo" : "borrador",
    origen: x.origen === "ia" ? "ia" : "base",
    creado: txt(x.creado, 40) || ahora, actualizado: txt(x.actualizado, 40) || ahora,
    por: (["jay", "luna", "sistema"] as const).includes(x.por as "jay") ? (x.por as BorradorCaso["por"]) : "sistema",
  };
}

export function leerCaso(id: string): BorradorCaso | undefined {
  try { return existsSync(archivo(id)) ? limpiar(JSON.parse(readFileSync(archivo(id), "utf8")), id) : undefined; } catch { return; }
}
function guardar(id: string, c: BorradorCaso) {
  mkdirSync(join(carpeta(), id), { recursive: true });
  c.actualizado = new Date().toISOString();
  const tmp = `${archivo(id)}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(c));
  renameSync(tmp, archivo(id));
  return c;
}
/** Tiene lo mínimo para publicarse. */
export const casoCompleto = (c: BorradorCaso | undefined) => !!c && !!c.a && c.servicios.length > 0 && !!c.sector && c.texto.length >= 60;

const SERVICIO_POR_TIPO: Record<string, string[]> = { web: ["Web"], marca: ["Identidad"], identidad: ["Identidad"], naming: ["Naming"], campana: ["Contenido"], contenido: ["Contenido"], video: ["Video"], evento: ["Evento"] };

/** Lo que se sabe del proyecto para su caso. */
export interface DatosCaso { nombre: string; tipo: string; descripcion: string; rubro?: string; ciudad?: string; servicios?: string[]; web?: string; luz?: [string, string]; conModulo?: string }
export function datosDeCaso(p: Proyecto, dominio?: string): DatosCaso {
  const w = leerMiWeb(p.pedido.id);
  const c = w?.plantilla?.contenido;
  const a = c ? acentoDe(c.paleta, c.color2) : undefined;
  const modulo = c?.modulos?.turnos ? "turnos en línea" : c?.modulos?.catalogo ? "catálogo con pedido" : c?.modulos?.cotizador ? "cotizador" : undefined;
  return {
    nombre: c?.nombre ?? p.pedido.cliente, tipo: p.pedido.tipo, descripcion: p.pedido.descripcion,
    rubro: c?.rubro ?? p.pedido.contexto?.rubro, ciudad: c?.ciudad,
    servicios: c ? ["Web", ...(w?.asistente?.activo ? ["Asistente"] : []), ...(modulo ? ["Reservas y pedidos"] : [])] : SERVICIO_POR_TIPO[p.pedido.tipo],
    ...(w?.activa && (dominio || w.dominio) ? { web: `https://${(dominio || w.dominio)!.replace(/^https?:\/\//, "")}` } : {}),
    ...(c && a && colorValido(c.paleta.bloque) ? { luz: [a.vivo, c.paleta.bloque] as [string, string] } : {}),
    ...(modulo ? { conModulo: modulo } : {}),
  };
}

/** El borrador sin IA: correcto y sobrio, para que nunca falte. */
export function casoBase(id: string, d: DatosCaso, por: BorradorCaso["por"] = "sistema"): BorradorCaso {
  const [a, b] = partirNombre(d.nombre);
  const rubro = (d.rubro ?? "").trim();
  const sector = [rubro ? rubro[0]!.toUpperCase() + rubro.slice(1) : "", "Ecuador"].filter(Boolean).join(" · ");
  const esWeb = (d.servicios ?? []).includes("Web");
  const texto = esWeb
    ? `Una web hecha para que a ${d.nombre} la encuentren y le escriban en un toque: sus servicios, su horario y su ubicación, ordenados para Google y para la IA.${d.conModulo ? ` Con ${d.conModulo} desde el celular.` : ""} El negocio cambia sus textos y sus fotos cuando quiere, sin depender de nadie.`
    : `${d.descripcion.replace(/\s+/g, " ").trim().replace(/[.\s]+$/, "")}. Lo resolvimos de principio a fin: la idea, el diseño y la entrega lista para usarse.`;
  return limpiar({ slug: slugCaso(d.nombre), a, b, servicios: d.servicios?.length ? d.servicios : ["Diseño"], sector, texto, web: d.web, luz: d.luz, permiso: false, estado: "borrador", origen: "base", por }, id);
}

const SISTEMA = `Escribes el texto de un caso para la web de una agencia creativa. Dos o tres frases, en español simple.
Cuenta qué necesitaba el negocio, qué se hizo y qué lo hace distinto. Habla en primera persona del plural solo si hace falta.
Sin adjetivos vacíos («innovador», «moderno», «único»), sin promesas, sin cifras ni resultados que no estén en los datos.
No nombres a personas. Entre 180 y 420 letras.`;

/** Arma el borrador del caso de un proyecto y lo guarda. Con IA el texto sale a su medida; sin ella, el de base. */
export async function armarCaso(id: string, quien: "jay" | "luna", o: { sinIA?: boolean; dominio?: string } = {}): Promise<BorradorCaso> {
  if (!existe(id)) throw new Error("Ese proyecto no existe.");
  const p = leerProyecto(id);
  const d = datosDeCaso(p, o.dominio);
  const antes = leerCaso(id);
  let c = casoBase(id, d, quien);
  if (!o.sinIA && claveAnthropic()) {
    try {
      const r = await pedirEstructura<{ texto?: string; sector?: string }>(
        SISTEMA,
        `Negocio: ${d.nombre}\nRubro: ${d.rubro ?? "—"}\nCiudad: ${d.ciudad ?? "—"}\nQué se hizo: ${(d.servicios ?? []).join(", ")}\nEl pedido: ${d.descripcion}${d.conModulo ? `\nSu web tiene: ${d.conModulo}` : ""}`,
        { nombre: "entregar_caso", descripcion: "Entrega el texto del caso.", esquema: { type: "object", required: ["texto"], properties: { texto: { type: "string" }, sector: { type: "string", description: "Rubro y país, corto: «Odontología · Ecuador»." } } } },
        900, { origen: "caso", proyecto: id, tarea: "caso" }, process.env.ANTHROPIC_MODEL, 60000,
      );
      const texto = txt(r?.texto, 600);
      if (texto.length >= 120) c = { ...c, texto, sector: txt(r?.sector, 80) || c.sector, origen: "ia" };
    } catch { /* queda el de base */ }
  }
  // Al volver a armar no se pierde el permiso ni la dirección que ya tenía.
  if (antes) c = { ...c, slug: antes.slug, permiso: antes.permiso, creado: antes.creado };
  return guardar(id, c);
}

export interface EdicionCaso { nombre?: string; slug?: string; anio?: string; servicios?: string; sector?: string; texto?: string; web?: string; permiso?: boolean }
export function editarCaso(id: string, e: EdicionCaso, quien: "jay" | "luna"): BorradorCaso {
  const c = leerCaso(id);
  if (!c) throw new Error("Todavía no hay borrador de este caso.");
  const [a, b] = e.nombre !== undefined ? (e.nombre.includes("|") ? (e.nombre.split("|", 2) as [string, string]) : partirNombre(e.nombre)) : [c.a, c.b];
  const n = limpiar({ ...c, a, b, ...(e.slug !== undefined ? { slug: e.slug } : {}), ...(e.anio !== undefined ? { anio: e.anio } : {}), ...(e.servicios !== undefined ? { servicios: e.servicios.split(/[\n,]/) } : {}), ...(e.sector !== undefined ? { sector: e.sector } : {}), ...(e.texto !== undefined ? { texto: e.texto } : {}), ...(e.web !== undefined ? { web: e.web.trim() } : {}), ...(e.permiso !== undefined ? { permiso: e.permiso } : {}), por: quien }, id);
  if (!n.a.trim()) throw new Error("El caso necesita un nombre.");
  return guardar(id, n);
}
/** Lo deja listo para publicar (o lo devuelve a borrador). Necesita estar completo y con permiso del cliente. */
export function marcarCasoListo(id: string, listo: boolean, quien: "jay" | "luna"): BorradorCaso {
  const c = leerCaso(id);
  if (!c) throw new Error("Todavía no hay borrador de este caso.");
  if (listo && !casoCompleto(c)) throw new Error("Le faltan partes: nombre, servicios, sector y un texto de al menos dos frases.");
  if (listo && !c.permiso) throw new Error("Falta confirmar que el cliente autorizó mostrar su trabajo.");
  c.estado = listo ? "listo" : "borrador";
  c.por = quien;
  return guardar(id, c);
}

/** Los proyectos del estudio y en qué va su caso: los que tienen borrador, y los terminados que todavía no. */
export function casosDelEstudio(): { id: string; cliente: string; terminado: boolean; caso?: BorradorCaso }[] {
  return listar().map((p) => {
    const w = leerMiWeb(p.pedido.id);
    return { id: p.pedido.id, cliente: w?.plantilla?.contenido.nombre ?? p.pedido.cliente, terminado: p.estado === "listo" || !!w?.activa, caso: leerCaso(p.pedido.id) };
  }).filter((x) => x.caso || x.terminado);
}

/** El caso como va en apps/web/lib/casos.ts: se pega tal cual en una rama web/NN. El inglés lo completa quien lo publica. */
export function codigoCaso(c: BorradorCaso): string {
  const q = (s: string) => JSON.stringify(s);
  return [
    "  {",
    `    slug: ${q(c.slug)}, a: ${q(c.a)}, b: ${q(c.b)}, anio: ${q(c.anio)},`,
    `    servicios: [${c.servicios.map(q).join(", ")}], sector: ${q(c.sector)},`,
    `    servicios_en: [${c.servicios.map(q).join(", ")}], sector_en: ${q(c.sector)}, // traducir`,
    `    texto: ${q(c.texto)},`,
    `    texto_en: ${q(c.texto)}, // traducir`,
    `    hero: "/trabajo/${c.slug}.webp", imagenes: [],${c.web ? ` web: ${q(c.web)},` : ""} luz: [${q(c.luz[0])}, ${q(c.luz[1])}],`,
    "  },",
  ].join("\n");
}
