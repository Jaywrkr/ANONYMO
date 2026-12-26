// Todo lo que entró en un mes, webs y servicios, en CSV (sistema/239).
import { quienEsta } from "@/lib/estudio";
import { csvDinero, leerDinero } from "@/lib/dinero";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const yo = await quienEsta().catch(() => undefined);
  if (!yo) return new Response("Entra al estudio.", { status: 401 });
  const mes = new URL(req.url).searchParams.get("mes") ?? "";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) return new Response("Mes no válido.", { status: 400 });
  const d = await leerDinero(yo, []);
  return new Response(csvDinero(d.entro.filter((r) => r.fecha.startsWith(mes))), { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="unmake-${mes}.csv"`, "cache-control": "no-store" } });
}
