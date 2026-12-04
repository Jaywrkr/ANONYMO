// Atlas en la web pública (web/197). Recibe la conversación desde el navegador y contesta; el cierre es por WhatsApp.
// Límite por IP en memoria del servidor, además del tope del mes (atlas-web.ts) y del tope de gasto del estudio.
import { responderAtlasWeb, responderPorReglas, conversacionLimpia, type Idioma } from "@anonymo/pipeline";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const pedidos = new Map<string, number[]>();
const POR_MINUTO = 8, POR_HORA = 60;

export async function POST(req: Request) {
  const texto = await req.text().catch(() => "");
  if (texto.length > 20_000) return Response.json({ error: "Mensaje muy largo." }, { status: 413 });
  let cuerpo: { mensajes?: unknown; idioma?: unknown } = {};
  try { cuerpo = JSON.parse(texto); } catch { return Response.json({ error: "Pedido inválido." }, { status: 400 }); }
  const idioma: Idioma | undefined = cuerpo.idioma === "en" ? "en" : cuerpo.idioma === "es" ? "es" : undefined;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const ahora = Date.now();
  const r = (pedidos.get(ip) ?? []).filter((t) => ahora - t < 3600_000);
  const rapido = r.filter((t) => ahora - t < 60_000).length >= POR_MINUTO || r.length >= POR_HORA;
  pedidos.set(ip, [...r, ahora]);
  if (pedidos.size > 5000) pedidos.clear();
  const respuesta = rapido ? responderPorReglas(conversacionLimpia(cuerpo.mensajes), idioma) : await responderAtlasWeb(cuerpo.mensajes, { idioma });
  return Response.json({ texto: respuesta.texto, whatsapp: respuesta.whatsapp }, { headers: { "cache-control": "no-store" } });
}
