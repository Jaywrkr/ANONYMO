// «Lo hacemos por ti» (sistema/245): el cliente pide algo desde su panel. Entra a Ventas como una propuesta sin responder
// y suena el celular del equipo. Nada se le manda solo: Jay o Luna revisan y le escriben ellos con la propuesta.
// POST JSON: { t, item, nota? } → { ok, pedido: { item, cuando } }
import { anotarError, cambiarVentas, existe, leerMiWeb, leerProyecto, pedidosPara, pedirDesdePanel, tokenValido } from "@anonymo/pipeline";
import { portalActivo } from "@/lib/estudio";
import { traer } from "@/lib/nube";
import { avisarCelulares } from "@/lib/avisos-celular";
import { frenar } from "@/lib/freno";

export const dynamic = "force-dynamic";
const resp = (x: unknown, status = 200) => Response.json(x, { status, headers: { "cache-control": "no-store" } });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-z0-9-]+$/.test(id) || !portalActivo()) return resp({ error: "No encontrado." }, 404);
  if (frenar(`pedir:${id}`, 5)) return resp({ error: "Espera un momento y vuelve a intentarlo." }, 429);
  let c: { t?: unknown; item?: unknown; nota?: unknown };
  try { c = await req.json(); } catch { return resp({ error: "Pedido no válido." }, 400); }
  await traer(id);
  if (!existe(id) || !tokenValido(id, typeof c.t === "string" ? c.t : undefined)) return resp({ error: "Este enlace ya no es válido." }, 403);
  const e = leerMiWeb(id);
  if (!e || (!e.activa && !e.autoservicio)) return resp({ error: "No encontrado." }, 404);
  const item = String(c.item ?? "");
  // Solo lo que se le ofrece según dónde está (armando su web, o con la web en línea).
  if (!pedidosPara(!e.activa).some((x) => x.id === item)) return resp({ error: "Eso no está en la lista." }, 400);
  const cliente = e.plantilla?.contenido.nombre ?? e.negocio;
  try {
    const { valor } = await cambiarVentas((l) => pedirDesdePanel(l, { item, proyecto: id, cliente, ficha: leerProyecto(id).pedido.ficha, celular: e.plantilla?.contenido.telefono, nota: typeof c.nota === "string" ? c.nota : undefined }));
    if (valor.nueva) await avisarCelulares({ titulo: `${cliente} pidió: ${valor.venta.lineas[0]!.nombre}`, texto: valor.venta.pedido?.cotizar ? "Desde su panel. Ponle precio y respóndele." : "Desde su panel. Respóndele con la propuesta.", url: `/estudio/ventas/${valor.venta.id}` }).catch(() => undefined);
    return resp({ ok: true, pedido: { item, cuando: valor.venta.pedido!.cuando } });
  } catch (x) {
    await anotarError("Pedido del panel", (x as Error).message);
    return resp({ error: "No se pudo anotar tu pedido. Vuelve a intentarlo." }, 500);
  }
}
