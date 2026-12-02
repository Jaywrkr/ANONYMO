// Los cobros de un mes en CSV (sistema/159), para el contador o para emitir las facturas.
import { leerProspectos } from "@anonymo/pipeline";
import { quienEsta } from "@/lib/estudio";
import { vistaLista } from "@/lib/clientes";
import { baseUrl } from "@/lib/base";
import { csvCobros, leerCobros } from "@/lib/cobros";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const yo = await quienEsta().catch(() => undefined);
  if (!yo) return new Response("Entra al estudio.", { status: 401 });
  const mes = new URL(req.url).searchParams.get("mes") ?? "";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) return new Response("Mes no válido.", { status: 400 });
  const l = await leerProspectos();
  const c = await leerCobros(vistaLista(l, await baseUrl(), yo).prospectos, l.prospectos);
  return new Response(csvCobros(c.recibidos.filter((r) => r.fecha.startsWith(mes))), { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="cobros-unmake-${mes}.csv"`, "cache-control": "no-store" } });
}
