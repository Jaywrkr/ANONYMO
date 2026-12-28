// Lo que guarda el cliente desde «Mi web» (sistema/98). El enlace del portal es el permiso.
// POST JSON: { t, accion: "textos" | "deshacer" | "asistente" | "plantilla" | "plan" | "paso", ... }. Jay y Luna también pueden, con su sesión. POST con ?t=…&foto=1 y el archivo en el cuerpo: sube una foto.
import { agregarFotoContenido, liberarTurno, quitarEspera, reservasPanel, leerMiWeb, marcarPublicada, quitarFotoContenido, vigentes, cambiarPlan, confirmarPaso, recorridoDe } from "@anonymo/pipeline";
import { deshacerMiWeb, existe, guardarAsistente, guardarCambios, guardarFotoMiWeb, guardarPlantilla, tokenValido, type CambiosPagina, type CambiosPlantilla, type PreguntaAsistente } from "@anonymo/pipeline";
import { portalActivo, quienEsta } from "@/lib/estudio";
import { conNube, traer } from "@/lib/nube";

export const dynamic = "force-dynamic";
const resp = (x: unknown, status = 200) => Response.json(x, { status, headers: { "cache-control": "no-store" } });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-z0-9-]+$/.test(id) || !portalActivo()) return resp({ error: "No encontrado." }, 404);
  const url = new URL(req.url);
  if (url.searchParams.get("foto") === "1") {
    const t = url.searchParams.get("t") ?? "";
    await traer(id);
    if (!existe(id) || (!tokenValido(id, t) && !(await quienEsta().catch(() => undefined)))) return resp({ error: "Este enlace ya no es válido. Pide uno nuevo a Jay o a Luna." }, 403);
    const datos = new Uint8Array(await req.arrayBuffer());
    try {
      return resp({ nombre: await conNube([id], () => guardarFotoMiWeb(id, datos, req.headers.get("content-type") ?? "")) });
    } catch (e) {
      return resp({ error: (e as Error).message }, 400);
    }
  }
  let c: { t?: unknown; accion?: unknown; pagina?: unknown; textos?: unknown; fotos?: unknown; activo?: unknown; preguntas?: unknown; whatsapp?: unknown; cambios?: unknown };
  try { c = await req.json(); } catch { return resp({ error: "Pedido no válido." }, 400); }
  await traer(id);
  // El enlace del portal es el permiso del cliente; Jay y Luna entran con su sesión y quedan anotados con su nombre.
  const socio = tokenValido(id, typeof c.t === "string" ? c.t : undefined) ? undefined : await quienEsta().catch(() => undefined);
  if (!existe(id) || (!socio && !tokenValido(id, typeof c.t === "string" ? c.t : undefined))) return resp({ error: "Este enlace ya no es válido. Pide uno nuevo a Jay o a Luna." }, 403);
  const quien = socio ?? "cliente";
  // Liberar un turno pedido (sistema/151): la hora vuelve a estar libre en su web.
  if (c.accion === "liberar-turno" || c.accion === "quitar-espera") {
    try {
      const l = c.accion === "liberar-turno" ? await liberarTurno(id, String((c as { turno?: unknown }).turno ?? "")) : await quitarEspera(id, String((c as { quien?: unknown }).quien ?? ""));
      const k = leerMiWeb(id)?.plantilla?.contenido;
      const panel = reservasPanel(l, k?.modulos?.turnos, k?.horario ?? [], k?.nombre ?? "");
      return resp({ ok: true, ...panel });
    } catch (e) { return resp({ error: (e as Error).message }, 400); }
  }
  // Su contenido (sistema/228): marca una pieza como publicada, o le quita la marca.
  if (c.accion === "publicada") {
    try {
      const b = await conNube([id], () => marcarPublicada(id, String((c as { pieza?: unknown }).pieza ?? ""), (c as { si?: unknown }).si !== false, quien));
      return resp({ ok: true, piezas: b.piezas });
    } catch (e) { return resp({ error: (e as Error).message }, 400); }
  }
  // Su material (sistema/230): suma una foto ya subida a su contenido, o la quita.
  if (c.accion === "foto-contenido" || c.accion === "quitar-foto-contenido") {
    try {
      const x = c as { nombre?: unknown; foto?: unknown };
      const b = await conNube([id], () => c.accion === "foto-contenido" ? agregarFotoContenido(id, String(x.nombre ?? ""), quien) : quitarFotoContenido(id, String(x.foto ?? ""), quien));
      return resp({ ok: true, piezas: b.piezas, fotos: b.fotos });
    } catch (e) { return resp({ error: (e as Error).message }, 400); }
  }
  // Su guía (sistema/243): confirma un paso con lo que escribió. Devuelve cómo va su recorrido.
  if (c.accion === "paso") {
    try {
      const e = await conNube([id], () => confirmarPaso(id, String((c as { paso?: unknown }).paso ?? ""), (c.cambios ?? {}) as CambiosPlantilla));
      return resp({ ok: true, plantilla: e.plantilla, recorrido: recorridoDe(e) });
    } catch (e) { return resp({ error: (e as Error).message }, 400); }
  }
  try {
    const estado = await conNube([id], () => {
      if (c.accion === "textos") return guardarCambios(id, String(c.pagina ?? ""), { textos: (c.textos ?? {}) as Record<string, string>, fotos: (c.fotos ?? {}) as CambiosPagina["fotos"] }, quien);
      if (c.accion === "deshacer") return deshacerMiWeb(id, quien);
      if (c.accion === "plan") return cambiarPlan(id, String((c as { plan?: unknown }).plan ?? ""), quien);
      if (c.accion === "plantilla") return guardarPlantilla(id, (c.cambios ?? {}) as CambiosPlantilla, quien);
      if (c.accion === "asistente") return guardarAsistente(id, { activo: c.activo === true, preguntas: Array.isArray(c.preguntas) ? (c.preguntas as PreguntaAsistente[]) : [], whatsapp: typeof c.whatsapp === "string" ? c.whatsapp : undefined }, quien);
      throw new Error("Esa acción no existe.");
    });
    return resp({ ok: true, plan: estado.plan, paginas: estado.paginas, plantilla: estado.plantilla, puedeDeshacer: estado.historia.some((h) => h.antes), ultimo: estado.historia.at(-1)?.que });
  } catch (e) {
    return resp({ error: (e as Error).message }, 400);
  }
}
