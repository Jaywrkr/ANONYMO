// La web del cliente en vivo (sistema/98): la versión del equipo con los cambios que hizo el cliente desde su portal.
// Solo existe si Jay o Luna la pusieron en vivo. Sin sesión: es la web pública del negocio.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { frenar } from "@/lib/freno";
import { anotarEspera, cancelarTurno, leerTurnos, ocupadosDe, pedirTurno } from "@anonymo/pipeline";
import { estadoDeTexto, anotarSinRespuesta, aplicarCambios, carpeta, editablesDe, esRobot, responderConIA, leerRemotoBytes, nubeActiva, origenDe, paginaEnVivo, registrarVisita, REL_MIWEB, rutaSegura, scriptAsistente, asistenteVisible, TIPOS_SITIO, type EstadoMiWeb } from "@anonymo/pipeline";

export const dynamic = "force-dynamic";

async function leer(id: string, rel: string): Promise<Uint8Array | undefined> {
  if (nubeActiva()) return leerRemotoBytes(id, rel);
  const p = join(carpeta(), id, rel);
  return existsSync(p) ? new Uint8Array(readFileSync(p)) : undefined;
}

async function estadoDe(id: string) {
  const b = await leer(id, REL_MIWEB);
  return b ? estadoDeTexto(Buffer.from(b).toString("utf8")) : undefined;
}

const no = () => new Response("No encontrado", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });

export async function GET(req: Request, { params }: { params: Promise<{ id: string; ruta?: string[] }> }) {
  const { id, ruta } = await params;
  if (!/^[a-z0-9_-]+$/.test(id)) return no();
  // Turnos bloqueados (sistema/151): las horas ya tomadas, sin decir quién las pidió.
  if (ruta?.length === 1 && ruta[0] === "_turnos") {
    try {
      const e = await estadoDe(id);
      if (!e?.activa || !e.plantilla?.contenido.modulos?.turnos?.bloquear) return Response.json({ ocupados: {} }, { headers: { "cache-control": "no-store" } });
      return Response.json({ ocupados: ocupadosDe(await leerTurnos(id)) }, { headers: { "cache-control": "no-store" } });
    } catch { return Response.json({ ocupados: {} }, { headers: { "cache-control": "no-store" } }); }
  }
  // Las rutas relativas de la web necesitan un archivo en la dirección: /w/id → /w/id/index.html.
  // Una web Unmake (sistema/138) vive en /web/<id>: la misma plantilla de su muestra.
  try { const e0 = await estadoDe(id); if (e0?.plantilla && (!ruta?.length || /\.html$/.test(ruta.at(-1)!))) return Response.redirect(new URL(`/web/${id}`, req.url), 308); } catch { /* sigue como web del equipo */ }
  if (!ruta?.length) return Response.redirect(new URL(`/w/${id}/index.html`, req.url), 308);
  const r = rutaSegura(ruta.map(decodeURIComponent).join("/"));
  if (!r) return no();
  // Las fotos que sube el negocio (nombre al azar, mw-…) se ven también antes de ponerla en vivo: en el editor y en la
  // vista previa del estudio (sistema/215). Antes salían rotas hasta activar la web.
  const suya = r.match(/^img\/(mw-[a-z0-9]+\.(webp|jpe?g|png))$/);
  if (suya) {
    const d = await leer(id, `miweb/img/${suya[1]}`).catch(() => undefined);
    return d ? new Response(d as BodyInit, { headers: { "content-type": TIPOS_SITIO[suya[2]!.toLowerCase()] ?? "image/png", "x-content-type-options": "nosniff", "cache-control": "public, max-age=31536000, immutable" } }) : no();
  }
  let e: EstadoMiWeb | undefined;
  try { e = await estadoDe(id); } catch { return new Response("No disponible", { status: 503 }); }
  if (!e?.activa) return no();
  // Las páginas y el asistente siempre al día (un cambio del cliente se ve al instante); lo demás, un rato en caché.
  const cabeceras = { "cache-control": "no-cache", "x-content-type-options": "nosniff" };
  if (r === "_asistente.js") {
    if (!asistenteVisible(e)) return no();
    return new Response(scriptAsistente(e, e.negocio, `/w/${id}/_asistente`), { headers: { ...cabeceras, "content-type": "text/javascript; charset=utf-8" } });
  }
  const ext = r.split(".").pop()?.toLowerCase() ?? "";
  const tipo = TIPOS_SITIO[ext];
  if (!tipo) return no();
  const foto = r.match(/^img\/(mw-[a-z0-9]+\.(?:webp|jpe?g|png))$/)?.[1];
  const datos = foto ? await leer(id, `miweb/img/${foto}`) : (await leer(id, `sitio/v${e.base}/${r}`)) ?? (r.startsWith("img/") ? await leer(id, `archivos/${r.slice(4)}`) : undefined);
  if (!datos) return no();
  if (ext === "html") {
    const html = paginaEnVivo(Buffer.from(datos).toString("utf8"), e, r, `/w/${id}/_asistente.js`, `/w/${id}/_registro`);
    return new Response(html, { headers: { ...cabeceras, "content-type": tipo } });
  }
  return new Response(datos as BodyInit, { headers: { ...cabeceras, "content-type": tipo, "cache-control": foto ? "public, max-age=31536000, immutable" : "public, max-age=300" } });
}

// Lo que mide la web (sistema/99): una visita o un clic, sin datos de la persona. Los robots no cuentan.
const EVENTOS = new Set(["visita", "whatsapp", "llamada", "pregunta"]);
export async function POST(req: Request, { params }: { params: Promise<{ id: string; ruta?: string[] }> }) {
  const { id, ruta } = await params;
  const listo = new Response(null, { status: 204 });
  const destino = ruta?.join("/");
  if (!/^[a-z0-9][a-z0-9_-]{2,80}$/.test(id) || esRobot(req.headers.get("user-agent"))) return destino === "_asistente" ? Response.json({}) : destino === "_turno" ? Response.json({ error: "No se pudo separar el turno." }, { status: 403 }) : listo;
  // Freno (sistema/170): una misma conexión no puede gastar las preguntas con IA del mes ni llenar el registro.
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  if (destino === "_asistente" && (frenar(`ia:${ip}`, 6) || frenar(`ia-web:${id}`, 40))) return Response.json({}, { headers: { "cache-control": "no-store" } });
  if (destino === "_registro" && frenar(`registro:${ip}`, 40)) return listo;
  let c: { e?: unknown; p?: unknown; r?: unknown; q?: unknown };
  try { const t = await req.text(); if (t.length > 1000) return listo; c = JSON.parse(t); } catch { return listo; }
  if (destino === "_asistente") return asistente(id, typeof c.q === "string" ? c.q : "");
  if (destino === "_turno") return turno(id, c as Record<string, unknown>, req);
  if (destino !== "_registro") return listo;
  if (c.e === "sin-respuesta") {
    try { if ((await estadoDe(id))?.activa && typeof c.q === "string") await anotarSinRespuesta(id, c.q); } catch { /* nunca rompe la web */ }
    return listo;
  }
  if (typeof c.e !== "string" || !EVENTOS.has(c.e)) return listo;
  try {
    if (!(await estadoDe(id))?.activa) return listo;
    await registrarVisita(id, { evento: c.e as "visita", pagina: typeof c.p === "string" ? c.p : undefined, origen: origenDe(typeof c.r === "string" ? c.r : undefined, new URL(req.url).hostname) });
  } catch { /* Medir nunca rompe la web del cliente. */ }
  return listo;
}

/** El asistente con IA del plan Pro (sistema/100). Lo que no sabe, devuelve vacío y la web manda al WhatsApp. */
async function asistente(id: string, q: string) {
  const vacio = Response.json({}, { headers: { "cache-control": "no-store" } });
  try {
    const e = await estadoDe(id);
    if (!e?.activa || q.trim().length < 3) return vacio;
    const b = await leer(id, `sitio/v${e.base}/index.html`);
    const html = b ? aplicarCambios(Buffer.from(b).toString("utf8"), e.paginas["index.html"] ?? {}).html : "";
    const r = await responderConIA(id, e, q, editablesDe(html).map((x) => x.texto).join("\n"));
    await anotarSinRespuesta(id, q, "respuesta" in r).catch(() => undefined);
    return "respuesta" in r ? Response.json({ respuesta: r.respuesta }, { headers: { "cache-control": "no-store" } }) : vacio;
  } catch {
    return vacio;
  }
}

/** Separa un turno (sistema/151): solo en una web en vivo con turnos bloqueados, y una hora que la web ofrece de verdad.
 *  Con freno: una misma conexión no puede llenar la agenda. */
async function turno(id: string, c: Record<string, unknown>, req: Request) {
  const sin = (error: string, status = 400, ocupados?: Record<string, unknown[]>) => Response.json({ error, ...(ocupados ? { ocupados } : {}) }, { status, headers: { "cache-control": "no-store" } });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  // Cada cosa con su freno: cancelar o anotarse en espera no le gasta los pedidos a quien después reserva.
  const que = c.cancelar ? "turno-cancelar" : c.espera ? "turno-espera" : "turno";
  if (frenar(`${que}:${ip}`, 4) || frenar(`${que}-web:${id}`, 30)) return sin("Muchos pedidos seguidos. Espera un minuto o escríbenos por WhatsApp.", 429);
  try {
    const e = await estadoDe(id);
    const t = e?.plantilla?.contenido.modulos?.turnos;
    if (!e?.activa || !t?.bloquear) return sin("Los turnos de esta web se confirman por WhatsApp.");
    const p = { dia: String(c.dia ?? ""), hora: String(c.hora ?? ""), servicio: String(c.servicio ?? ""), nombre: String(c.nombre ?? ""), telefono: c.telefono ? String(c.telefono) : undefined, personas: Number(c.personas) || undefined, con: c.con ? String(c.con) : undefined, noches: Number(c.noches) || undefined };
    const listo = async (mas: Record<string, unknown>) => Response.json({ ok: true, ...mas, ocupados: ocupadosDe(await leerTurnos(id)) }, { headers: { "cache-control": "no-store" } });
    // Quien reservó cancela con la llave que le quedó en su navegador (sistema/247).
    if (c.cancelar) {
      try { await cancelarTurno(id, String(c.cancelar), String(c.llave ?? "")); return await listo({ cancelada: true }); }
      catch (x) { return sin((x as Error).message, 409); }
    }
    // Lista de espera de una clase llena (sistema/247).
    if (c.espera) {
      try { await anotarEspera(id, t, e.plantilla!.contenido.horario, { ...p, telefono: String(c.telefono ?? "") }); return await listo({ espera: true }); }
      catch (x) { return sin((x as Error).message, 409, ocupadosDe(await leerTurnos(id))); }
    }
    let nuevo: { id: string; llave?: string; con?: string };
    try {
      nuevo = await pedirTurno(id, t, e.plantilla!.contenido.horario, p);
    } catch (x) {
      return sin((x as Error).message, 409, ocupadosDe(await leerTurnos(id)));
    }
    return await listo({ reserva: { id: nuevo.id, llave: nuevo.llave, con: nuevo.con } });
  } catch { return sin("No se pudo separar el turno. Inténtalo otra vez.", 503); }
}
