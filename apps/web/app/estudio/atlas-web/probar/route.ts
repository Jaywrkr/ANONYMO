// Prueba Atlas de la web con el banco de 40 conversaciones y la IA real (web/197). De a 10 por pedido.
import { BANCO_ATLAS, correrCaso, responderAtlasWeb } from "@anonymo/pipeline";
import { mal, permiso } from "@/lib/clientes";

export const dynamic = "force-dynamic";
export const maxDuration = 120;
const POR_VEZ = 10;

export async function POST(req: Request) {
  const p = await permiso();
  if (p.error) return p.error;
  const { desde = 0 } = (await req.json().catch(() => ({}))) as { desde?: number };
  const tanda = BANCO_ATLAS.slice(Math.max(0, Number(desde) || 0), (Number(desde) || 0) + POR_VEZ);
  if (!tanda.length) return mal("No quedan conversaciones.", 400);
  const resultados = await Promise.all(tanda.map((c) => correrCaso(c, (h) => responderAtlasWeb(h, { idioma: c.idioma }))));
  return Response.json({ resultados, total: BANCO_ATLAS.length, siguiente: (Number(desde) || 0) + tanda.length }, { headers: { "cache-control": "no-store" } });
}
