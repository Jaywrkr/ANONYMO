// Ver un comprobante de transferencia (sistema/159). Solo Jay y Luna, con su sesión.
import { leerSuelto, MIME_COMPROBANTE, rutaComprobanteValida } from "@anonymo/pipeline";
import { quienEsta } from "@/lib/estudio";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!(await quienEsta().catch(() => undefined))) return new Response("Entra al estudio.", { status: 401 });
  const r = new URL(req.url).searchParams.get("r") ?? "";
  if (!rutaComprobanteValida(r)) return new Response("No encontrado.", { status: 404 });
  const datos = await leerSuelto(r).catch(() => undefined);
  if (!datos) return new Response("No encontrado.", { status: 404 });
  const ext = r.split(".").pop()!;
  return new Response(datos as unknown as BodyInit, { headers: { "content-type": MIME_COMPROBANTE[ext] ?? "application/octet-stream", "cache-control": "private, no-store", "content-disposition": `inline; filename="comprobante.${ext}"` } });
}
