// El mapa del sitio (sistema/138): una página, con la fecha de su último cambio.
import { baseUrl } from "@/lib/base";
import { estadoWeb, urlWeb } from "@/lib/web-unmake";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = await estadoWeb(id).catch(() => undefined);
  if (!e?.activa || !e.plantilla) return new Response("No encontrado", { status: 404 });
  const url = urlWeb(e, id, await baseUrl());
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url}</loc><lastmod>${e.actualizado.slice(0, 10)}</lastmod></url><url><loc>${url}/llms.txt</loc></url></urlset>\n`, { headers: { "content-type": "application/xml; charset=utf-8" } });
}
