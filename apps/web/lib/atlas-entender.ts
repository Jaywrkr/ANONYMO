// Atlas entiende lo que le escriben (sistema/106).
// Con marcas (@ o # cliente, / acción) se lee directo, sin gastar. En palabras normales pregunta a un modelo
// rápido qué acción es y para quién. Sin clave, o si la IA falla, adivina por palabras como antes: nunca se queda mudo.
import { ACCIONES_CAJA, AGENTES_CAJA, clientesDe, leerCaja, pedirEstructura, type AccionCaja, type ClienteCaja } from "@anonymo/pipeline";
import type { Eleccion } from "./atlas-hilo";

/** Lo que Atlas sabe hacer además de las acciones de la caja. */
export const EXTRAS = {
  hoy: { nombre: "Lo que te toca hoy", agente: "atlas" },
  memoria: { nombre: "Lo que sé de un cliente", agente: "atlas" },
  ayuda: { nombre: "Qué puedo hacer", agente: "atlas" },
  // sistema/160: los cobros con datos de verdad y cómo funciona Unmake (precios, cobro, mensualidades, acuerdo…).
  cobros: { nombre: "Cobros", agente: "atlas", ayuda: "Cómo van los cobros: quién debe, cuánto entró, pagos por aprobar" },
  como: { nombre: "Cómo funciona Unmake", agente: "atlas", ayuda: "Explicar el proceso de venta, precios y planes, cobro por transferencia y comprobantes, mensualidades, el acuerdo con el cliente, facturación, el panel del cliente, dominios" },
} as const;
export type AccionAtlas = AccionCaja | keyof typeof EXTRAS;
const TODAS = [...(Object.keys(ACCIONES_CAJA) as AccionCaja[]), ...(Object.keys(EXTRAS) as (keyof typeof EXTRAS)[])];
export const esAccion = (x: unknown): x is AccionAtlas => typeof x === "string" && (TODAS as string[]).includes(x);
export const nombreAccion = (a: AccionAtlas) => (a in EXTRAS ? EXTRAS[a as keyof typeof EXTRAS].nombre : ACCIONES_CAJA[a as AccionCaja].nombre);
export const agenteDeAccion = (a: AccionAtlas) => AGENTES_CAJA[(a in EXTRAS ? "atlas" : ACCIONES_CAJA[a as AccionCaja].agente) as keyof typeof AGENTES_CAJA].nombre;

export interface ProyectoCorto { id: string; cliente: string; estado: string }
export interface Intento {
  eleccion?: Eleccion;
  pregunta?: string;
  opciones?: { texto: string; eleccion: Eleccion }[];
  dudas?: string[];
  como: "marcas" | "ia" | "palabras";
}

const normal = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/^[¿¡\s]+/, "");

// Palabras que no distinguen a un cliente de otro («la web de…», «Cuenca»).
const COMUNES = new Set(["de", "del", "la", "las", "los", "el", "y", "en", "para", "con", "web", "cuenca", "ecuador", "studio", "estudio", "clinica", "consultorio", "odontologos", "cafe", "restaurante", "tienda"]);
const palabrasDe = (t: string) => normal(t).split(/[^a-z0-9ñ]+/).filter((w) => w.length >= 4 && !COMUNES.has(w));

/** El cliente nombrado en palabras normales («la web de Gabriela», «clínica sonrisa»): solo si es uno (sistema/108). */
export function clienteEnTexto(texto: string, clientes: ClienteCaja[]): string | undefined {
  const t = normal(texto);
  const exactos = clientes.filter((c) => [c.nombre, c.id.replace(/-/g, " "), ...(c.alias ?? [])].some((n) => n && n.length > 3 && t.includes(normal(n))));
  if (exactos.length === 1) return exactos[0]!.id;
  // Por las palabras propias de su nombre: «Gabriela» basta para «Sebastián Silva y Gabriela Abril».
  const dichas = new Set(palabrasDe(texto));
  const puntos = clientes.map((c) => ({ id: c.id, n: new Set([...palabrasDe(c.nombre), ...(c.alias ?? []).flatMap(palabrasDe)].filter((w) => dichas.has(w))).size })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
  if (puntos.length && (puntos.length === 1 || puntos[0]!.n > puntos[1]!.n)) return puntos[0]!.id;
  const porPalabra = new Map<string, number>();
  for (const w of t.split(/[^a-z0-9ñ]+/).filter((w) => w.length >= 5 && !COMUNES.has(w))) for (const c of clientesDe(w, clientes)) porPalabra.set(c.id, (porPalabra.get(c.id) ?? 0) + 1);
  const mejores = [...porPalabra.entries()].sort((a, b) => b[1] - a[1]);
  return mejores.length && (mejores.length === 1 || mejores[0]![1] > mejores[1]![1]) ? mejores[0]![0] : undefined;
}

/** ¿Lo nombrado es el mismo cliente del proyecto o la ficha abierta? Sin nada nombrado, sí. */
function mismoQueContexto(nombrado: string | undefined, ctx: { cliente?: string; proyecto?: string }, clientes: ClienteCaja[], proyectos: ProyectoCorto[]) {
  if (!nombrado || nombrado === ctx.cliente) return true;
  if (!ctx.proyecto) return !ctx.cliente;
  const delProyecto = proyectos.find((p) => p.id === ctx.proyecto)?.cliente;
  const c = clientes.find((x) => x.id === nombrado);
  return !!delProyecto && !!c && normal(delProyecto) === normal(c.nombre);
}

/** Sin IA: las palabras de siempre, más «hoy» y «qué sabes de». */
export function entenderPorPalabras(texto: string, clientes: ClienteCaja[], ctx: { cliente?: string; proyecto?: string; suave?: boolean }, proyectos: ProyectoCorto[] = []): Intento {
  const t = normal(texto);
  const nombrado = clienteEnTexto(texto, clientes);
  const cliente = nombrado ?? ctx.cliente;
  // Si nombra a otro cliente, el proyecto de la página ya no vale (sistema/108).
  if (!mismoQueContexto(nombrado, ctx, clientes, proyectos)) ctx = { ...ctx, proyecto: undefined };
  if (/^(hoy|que (me|nos) toca|pendientes|que hay (para )?hoy|que tengo)\b/.test(t)) return { como: "palabras", eleccion: { accion: "hoy", texto } };
  if (/\b(que sabes de|que sabe(s)? del cliente|memoria de|lo que sabes)\b/.test(t)) return { como: "palabras", eleccion: { accion: "memoria", cliente, texto } };
  if (/^(ayuda|que puedes hacer|que sabes hacer|como funcionas)\b/.test(t)) return { como: "palabras", eleccion: { accion: "ayuda", texto } };
  // Cobros (sistema/160): quién debe, qué entró. Preguntas de «cómo se hace» van a la guía.
  if (/\b(quien(es)? (me |nos )?debe|quien(es)? debe|por cobrar|cuanto (entro|hemos cobrado|cobramos este)|como van los cobros|cobros de|pagos? (pendientes?|por aprobar)|comprobantes? (pendientes?|por revisar)|atrasad[oa]s?)\b/.test(t)) return { como: "palabras", eleccion: { accion: "cobros", texto } };
  if (/\b(como (se|hacemos|funciona\w*|cobr\w*|es el|aprueb\w*|confirm\w*|factur\w*)|cuanto cuesta|precios?|planes?|acuerdo|contrato|mensualidad\w*|comprobantes?|transferencias?|factura\w*|abonos?|anticipos?|saldos?|meses incluidos|iva)\b/.test(t) && !(ctx.proyecto && /\b(cambia|cambio)\b/.test(t))) return { como: "palabras", eleccion: { accion: "como", texto } };
  const l = leerCaja(texto, clientes);
  if (/\b(cambia\w*|cambio|diga|digan|que se vea|mas corto|mas grande|mas chico|quita\w*|pon|ponle|agrega\w*|reemplaza\w*|corrige|corregir)\b/.test(t) && (ctx.proyecto || cliente)) return { como: "palabras", eleccion: { accion: "cambio", cliente, proyecto: ctx.proyecto, texto } };
  if (l.accion) return { como: "palabras", eleccion: { accion: l.accion, cliente: ctx.suave && !nombrado && !ACCIONES_CAJA[l.accion].conCliente ? undefined : cliente, proyecto: ctx.proyecto, texto: l.texto } };
  if (ctx.proyecto || cliente) return { como: "palabras", eleccion: { accion: "proyecto", cliente, proyecto: ctx.proyecto, texto } };
  return { como: "palabras", eleccion: { accion: "ayuda", texto } };
}

const SISTEMA = `Atlas entiende pedidos del estudio Unmake. Jay o Luna le escriben en español, como en un chat, a veces dictado.
Tu trabajo es elegir UNA acción y para qué cliente o proyecto es. No respondas el pedido: solo clasifícalo.
Acciones:
${TODAS.map((a) => `- ${a}: ${a in EXTRAS ? [EXTRAS[a as keyof typeof EXTRAS].nombre, (EXTRAS[a as keyof typeof EXTRAS] as { ayuda?: string }).ayuda].filter(Boolean).join(". ") : `${ACCIONES_CAJA[a as AccionCaja].nombre}. ${ACCIONES_CAJA[a as AccionCaja].ayuda}`}`).join("\n")}
Reglas:
- «cobros» es preguntar por plata real de los clientes: quién debe, qué entró, qué pagos o comprobantes hay por aprobar. «como» es preguntar cómo funciona algo de Unmake o del sistema (precios, planes, cómo se cobra, qué hacer con un comprobante, el acuerdo, facturas, el panel). Ninguno de los dos necesita cliente.
- «proyecto» es preguntar cómo va, qué falta, qué se hizo. «cambio» es pedir que se modifique algo de un proyecto.
- Si el mensaje nombra a un cliente o proyecto (aunque sea por un solo nombre, «la web de Gabriela»), es ese, aunque haya otro en contexto. Si no se nombra ninguno y hay uno en contexto, es el del contexto.\n- Solo pregunta «¿de cuál?» si de verdad pueden ser dos o más.
- Usa solo ids de las listas. Si no se nombra cliente y la acción lo necesita, deja cliente vacío.
- Si de verdad no se puede saber (por ejemplo, dos clientes posibles), escribe una pregunta corta y hasta 4 opciones. Si se puede, no preguntes.
- «texto» es el pedido limpio, sin el nombre del cliente ni la acción, con las palabras de quien escribe.`;

/** Entiende el mensaje. `ctx`: el proyecto o cliente de la página donde se está (la etiqueta de arriba). */
export async function entender(texto: string, clientes: ClienteCaja[], proyectos: ProyectoCorto[], ctx: { cliente?: string; proyecto?: string; suave?: boolean }, quien: "jay" | "luna"): Promise<Intento> {
  // Con marcas, manda lo escrito: no se gasta nada.
  if (/(^|\s)[#/@][^\s]/.test(texto)) {
    const l0 = leerCaja(texto, clientes, ctx.suave ? undefined : ctx.cliente);
    // El último cliente del que se habló (suave) solo vale para acciones que necesitan un cliente.
    const l = ctx.suave && !l0.cliente && l0.accion && ACCIONES_CAJA[l0.accion].conCliente && ctx.cliente ? { ...l0, cliente: ctx.cliente } : l0;
    if (l.dudas.length) return { como: "marcas", dudas: l.dudas };
    if (!l.accion) return { como: "marcas", dudas: ["No entendí qué hacer. Escribe / para ver lo que puedo hacer."] };
    return { como: "marcas", eleccion: { accion: l.accion, cliente: l.cliente, proyecto: l.cliente ? undefined : ctx.proyecto, texto: l.texto } };
  }
  const palabras = entenderPorPalabras(texto, clientes, ctx, proyectos);
  // Lo de todos los días no necesita IA.
  if (palabras.eleccion && ["hoy", "ayuda", "cobros"].includes(palabras.eleccion.accion) && texto.length < 60) return palabras;
  const nombrado = clienteEnTexto(texto, clientes);
  if (!mismoQueContexto(nombrado, ctx, clientes, proyectos)) ctx = { ...ctx, proyecto: undefined, cliente: undefined };
  const opcion = { type: "object", properties: { texto: { type: "string" }, accion: { type: "string", enum: TODAS }, cliente: { type: "string" }, proyecto: { type: "string" } }, required: ["texto", "accion"] };
  try {
    const r = await pedirEstructura<{ accion?: string; cliente?: string; proyecto?: string; texto?: string; pregunta?: string; opciones?: { texto?: string; accion?: string; cliente?: string; proyecto?: string }[] }>(
      SISTEMA,
      `## Quién escribe\n${quien === "jay" ? "Jay" : "Luna"}\n## Contexto\n${ctx.proyecto ? `Proyecto abierto: ${ctx.proyecto}` : ctx.cliente ? (ctx.suave ? `Último cliente del que se habló: ${ctx.cliente} (úsalo solo si el pedido es claramente sobre un cliente)` : `Cliente abierto: ${ctx.cliente}`) : "Ninguno"}${nombrado ? `\nCliente nombrado en el mensaje: ${nombrado}` : ""}\n## Clientes (id: nombre)\n${clientes.slice(0, 120).map((c) => `${c.id}: ${c.nombre}${c.alias?.length ? ` (${c.alias.join(", ")})` : ""}`).join("\n") || "(ninguno)"}\n## Proyectos (id: cliente · estado)\n${proyectos.slice(0, 60).map((p) => `${p.id}: ${p.cliente} · ${p.estado}`).join("\n") || "(ninguno)"}\n## Mensaje\n${texto}`,
      { nombre: "entender_pedido", descripcion: "La acción que se pide y para quién.", esquema: { type: "object", properties: { accion: { type: "string", enum: TODAS }, cliente: { type: "string" }, proyecto: { type: "string" }, texto: { type: "string" }, pregunta: { type: "string" }, opciones: { type: "array", items: opcion, maxItems: 4 } }, required: ["accion", "texto"] } },
      600,
      { origen: "atlas", tarea: "entender" },
      process.env.ANTHROPIC_MODEL_ATLAS ?? "claude-haiku-5-5",
    );
    if (!r || !esAccion(r.accion)) return palabras;
    // Lo nombrado en el mensaje manda sobre el contexto de la página (sistema/108).
    const cliente = clientes.some((c) => c.id === r.cliente) && !(nombrado && r.cliente === ctx.cliente && nombrado !== ctx.cliente) ? r.cliente : nombrado;
    const proyecto = proyectos.some((p) => p.id === r.proyecto) ? r.proyecto : undefined;
    const limpio = (r.texto ?? "").trim() || texto;
    const opciones = (r.opciones ?? []).filter((o) => esAccion(o.accion) && o.texto?.trim()).map((o) => ({
      texto: o.texto!.trim().slice(0, 60),
      eleccion: { accion: o.accion!, cliente: clientes.some((c) => c.id === o.cliente) ? o.cliente : cliente, proyecto: proyectos.some((p) => p.id === o.proyecto) ? o.proyecto : proyecto, texto: limpio },
    }));
    if (r.pregunta?.trim() && opciones.length >= 2) return { como: "ia", pregunta: r.pregunta.trim().slice(0, 200), opciones };
    if (r.accion === "ayuda" && ctx.proyecto && !/^(ayuda|que puedes|que sabes hacer|como funcionas)/.test(normal(texto))) return { como: "ia", eleccion: { accion: "proyecto", proyecto: ctx.proyecto, texto } };
    return { como: "ia", eleccion: { accion: r.accion, cliente: cliente ?? (proyecto || (ctx.suave && !(r.accion in ACCIONES_CAJA && ACCIONES_CAJA[r.accion as AccionCaja].conCliente)) ? undefined : ctx.cliente), proyecto: proyecto ?? (cliente && cliente !== ctx.cliente && !ctx.proyecto ? undefined : ctx.proyecto), texto: limpio } };
  } catch {
    return palabras;
  }
}
