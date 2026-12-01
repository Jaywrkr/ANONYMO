// El resumen de la web para la IA (sistema/138): quién es, qué hace, dónde, horario y cómo contactar.
import { baseUrl } from "@/lib/base";
import { estadoWeb, resumenIA, urlWeb } from "@/lib/web-unmake";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = await estadoWeb(id).catch(() => undefined);
  if (!e?.activa || !e.plantilla) return new Response("No encontrado", { status: 404 });
  return new Response(resumenIA(e.plantilla.contenido, urlWeb(e, id, await baseUrl())), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=600" } });
}
